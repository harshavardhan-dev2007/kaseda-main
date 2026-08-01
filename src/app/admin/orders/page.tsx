import { createClient } from '@/lib/supabase/server';
import { Download } from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import OrdersToolbar from '@/components/admin/OrdersToolbar';

export default async function OrdersPage(props: { searchParams: Promise<{ q?: string; status?: string; payment?: string }> }) {
  const searchParams = await props.searchParams;
  const q = searchParams.q || '';
  const status = searchParams.status || '';
  const payment = searchParams.payment || '';

  const supabase = await createClient();
  let query = supabase
    .from('orders')
    .select(`
      *,
      user:users(first_name, last_name, email)
    `);

  if (q) {
    query = query.ilike('order_number', `%${q}%`);
  }
  if (status) {
    query = query.eq('status', status);
  }
  if (payment) {
    query = query.eq('payment_status', payment);
  }

  const { data: orders } = await query.order('created_at', { ascending: false }).limit(50);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-2">
            Orders
          </h1>
          <p className="text-white/50 text-sm">Track and manage customer orders and fulfillments.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/5 flex items-center gap-2">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col">
        {/* Toolbar */}
        <OrdersToolbar initialSearch={q} />

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] tracking-widest uppercase text-white/40 bg-black/40">
                <th className="p-4 pl-6 w-12">
                  <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer" />
                </th>
                <th className="p-4 font-medium">Order</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Payment Status</th>
                <th className="p-4 font-medium">Fulfillment</th>
                <th className="p-4 font-medium text-right pr-6">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((order) => {
                const orderId = order.order_number || `#${order.id.slice(0, 6).toUpperCase()}`;
                const customerName = order.user ? `${order.user.first_name} ${order.user.last_name}` : 'Guest Checkout';
                const paymentStatus = order.payment_status || order.status || 'pending';
                const fulfillmentStatus = order.fulfillment_status || 'unfulfilled';

                return (
                  <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                    <td className="p-4 pl-6">
                      <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" />
                    </td>
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`} className="text-sm font-medium text-white group-hover:text-kaseda-accent transition-colors flex items-center gap-2">
                        {orderId}
                      </Link>
                    </td>
                    <td className="p-4 text-sm text-white/70">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4">
                      <p className="text-sm font-medium text-white">{customerName}</p>
                      <p className="text-xs text-white/40">{order.user?.email || 'No email'}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-md border inline-block ${
                        paymentStatus.toLowerCase() === 'paid' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : paymentStatus.toLowerCase() === 'failed'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                      }`}>
                        {paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-md border inline-block ${
                        fulfillmentStatus.toLowerCase() === 'fulfilled' 
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
                          : 'bg-white/5 text-white/50 border-white/10'
                      }`}>
                        {fulfillmentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <p className="text-sm font-medium text-white">{formatPrice(order.total || 0)}</p>
                    </td>
                  </tr>
                );
              })}
              {(!orders || orders.length === 0) && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-white/40 text-sm">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-white/50 bg-black/20">
          <p>Showing {orders?.length || 0} orders</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
