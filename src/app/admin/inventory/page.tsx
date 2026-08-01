import { createClient } from '@/lib/supabase/server';
import { AlertTriangle, Archive, ArrowDownToLine, RefreshCw } from 'lucide-react';

import InventoryToolbar from '@/components/admin/InventoryToolbar';
import InventoryRow from '@/components/admin/InventoryRow';

export default async function InventoryPage(props: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const searchParams = await props.searchParams;
  const q = searchParams.q || '';
  const status = searchParams.status || '';

  const supabase = await createClient();
  
  let query = supabase
    .from('product_inventory')
    .select(`
      id,
      size,
      stock,
      product:products(name),
      color:product_colors(name, hex_code)
    `);

  if (q) {
    // Cannot search by sku since it doesn't exist
  }
  if (status === 'in_stock') {
    query = query.gt('stock', 10);
  } else if (status === 'low_stock') {
    query = query.gt('stock', 0).lte('stock', 10);
  } else if (status === 'out_of_stock') {
    query = query.eq('stock', 0);
  }

  const { data: inventoryItems } = await query.order('stock', { ascending: true }); // Show lowest stock first

  const lowStockCount = inventoryItems?.filter(i => i.stock > 0 && i.stock <= 10).length || 0;
  const outOfStockCount = inventoryItems?.filter(i => i.stock === 0).length || 0;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-2">
            Inventory
          </h1>
          <p className="text-white/50 text-sm">Monitor stock levels across all product variants.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/5 flex items-center gap-2">
            <ArrowDownToLine size={16} /> Export
          </button>
          <button className="bg-white text-black hover:bg-white/90 px-6 py-2.5 text-sm font-medium transition-colors rounded-lg flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            <RefreshCw size={16} /> Update Stock
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 text-red-400 mb-2">
            <AlertTriangle size={18} />
            <h3 className="text-sm font-medium uppercase tracking-widest">Out of Stock</h3>
          </div>
          <p className="text-3xl font-[var(--font-outfit)] text-white">{outOfStockCount}</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 text-orange-400 mb-2">
            <Archive size={18} />
            <h3 className="text-sm font-medium uppercase tracking-widest">Low Stock</h3>
          </div>
          <p className="text-3xl font-[var(--font-outfit)] text-white">{lowStockCount}</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 text-white/50 mb-2">
            <Archive size={18} />
            <h3 className="text-sm font-medium uppercase tracking-widest">Total Variants</h3>
          </div>
          <p className="text-3xl font-[var(--font-outfit)] text-white">{inventoryItems?.length || 0}</p>
        </div>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col">
        {/* Toolbar */}
        <InventoryToolbar initialSearch={q} />

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] tracking-widest uppercase text-white/40 bg-black/40">
                <th className="p-4 pl-6 font-medium">Product</th>
                <th className="p-4 font-medium">Variant</th>
                <th className="p-4 font-medium text-center">Status</th>
                <th className="p-4 font-medium text-right pr-6">Stock</th>
              </tr>
            </thead>
            <tbody>
              {inventoryItems?.map((item: { id: string; stock: number; size: string; product?: { name: string } | { name: string }[] | null; color?: { name: string; hex_code: string } | { name: string; hex_code: string }[] | null }) => {
                // Ensure arrays are unwrapped if needed
                const unwrappedItem = {
                  ...item,
                  product: Array.isArray(item.product) ? item.product[0] : item.product,
                  color: Array.isArray(item.color) ? item.color[0] : item.color,
                };
                return <InventoryRow key={item.id} item={unwrappedItem as { id: string; stock: number; size: string; product?: { name: string }; color?: { name: string; hex_code: string } }} />;
              })}
              {(!inventoryItems || inventoryItems.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-white/40 text-sm">
                    No inventory records found. Create products to see inventory.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
