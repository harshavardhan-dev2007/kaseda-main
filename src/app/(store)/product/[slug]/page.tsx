import { notFound } from 'next/navigation';
import ProductDetail from '@/components/product/ProductDetail';
import type { Product, ProductColor, ProductImage } from '@/types';

// Mock product details
const MOCK_PRODUCT: Product = {
  id: 'p1',
  name: 'Essential Oversized Tee',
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
};

const MOCK_COLORS: ProductColor[] = [
  { id: 'col1', product_id: 'p1', name: 'Onyx', hex_code: '#111111', display_order: 1 },
  { id: 'col2', product_id: 'p1', name: 'Blanc', hex_code: '#F5F5F5', display_order: 2 },
  { id: 'col3', product_id: 'p1', name: 'Olive', hex_code: '#4B5320', display_order: 3 },
];

const MOCK_IMAGES: ProductImage[] = [
  { id: 'img1', product_id: 'p1', color_id: 'col1', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1480&auto=format&fit=crop', alt_text: 'Onyx Front', type: 'main', display_order: 1 },
  { id: 'img2', product_id: 'p1', color_id: 'col2', url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1287&auto=format&fit=crop', alt_text: 'Blanc Front', type: 'main', display_order: 1 },
  { id: 'img3', product_id: 'p1', color_id: 'col3', url: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1315&auto=format&fit=crop', alt_text: 'Olive Front', type: 'main', display_order: 1 },
];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // In a real app, fetch from Supabase
  const product = {
    ...MOCK_PRODUCT,
    slug,
    colors: MOCK_COLORS,
    images: MOCK_IMAGES
  };

  if (!product) {
    notFound();
  }

  return (
    <div className="bg-kaseda-black min-h-screen">
      <ProductDetail product={product} />
    </div>
  );
}
