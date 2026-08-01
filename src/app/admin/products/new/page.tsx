import { createAdminClient } from '@/lib/supabase/admin';
import ProductWizard from '@/components/admin/products/ProductWizard';

export default async function NewProductPage() {
  const supabase = createAdminClient();

  // Fetch categories and drops for the form dropdowns
  const { data: categories } = await supabase.from('categories').select('id, name');
  const { data: collections } = await supabase.from('collections').select('id, name');
  const { data: drops } = await supabase.from('drops').select('id, name');

  return (
    <div className="pb-20">
      <ProductWizard 
        categories={categories || []} 
        collections={collections || []}
        drops={drops || []} 
      />
    </div>
  );
}
