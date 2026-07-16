import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function ProductsPage() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
            Products
          </h1>
          <p className="text-kaseda-silver text-sm">Manage your catalog, inventory, and pricing.</p>
        </div>
        
        <Link 
          href="/admin/products/new"
          className="bg-kaseda-accent text-kaseda-white px-6 py-3 text-sm font-medium tracking-widest uppercase flex items-center gap-2 hover:bg-kaseda-accent-dark transition-colors rounded-sm"
        >
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex gap-4">
          <input 
            type="text" 
            placeholder="Search products..." 
            className="flex-1 bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kaseda-white focus:outline-none focus:border-kaseda-accent"
          />
          <select className="bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kaseda-white focus:outline-none focus:border-kaseda-accent">
            <option>All Collections</option>
            <option>Oversized</option>
            <option>Boxy Fit</option>
          </select>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Inventory</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-sm"></div>
                <div>
                  <p className="text-kaseda-white text-sm font-medium">Essential Oversized Tee</p>
                  <p className="text-kaseda-silver text-xs">Oversized</p>
                </div>
              </td>
              <td className="p-4">
                <span className="px-2 py-1 bg-kaseda-success/10 text-kaseda-success text-[10px] uppercase tracking-widest rounded-sm border border-kaseda-success/20">Active</span>
              </td>
              <td className="p-4 text-sm text-kaseda-silver">142 in stock</td>
              <td className="p-4 text-sm text-kaseda-white">₹2,499</td>
              <td className="p-4 text-right">
                <button className="text-kaseda-accent hover:text-white text-xs uppercase tracking-widest transition-colors">Edit</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
