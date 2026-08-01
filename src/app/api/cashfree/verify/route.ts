import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';

type CashfreeType = {
  XClientId: string;
  XClientSecret: string;
  XEnvironment: CFEnvironment;
  PGOrderFetchPayments: (apiVersion: string, orderId: string) => Promise<{ data: { payment_status: string }[] }>;
};

const CF = Cashfree as unknown as CashfreeType;

CF.XClientId = process.env.NEXT_PUBLIC_CASHFREE_APP_ID || '';
CF.XClientSecret = process.env.CASHFREE_SECRET_KEY || '';
CF.XEnvironment = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
  ? CFEnvironment.PRODUCTION
  : CFEnvironment.SANDBOX;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const order_id = searchParams.get('order_id');

    if (!order_id) {
      return NextResponse.redirect(new URL('/checkout?error=missing_order_id', request.url));
    }

    if (!process.env.CASHFREE_SECRET_KEY && process.env.NODE_ENV !== 'production') {
      return NextResponse.redirect(new URL(`/checkout/success?order_id=${order_id}`, request.url));
    }

    // Fetch the payment status from Cashfree
    const response = await CF.PGOrderFetchPayments("2023-08-01", order_id);
    const payments = response.data;
    
    // Find a successful payment
    const successfulPayment = payments?.find((p: { payment_status: string }) => p.payment_status === 'SUCCESS');
    
    if (successfulPayment) {
      // NOTE: Database updates are strictly handled by the Webhook endpoint for idempotency.
      // This route only verifies the state and handles user redirection.
      return NextResponse.redirect(new URL(`/checkout/success?order_id=${order_id}`, request.url));
    } else {
      return NextResponse.redirect(new URL(`/checkout?error=payment_failed&order_id=${order_id}`, request.url));
    }

  } catch (error) {
    console.error('Cashfree Verification Error:', error);
    return NextResponse.redirect(new URL('/checkout?error=verification_failed', request.url));
  }
}
