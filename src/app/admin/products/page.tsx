import { createClient } from '@/lib/supabase/server';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default async function ProductsPage() {
  const supabase = await createClient();
  
  const { data: products } = await supabase
    .from('products')
    .select(`
      id,
      name,
      price,
      is_active,
      inventory:product_inventory(quantity)
    `)
    .order('created_at', { ascending: false });

  // Calculate total inventory for each product
  const productsWithStock = products?.map(p => {
    const totalStock = p.inventory?.reduce((acc: number, curr: any) => acc + curr.quantity, 0) || 0;
    return { ...p, totalStock };
  });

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
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
              <th className="p-4 font-medium">Product Name</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Total Inventory</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {productsWithStock?.map(product => (
              <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="p-4 text-sm text-kaseda-white font-medium">{product.name}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${product.is_active ? 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20' : 'bg-white/5 text-kaseda-silver border-white/10'}`}>
                    {product.is_active ? 'Active' : 'Draft'}
                  </span>
                </td>
                <td className="p-4 text-sm text-kaseda-silver">
                  {product.totalStock} in stock
                </td>
                <td className="p-4 text-sm text-kaseda-white">₹{product.price}</td>
                <td className="p-4 text-right">
                  <Link href={`/admin/products/${product.id}/edit`} className="text-kaseda-accent hover:text-white text-xs uppercase tracking-widest transition-colors">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {(!productsWithStock || productsWithStock.length === 0) && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-kaseda-silver text-sm">No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
