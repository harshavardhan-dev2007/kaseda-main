import { Package, ShoppingCart, Users, DollarSign, AlertTriangle, Eye, TrendingUp } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';
import StatCard from '@/components/admin/dashboard/StatCard';
import RevenueChart from '@/components/admin/dashboard/RevenueChart';
import RecentOrders from '@/components/admin/dashboard/RecentOrders';
import Link from 'next/link';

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
    totalRevenue = orders?.reduce((acc: number, curr: { total: number }) => acc + (curr.total || 0), 0) || 0;
  } catch {}

  try {
    const { count } = await supabase
      .from('product_inventory')
      .select('*', { count: 'exact', head: true })
      .lt('stock', 10);
    lowStockCount = count || 0;
  } catch {}

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-2">
            Overview
          </h1>
          <p className="text-white/50 text-sm">Welcome back to your KASEDA dashboard.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/5">
            Export Report
          </button>
          <Link href="/admin/products/new" className="px-4 py-2 bg-white text-black hover:bg-white/90 rounded-lg text-sm font-medium transition-colors shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Revenue" 
          value={formatPrice(totalRevenue)} 
          icon={<DollarSign size={22} />} 
          trend={12.5} 
          delay={0} 
        />
        <StatCard 
          title="Total Orders" 
          value={totalOrders} 
          icon={<ShoppingCart size={22} />} 
          trend={8.2} 
          delay={0.1}
          colorClass="text-blue-400 bg-blue-400/10"
        />
        <StatCard 
          title="Active Products" 
          value={activeProducts} 
          icon={<Package size={22} />} 
          trend={-2.4} 
          delay={0.2}
          colorClass="text-purple-400 bg-purple-400/10"
        />
        <StatCard 
          title="Conversion Rate" 
          value="3.2%" 
          icon={<TrendingUp size={22} />} 
          trend={1.1} 
          delay={0.3}
          colorClass="text-green-400 bg-green-400/10"
        />
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="lg:col-span-1">
          <RecentOrders />
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
         <StatCard 
          title="Store Visitors" 
          value="12,400" 
          icon={<Eye size={22} />} 
          delay={0.4}
          colorClass="text-white bg-white/10"
        />
        <StatCard 
          title="Returning Customers" 
          value="45%" 
          icon={<Users size={22} />} 
          delay={0.5}
          colorClass="text-white bg-white/10"
        />
        <StatCard 
          title="Inventory Alerts" 
          value={lowStockCount} 
          icon={<AlertTriangle size={22} />} 
          delay={0.6}
          colorClass="text-orange-400 bg-orange-400/10"
        />
      </div>
    </div>
  );
}
