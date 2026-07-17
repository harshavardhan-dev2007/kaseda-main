import { createClient } from '@/lib/supabase/server';

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Orders
        </h1>
        <p className="text-kaseda-silver text-sm">Track and manage customer orders.</p>
      </div>

      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
              <th className="p-4 font-medium">Order #</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Total</th>
              <th className="p-4 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders?.map((order: any) => (
              <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="p-4 text-sm text-kaseda-white font-mono">{order.order_number || order.id.slice(0, 8)}</td>
                <td className="p-4">
                  <span className="px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border bg-kaseda-accent/10 text-kaseda-accent border-kaseda-accent/20">
                    {order.status || 'pending'}
                  </span>
                </td>
                <td className="p-4 text-sm text-kaseda-white">₹{order.total || 0}</td>
                <td className="p-4 text-sm text-kaseda-silver">{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-kaseda-silver text-sm">No orders yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
