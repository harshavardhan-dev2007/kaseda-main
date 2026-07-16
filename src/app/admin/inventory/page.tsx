import { createClient } from '@/lib/supabase/server';

export default async function InventoryPage() {
  const supabase = await createClient();
  
  const { data: inventoryItems } = await supabase
    .from('product_inventory')
    .select(`
      id,
      size,
      quantity,
      sku,
      product:products(name),
      color:product_colors(name, hex_code)
    `)
    .order('quantity', { ascending: true }); // Show lowest stock first

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Inventory
        </h1>
        <p className="text-kaseda-silver text-sm">Monitor stock levels across all product variants.</p>
      </div>

      <div className="glass-panel rounded-sm border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
              <th className="p-4 font-medium">SKU</th>
              <th className="p-4 font-medium">Product Name</th>
              <th className="p-4 font-medium">Variant (Color & Size)</th>
              <th className="p-4 font-medium">Stock Status</th>
              <th className="p-4 font-medium text-right">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {inventoryItems?.map((item: any) => {
              let stockStatus = 'In Stock';
              let statusColor = 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20';
              
              if (item.quantity === 0) {
                stockStatus = 'Out of Stock';
                statusColor = 'bg-kaseda-error/10 text-kaseda-error border-kaseda-error/20';
              } else if (item.quantity < 10) {
                stockStatus = 'Low Stock';
                statusColor = 'bg-orange-500/10 text-orange-500 border-orange-500/20';
              }

              return (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-xs text-kaseda-silver font-mono">{item.sku}</td>
                  <td className="p-4 text-sm text-kaseda-white font-medium">{item.product?.name}</td>
                  <td className="p-4 text-sm text-kaseda-silver flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: item.color?.hex_code }}></span>
                    {item.color?.name} / {item.size}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${statusColor}`}>
                      {stockStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right font-[var(--font-outfit)] text-lg text-kaseda-white">
                    {item.quantity}
                  </td>
                </tr>
              );
            })}
            {(!inventoryItems || inventoryItems.length === 0) && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-kaseda-silver text-sm">No inventory records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
