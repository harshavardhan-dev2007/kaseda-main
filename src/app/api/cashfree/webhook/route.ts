import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { createClient } from '@/lib/supabase/server'; // Ensure this uses a service role or handles RLS correctly

const CF = Cashfree as any;

CF.XClientId = process.env.NEXT_PUBLIC_CASHFREE_APP_ID || '';
CF.XClientSecret = process.env.CASHFREE_SECRET_KEY || '';
CF.XEnvironment = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
  ? CFEnvironment.PRODUCTION
  : CFEnvironment.SANDBOX;

export async function POST(request: Request) {
  try {
    const signature = request.headers.get('x-webhook-signature');
    const timestamp = request.headers.get('x-webhook-timestamp');
    const rawBody = await request.text();

    if (!signature || !timestamp) {
      return NextResponse.json({ error: 'Missing headers' }, { status: 400 });
    }

    try {
      // Verify webhook signature using the raw body
      CF.PGVerifyWebhookSignature(signature, rawBody, timestamp);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Parse the payload now that it's verified
    const payload = JSON.parse(rawBody);
    const eventType = payload.type;

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK') {
      const paymentData = payload.data.payment;
      const orderData = payload.data.order;
      
      const supabase = await createClient();
      
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'confirmed',
          cashfree_payment_id: String(paymentData.cf_payment_id),
        })
        .eq('cashfree_order_id', orderData.order_id);

      if (error) {
        console.error('Webhook DB Update Error:', error);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
      }
    } else if (eventType === 'PAYMENT_FAILED_WEBHOOK') {
      // Handle failure (e.g. mark as failed or allow retry)
      const orderData = payload.data.order;
      const supabase = await createClient();
      
      await supabase
        .from('orders')
        .update({
          status: 'cancelled',
        })
        .eq('cashfree_order_id', orderData.order_id);
    }

    return NextResponse.json({ status: 'OK' });
  } catch (error: any) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
