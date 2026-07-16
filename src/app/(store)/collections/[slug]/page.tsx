import CollectionGallery from '@/components/collection-gallery/CollectionGallery';
import { notFound } from 'next/navigation';
import type { Product } from '@/types';

// Mock data
const MOCK_PRODUCTS: Record<string, Product[]> = {
  'oversized': [
    {
      id: 'p1',
      name: 'Essential Oversized Tee - Onyx',
      slug: 'essential-oversized-tee-onyx',
      description: 'The quintessential oversized t-shirt. Crafted from heavyweight 240 GSM organic cotton, featuring dropped shoulders and a perfectly balanced boxy drape. Designed for ultimate comfort without compromising on structure.',
      short_description: 'Heavyweight 240 GSM cotton. Signature oversized fit.',
      price: 2499,
      compare_at_price: 3499,
      category_id: 'c1',
      drop_id: null,
      is_featured: true,
      is_active: true,
      seo_title: null,
      seo_description: null,
      created_at: '',
      updated_at: '',
      images: [
        { id: 'i1', product_id: 'p1', color_id: null, url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1480&auto=format&fit=crop', alt_text: '', type: 'main', display_order: 1 }
      ]
    },
    {
      id: 'p2',
      name: 'Structured Boxy Tee - Blanc',
      slug: 'structured-boxy-tee-blanc',
      description: 'A structural masterpiece. Cut wider and slightly shorter than traditional tees to create a distinct architectural silhouette. Made from ultra-dense cotton jersey that holds its shape flawlessly.',
      short_description: 'Architectural silhouette. Ultra-dense cotton.',
      price: 2299,
      compare_at_price: 2999,
      category_id: 'c1',
      drop_id: null,
      is_featured: false,
      is_active: true,
      seo_title: null,
      seo_description: null,
      created_at: '',
      updated_at: '',
      images: [
        { id: 'i2', product_id: 'p2', color_id: null, url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1287&auto=format&fit=crop', alt_text: '', type: 'main', display_order: 1 }
      ]
    },
    {
      id: 'p3',
      name: 'Washed Drop-Shoulder - Olive',
      slug: 'washed-drop-shoulder-olive',
      description: 'Vintage wash finish meets modern proportions. This piece undergoes a specialized garment dyeing process to achieve a worn-in, incredibly soft texture while maintaining its premium weight.',
      short_description: 'Vintage wash finish. Garment dyed.',
      price: 2799,
      compare_at_price: 3999,
      category_id: 'c1',
      drop_id: null,
      is_featured: false,
      is_active: true,
      seo_title: null,
      seo_description: null,
      created_at: '',
      updated_at: '',
      images: [
        { id: 'i3', product_id: 'p3', color_id: null, url: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1315&auto=format&fit=crop', alt_text: '', type: 'main', display_order: 1 }
      ]
    }
  ]
};

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // In a real app, fetch from Supabase based on category slug
  const products = MOCK_PRODUCTS[slug] || MOCK_PRODUCTS['oversized'];

  if (!products || products.length === 0) {
    notFound();
  }

  const categoryName = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="bg-kaseda-black text-kaseda-white">
      {/* Category Header (Fixed) */}
      <div className="fixed top-24 left-10 z-50 mix-blend-difference pointer-events-none hidden md:block">
        <h1 className="font-[var(--font-outfit)] text-sm font-medium tracking-[0.4em] uppercase text-white/50">
          Collection / {categoryName}
        </h1>
      </div>

      <CollectionGallery products={products} />
    </div>
  );
}
