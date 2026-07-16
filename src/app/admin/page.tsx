import { ArrowUpRight, Package, ShoppingCart, Users, DollarSign } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch real aggregates
  const [{ count: activeProducts }, { count: totalOrders }, { count: totalCustomers }] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
  ]);

  // We don't have a real orders table with totals yet since it relies on Razorpay webhook insertion,
  // but we can query it if it exists. For now, mock the revenue calculation based on orders.
  const { data: recentOrders } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5);
  
  const totalRevenue = recentOrders?.reduce((acc: number, curr: any) => acc + (curr.total_amount || 0), 0) || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Dashboard Overview
        </h1>
        <p className="text-kaseda-silver text-sm">Live data from your Supabase backend.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-kaseda-accent/10 text-kaseda-accent rounded-sm">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Revenue</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{formatPrice(totalRevenue)}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <ShoppingCart size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Orders</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{totalOrders || 0}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <Package size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Active Products</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{activeProducts || 0}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <Users size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Customers</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{totalCustomers || 0}</h3>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white">Recent Orders</h3>
        </div>
        <div className="p-12 text-center text-kaseda-silver text-sm">
          {recentOrders && recentOrders.length > 0 ? (
            <table className="w-full text-left border-collapse">
              {/* Table logic would go here, currently empty state handles it if no orders */}
            </table>
          ) : (
            "No recent orders to display."
          )}
        </div>
      </div>
    </div>
  );
}
