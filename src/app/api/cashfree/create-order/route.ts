import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';

const CF = Cashfree as any;

// Configure Cashfree
CF.XClientId = process.env.NEXT_PUBLIC_CASHFREE_APP_ID || '';
CF.XClientSecret = process.env.CASHFREE_SECRET_KEY || '';
CF.XEnvironment = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
  ? CFEnvironment.PRODUCTION
  : CFEnvironment.SANDBOX;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, customerName, customerPhone, customerEmail, orderId } = body;

    // Check if Cashfree keys exist
    if (!process.env.NEXT_PUBLIC_CASHFREE_APP_ID || !process.env.CASHFREE_SECRET_KEY) {
      if (process.env.NODE_ENV !== 'production') {
        return NextResponse.json({
          payment_session_id: `mock_session_${Date.now()}`,
          order_id: orderId || `mock_order_${Date.now()}`
        });
      }
      throw new Error('Cashfree keys not configured');
    }

    // Cashfree expects customer_id to be alphanumeric and max 50 chars. We'll generate one if not provided.
    const sanitizedCustomerId = (customerEmail || `cust_${Date.now()}`).replace(/[^a-zA-Z0-9]/g, '').substring(0, 50);
    
    // Ensure the app runs locally on localhost or a deployed domain for the return_url
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    // Create the order request payload for Cashfree
    const requestPayload = {
      order_amount: amount,
      order_currency: 'INR',
      order_id: orderId || `KASEDA_${Date.now()}`, // Optional: You can pre-generate this in your DB
      customer_details: {
        customer_id: sanitizedCustomerId,
        customer_phone: customerPhone || '9999999999',
        customer_name: customerName || 'Kaseda Customer',
        customer_email: customerEmail || 'customer@kaseda.com',
      },
      order_meta: {
        // Cashfree replaces {order_id} with the actual order ID in the URL
        return_url: `${appUrl}/api/cashfree/verify?order_id={order_id}`,
      }
    };

    const response = await CF.PGCreateOrder("2023-08-01", requestPayload);
    
    return NextResponse.json({
      payment_session_id: response.data.payment_session_id,
      order_id: response.data.order_id
    });
  } catch (error: any) {
    console.error('Cashfree Create Order Error:', error?.response?.data || error);
    return NextResponse.json(
      { error: 'Failed to create Cashfree order', details: error?.response?.data },
      { status: 500 }
    );
  }
}
