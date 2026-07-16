import { createClient } from '@/lib/supabase/server';
import ProductForm from '@/components/admin/ProductForm';

export default async function NewProductPage() {
  const supabase = await createClient();
  
  // Fetch available categories and drops to populate select dropdowns
  const { data: categories } = await supabase.from('categories').select('id, name').eq('is_visible', true);
  const { data: drops } = await supabase.from('drops').select('id, name').eq('is_active', true);

  return (
    <div className="space-y-8 pb-24">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Add New Product
        </h1>
        <p className="text-kaseda-silver text-sm">Create a new item in the catalog. All fields are required unless marked optional.</p>
      </div>

      {/* The massive complex client-side form handles all the state */}
      <ProductForm 
        categories={categories || []} 
        drops={drops || []} 
      />
    </div>
  );
}
