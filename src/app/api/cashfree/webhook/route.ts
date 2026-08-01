import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { createClient } from '@/lib/supabase/server';

type CashfreeType = {
  XClientId: string;
  XClientSecret: string;
  XEnvironment: CFEnvironment;
  PGVerifyWebhookSignature: (signature: string, rawBody: string, timestamp: string) => void;
};

const CF = Cashfree as unknown as CashfreeType;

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
      CF.PGVerifyWebhookSignature(signature, rawBody, timestamp);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload.type;
    const orderData = payload.data.order;
    const orderId = orderData.order_id; // This is the Supabase order.id

    const supabase = await createClient();

    // Idempotency check: Get current order state
    const { data: currentOrder, error: fetchError } = await supabase
      .from('orders')
      .select('status')
      .eq('id', orderId)
      .single();

    if (fetchError || !currentOrder) {
      console.error('Webhook: Order not found in DB', orderId);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (currentOrder.status === 'confirmed' || currentOrder.status === 'packed' || currentOrder.status === 'shipped') {
      // Idempotent success - already processed
      console.log('Webhook: Order already confirmed, skipping.', orderId);
      return NextResponse.json({ status: 'OK' });
    }

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK') {
      const paymentData = payload.data.payment;
      
      // 1. Update Order Status & Metadata
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'confirmed',
          cashfree_payment_id: String(paymentData.cf_payment_id),
          payment_method: paymentData.payment_group || 'cashfree',
          paid_timestamp: paymentData.payment_time || new Date().toISOString(),
        })
        .eq('id', orderId);

      if (updateError) {
        console.error('Webhook DB Update Error:', updateError);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
      }

      // 2. Reduce Inventory
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);

      if (orderItems && orderItems.length > 0) {
        for (const item of orderItems) {
          // Fetch current inventory for the specific size/product
          const { data: invData } = await supabase
            .from('product_inventory')
            .select('id, stock')
            .eq('product_id', item.product_id)
            .eq('size', item.size)
            .limit(1)
            .single();

          if (invData) {
            const newStock = Math.max(0, invData.stock - item.quantity);
            await supabase
              .from('product_inventory')
              .update({ stock: newStock })
              .eq('id', invData.id);
          }
        }
      }

    } else if (eventType === 'PAYMENT_FAILED_WEBHOOK') {
      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', orderId);
    }

    return NextResponse.json({ status: 'OK' });
  } catch (error) {
    console.error('Webhook Processing Error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
