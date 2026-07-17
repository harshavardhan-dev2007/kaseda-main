import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import SuccessClient from './SuccessClient';

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order_id?: string };
}) {
  const orderId = searchParams.order_id;

  if (!orderId) {
    notFound();
  }

  const supabase = await createClient();

  // Fetch order details
  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        product:products (
          name,
          images:product_images (url)
        )
      )
    `)
    .eq('id', orderId)
    .single();

  if (error || !order) {
    console.error('Failed to fetch order for success page', error);
    // Even if we can't fetch it, we still want to show a success message since payment succeeded
    return <SuccessClient orderId={orderId} order={null} />;
  }

  return (
    <div className="min-h-screen bg-kaseda-black text-kaseda-white pt-32 pb-24 px-6">
      <div className="max-w-3xl mx-auto">
        <SuccessClient orderId={orderId} order={order} />
      </div>
    </div>
  );
}
