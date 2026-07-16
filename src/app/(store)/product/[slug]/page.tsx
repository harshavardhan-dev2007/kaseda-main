import { notFound } from 'next/navigation';
import ProductDetail from '@/components/product/ProductDetail';
import { getProductBySlug } from '@/lib/supabase/queries';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Ensure arrays exist even if relations returned null
  const completeProduct = {
    ...product,
    colors: product.colors || [],
    images: product.images || [],
    inventory: product.inventory || []
  };

  return (
    <div className="bg-kaseda-black min-h-screen">
      <ProductDetail product={completeProduct} />
    </div>
  );
}
