import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();

    // Check keys
    if (!process.env.RAZORPAY_KEY_SECRET) {
      if (process.env.NODE_ENV !== 'production') {
          return NextResponse.json({ success: true, message: 'Mock verification successful' });
      }
      throw new Error('Razorpay secret key not configured');
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    // Generate signature for verification
    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated_signature === razorpay_signature) {
      // Payment is verified
      // TODO: Here you would save the order to Supabase database
      // await saveOrderToDatabase(...)
      
      return NextResponse.json({ success: true, message: 'Payment verified successfully' });
    } else {
      return NextResponse.json(
        { success: false, message: 'Payment verification failed' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Razorpay Verification Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during verification' },
      { status: 500 }
    );
  }
}
