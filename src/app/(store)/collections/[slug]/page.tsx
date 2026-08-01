import CollectionGallery from '@/components/collection-gallery/CollectionGallery';
import { notFound } from 'next/navigation';
import { getProductsByCollection } from '@/lib/supabase/queries';

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const products = await getProductsByCollection(slug);

  if (!products || products.length === 0) {
    // If we have no products, it might be an invalid slug or just an empty category
    // For now, let's gracefully show a not found, but if you want empty categories
    // to render, you could return an empty state component here.
    notFound();
  }

  const collectionName = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="bg-kaseda-black text-kaseda-white">
      {/* Collection Header (Fixed) */}
      <div className="fixed top-24 left-10 z-50 mix-blend-difference pointer-events-none hidden md:block">
        <h1 className="font-[var(--font-outfit)] text-sm font-medium tracking-[0.4em] uppercase text-white/50">
          Collection / {collectionName}
        </h1>
      </div>

      <CollectionGallery products={products} />
    </div>
  );
}
