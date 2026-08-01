import { createClient } from '@/lib/supabase/server';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  
  let productCount = 0;
  let categoryCount = 0;
  let inventoryTotal = 0;

  try {
    const { count } = await supabase.from('products').select('*', { count: 'exact', head: true });
    productCount = count || 0;
  } catch {}
  
  try {
    const { count } = await supabase.from('categories').select('*', { count: 'exact', head: true });
    categoryCount = count || 0;
  } catch {}
  
  try {
    const { data } = await supabase.from('product_inventory').select('stock');
    inventoryTotal = data?.reduce((acc: number, r: { stock: number }) => acc + (r.stock || 0), 0) || 0;
  } catch {}

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Analytics
        </h1>
        <p className="text-kaseda-silver text-sm">Overview of your store performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-sm border border-white/5 text-center">
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-2">Total Products</p>
          <h3 className="font-[var(--font-outfit)] text-3xl text-kaseda-white">{productCount}</h3>
        </div>
        <div className="glass-panel p-6 rounded-sm border border-white/5 text-center">
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-2">Collections</p>
          <h3 className="font-[var(--font-outfit)] text-3xl text-kaseda-white">{categoryCount}</h3>
        </div>
        <div className="glass-panel p-6 rounded-sm border border-white/5 text-center">
          <p className="text-kaseda-silver text-sm font-medium tracking-wide uppercase mb-2">Total Units in Stock</p>
          <h3 className="font-[var(--font-outfit)] text-3xl text-kaseda-white">{inventoryTotal}</h3>
        </div>
      </div>
    </div>
  );
}
