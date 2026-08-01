import { createClient } from '@/lib/supabase/server';
import { Plus, MoreHorizontal, Image as ImageIcon, Package } from 'lucide-react';
import Link from 'next/link';
import ProductsToolbar from '@/components/admin/ProductsToolbar';
import Image from 'next/image';

export default async function ProductsPage(props: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const searchParams = await props.searchParams;
  const q = searchParams.q || '';
  const status = searchParams.status || '';

  const supabase = await createClient();
  
  let query = supabase
    .from('products')
    .select(`
      id,
      name,
      price,
      is_active,
      is_featured,
      created_at,
      product_images(image_url),
      inventory:product_inventory(stock)
    `);

  if (q) {
    query = query.ilike('name', `%${q}%`);
  }
  
  if (status === 'active') {
    query = query.eq('is_active', true);
  } else if (status === 'draft') {
    query = query.eq('is_active', false);
  }

  const { data: products } = await query.order('created_at', { ascending: false });

  // Calculate total inventory for each product
  const productsWithStock = products?.map(p => {
    const totalStock = p.inventory?.reduce((acc: number, curr: { stock: number }) => acc + curr.stock, 0) || 0;
    const mainImage = p.product_images?.[0]?.image_url;
    return { ...p, totalStock, mainImage };
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-2">
            Products
          </h1>
          <p className="text-white/50 text-sm">Manage your catalog, inventory, and pricing.</p>
        </div>
        
        <Link 
          href="/admin/products/new"
          className="bg-white text-black hover:bg-white/90 px-6 py-2.5 text-sm font-medium transition-colors rounded-lg flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          <Plus size={18} /> Add Product
        </Link>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col">
        {/* Toolbar */}
        <ProductsToolbar initialSearch={q} />

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] tracking-widest uppercase text-white/40 bg-black/40">
                <th className="p-4 pl-6 w-12">
                  <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer" />
                </th>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Inventory</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {productsWithStock?.map(product => (
                <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-4 pl-6">
                    <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-black/50 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center relative">
                        {product.mainImage ? (
                          <Image src={product.mainImage} alt={product.name} fill unoptimized className="object-cover" />
                        ) : (
                          <ImageIcon size={20} className="text-white/20" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white group-hover:text-kaseda-accent transition-colors">
                          <Link href={`/admin/products/${product.id}/edit`}>{product.name}</Link>
                        </p>
                        <p className="text-xs text-white/40 mt-0.5">ID: {product.id.split('-')[0]}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-md border ${
                        product.is_active 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : 'bg-white/5 text-white/50 border-white/10'
                      }`}>
                        {product.is_active ? 'Active' : 'Draft'}
                      </span>
                      {product.is_featured && (
                        <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-md border bg-purple-500/10 text-purple-400 border-purple-500/20">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${product.totalStock > 0 ? 'bg-green-400' : 'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.5)]'}`} />
                      <span className="text-sm text-white/70">{product.totalStock} in stock</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm font-medium text-white">
                    ₹{product.price}
                  </td>
                  <td className="p-4 text-right pr-6">
                    <button className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {(!productsWithStock || productsWithStock.length === 0) && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-white/40 text-sm">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Package size={32} className="text-white/20" />
                      <p>No products found. Create your first product to get started.</p>
                      <Link href="/admin/products/new" className="text-kaseda-accent hover:underline mt-2">
                        Add Product
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-white/50 bg-black/20">
          <p>Showing {productsWithStock?.length || 0} products</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
