import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { createClient } from '@/lib/supabase/server'; // Ensure this uses a service role or handles RLS correctly

const CF = Cashfree as any;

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
      // Mock successful verification for local development without keys
      return NextResponse.redirect(new URL(`/checkout?status=success&order_id=${order_id}`, request.url));
    }

    // Fetch the payment status from Cashfree
    const response = await CF.PGOrderFetchPayments("2023-08-01", order_id);
    const payments = response.data;
    
    // Find a successful payment if multiple attempts exist
    const successfulPayment = payments?.find((p: any) => p.payment_status === 'SUCCESS');

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    if (successfulPayment) {
      // Payment was successful!
      // Here you would typically update the Supabase order status to 'confirmed'
      
      const supabase = await createClient();
      
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'confirmed',
          cashfree_payment_id: String(successfulPayment.cf_payment_id),
        })
        .eq('cashfree_order_id', order_id);
        
      if (error) {
        console.error('Failed to update Supabase order:', error);
        // Continue to success page anyway as payment succeeded
      }

      // Redirect user back to frontend success page/state
      return NextResponse.redirect(new URL(`/checkout?status=success&order_id=${order_id}`, request.url));
    } else {
      // Payment pending or failed
      // Update DB if necessary
      return NextResponse.redirect(new URL(`/checkout?status=failed&order_id=${order_id}`, request.url));
    }

  } catch (error: any) {
    console.error('Cashfree Verification Error:', error?.response?.data || error);
    return NextResponse.redirect(new URL('/checkout?error=verification_failed', request.url));
  }
}
