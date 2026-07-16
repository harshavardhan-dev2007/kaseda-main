import { createClient } from './server';
import type { Category, Product } from '@/types';

export async function getCategories() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_visible', true)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return data as Category[];
}

export async function getProductsByCategory(slug: string) {
  const supabase = await createClient();

  // First, find the category by slug to get its ID
  const { data: categoryData, error: categoryError } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', slug)
    .single();

  if (categoryError || !categoryData) {
    console.error('Error fetching category by slug:', categoryError);
    return [];
  }

  // Fetch products for this category, including their main images and colors
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select(`
      *,
      images:product_images(*),
      colors:product_colors(*)
    `)
    .eq('category_id', categoryData.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (productsError) {
    console.error('Error fetching products by category:', productsError);
    return [];
  }

  return productsData as Product[];
}

export async function getProductBySlug(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      images:product_images(*),
      colors:product_colors(*),
      inventory:product_inventory(*)
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('Error fetching product by slug:', error);
    return null;
  }

  return data as Product;
}

export async function getHomepageSettings() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('homepage_content')
    .select('*');

  if (error) {
    console.error('Error fetching homepage settings:', error);
    return {};
  }

  // Convert array to a key-value object
  const settings: Record<string, any> = {};
  data.forEach((item) => {
    settings[item.key] = item.value;
  });

  return settings;
}
