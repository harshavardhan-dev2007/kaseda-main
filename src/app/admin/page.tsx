import { ArrowUpRight, Package, ShoppingCart, Users, DollarSign } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Dashboard Overview
        </h1>
        <p className="text-kaseda-silver text-sm">Welcome back to command center.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-kaseda-accent/10 text-kaseda-accent rounded-sm">
              <DollarSign size={20} />
            </div>
            <span className="flex items-center text-xs text-kaseda-success font-medium">
              +12.5% <ArrowUpRight size={14} />
            </span>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Revenue</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">{formatPrice(1245000)}</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <ShoppingCart size={20} />
            </div>
            <span className="flex items-center text-xs text-kaseda-success font-medium">
              +8.2% <ArrowUpRight size={14} />
            </span>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Orders</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">842</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <Package size={20} />
            </div>
            <span className="flex items-center text-xs text-kaseda-silver font-medium">
              0.0%
            </span>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Active Products</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">24</h3>
        </div>

        <div className="glass-panel p-6 rounded-sm border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/5 text-kaseda-white rounded-sm">
              <Users size={20} />
            </div>
            <span className="flex items-center text-xs text-kaseda-success font-medium">
              +24% <ArrowUpRight size={14} />
            </span>
          </div>
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-1">Total Customers</p>
          <h3 className="font-[var(--font-outfit)] text-2xl text-kaseda-white">1,204</h3>
        </div>
      </div>

      {/* Recent Orders Placeholder */}
      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white">Recent Orders</h3>
          <button className="text-xs text-kaseda-accent hover:text-white transition-colors uppercase tracking-widest">
            View All
          </button>
        </div>
        <div className="p-12 text-center text-kaseda-silver text-sm">
          No recent orders to display.
        </div>
      </div>
    </div>
  );
}
