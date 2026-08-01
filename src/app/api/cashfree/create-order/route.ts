import { NextResponse } from 'next/server';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { createClient } from '@/lib/supabase/server';

// Cashfree SDK expects a global singleton config which doesn't play nicely with Next.js Edge/Server runtime types
type CashfreeType = {
  XClientId: string;
  XClientSecret: string;
  XEnvironment: CFEnvironment;
  PGCreateOrder: (apiVersion: string, request: unknown) => Promise<{ data: { payment_session_id: string } }>;
};
const CF = Cashfree as unknown as CashfreeType;

// Configure Cashfree
CF.XClientId = process.env.NEXT_PUBLIC_CASHFREE_APP_ID || '';
CF.XClientSecret = process.env.CASHFREE_SECRET_KEY || '';
CF.XEnvironment = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
  ? CFEnvironment.PRODUCTION
  : CFEnvironment.SANDBOX;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, shippingAddress, customerDetails, totals } = body;

    if (!items || items.length === 0 || !totals) {
      return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
    }

    const supabase = await createClient();

    // 1. Ensure Customer exists (using email as unique identifier for guest checkout for simplicity, 
    // though in a full prod app you might upsert by phone or auth ID).
    let customerId = null;
    if (customerDetails.email) {
       const { data: existingCustomer } = await supabase
         .from('customers')
         .select('id')
         .eq('email', customerDetails.email)
         .single();
         
       if (existingCustomer) {
         customerId = existingCustomer.id;
       } else {
         const { data: newCustomer } = await supabase
           .from('customers')
           .insert({
             full_name: customerDetails.fullName,
             phone: customerDetails.phone,
             email: customerDetails.email, // Assuming schema allows email, otherwise remove if not in DB
           })
           .select('id')
           .single();
         if (newCustomer) customerId = newCustomer.id;
       }
    }

    // 2. Generate an Order Number
    const orderNumber = `KAS-${Math.floor(100000 + Math.random() * 900000)}-${Date.now().toString().slice(-4)}`;

    // 3. Create the Order in Supabase with status 'pending'
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: customerId,
        status: 'pending',
        subtotal: totals.subtotal,
        discount: 0,
        shipping_cost: totals.shipping,
        total: totals.total,
        shipping_address: shippingAddress, // Assuming JSONB column in Supabase
      })
      .select('id')
      .single();

    if (orderError || !order) {
      console.error('Failed to create order in DB:', orderError);
      throw new Error('Failed to create order record');
    }

    // 4. Create Order Items
    const orderItemsToInsert = items.map((item: { product: { id: string; price: number }; color: { name: string }; size: string; quantity: number }) => ({
      order_id: order.id,
      product_id: item.product.id,
      color: item.color.name,
      size: item.size,
      quantity: item.quantity,
      price: item.product.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert);

    if (itemsError) {
      console.error('Failed to insert order items:', itemsError);
      // We continue, but ideally this would be a database transaction via RPC.
    }

    // 5. Check if Cashfree keys exist
    if (!process.env.NEXT_PUBLIC_CASHFREE_APP_ID || !process.env.CASHFREE_SECRET_KEY) {
      if (process.env.NODE_ENV !== 'production') {
        // Return mock session for local dev without keys
        return NextResponse.json({
          payment_session_id: `mock_session_${Date.now()}`,
          order_id: order.id
        });
      }
      throw new Error('Cashfree keys not configured');
    }

    const sanitizedCustomerId = (customerDetails.email || `cust_${Date.now()}`).replace(/[^a-zA-Z0-9]/g, '').substring(0, 50);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    // 6. Create the order request payload for Cashfree
    const requestPayload = {
      order_amount: totals.total,
      order_currency: 'INR',
      order_id: order.id, // Linking Cashfree to Supabase natively
      customer_details: {
        customer_id: sanitizedCustomerId,
        customer_phone: customerDetails.phone || '9999999999',
        customer_name: customerDetails.fullName || 'Kaseda Customer',
        customer_email: customerDetails.email || 'customer@kaseda.com',
      },
      order_meta: {
        return_url: `${appUrl}/api/cashfree/verify?order_id={order_id}`,
      }
    };

    const response = await CF.PGCreateOrder("2023-08-01", requestPayload);
    
    // 7. Update Supabase order with the Cashfree session id
    await supabase.from('orders').update({
      cashfree_order_id: order.id, // They match
      cashfree_session_id: response.data.payment_session_id
    }).eq('id', order.id);

    return NextResponse.json({
      payment_session_id: response.data.payment_session_id,
      order_id: order.id
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal Server Error' },
      { status: 500 }
    );
  }
}
