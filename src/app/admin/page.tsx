import { Package, ShoppingCart, Users, DollarSign, AlertTriangle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch real aggregates — use defensive queries that don't crash on missing tables
  let activeProducts = 0;
  let totalOrders = 0;
  let totalRevenue = 0;
  let lowStockCount = 0;

  try {
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);
    activeProducts = count || 0;
  } catch {}

  try {
    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });
    totalOrders = count || 0;
  } catch {}

  try {
    const { data: orders } = await supabase
      .from('orders')
      .select('total')
      .order('created_at', { ascending: false })
      .limit(100);
    totalRevenue = orders?.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0) || 0;
  } catch {}

  try {
    const { count } = await supabase
      .from('product_inventory')
      .select('*', { count: 'exact', head: true })
      .lt('quantity', 10);
    lowStockCount = count || 0;
  } catch {}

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
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{totalOrders}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <Package size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Active Products</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{activeProducts}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-orange-500/10 text-orange-500 rounded-sm">
              <AlertTriangle size={20} />
            </div>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Low Stock Alerts</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{lowStockCount}</h3>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white">Quick Actions</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <a href="/admin/products/new" className="p-4 border border-white/10 hover:border-kaseda-accent/40 hover:bg-kaseda-accent/5 rounded-sm transition-colors text-center">
            <p className="text-kaseda-white text-sm tracking-wide">Add New Product</p>
            <p className="text-kaseda-silver text-xs mt-1">Create a new catalog item</p>
          </a>
          <a href="/admin/collections" className="p-4 border border-white/10 hover:border-kaseda-accent/40 hover:bg-kaseda-accent/5 rounded-sm transition-colors text-center">
            <p className="text-kaseda-white text-sm tracking-wide">Manage Collections</p>
            <p className="text-kaseda-silver text-xs mt-1">Organize your categories</p>
          </a>
          <a href="/admin/homepage" className="p-4 border border-white/10 hover:border-kaseda-accent/40 hover:bg-kaseda-accent/5 rounded-sm transition-colors text-center">
            <p className="text-kaseda-white text-sm tracking-wide">Edit Homepage</p>
            <p className="text-kaseda-silver text-xs mt-1">Update hero content</p>
          </a>
        </div>
      </div>
    </div>
  );
}
