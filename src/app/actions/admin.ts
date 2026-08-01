'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { ActionState } from './types';

function parseError(error: unknown, table: string, action: string): ActionState {
  console.error(`[Admin Action Error] ${action} on ${table}:`, error);
  const err = error as Record<string, unknown>;
  return {
    success: false,
    error: {
      code: typeof err?.code === 'string' ? err.code : 'UNKNOWN',
      message: typeof err?.message === 'string' ? err.message : 'An unexpected error occurred.',
      table,
      action
    }
  };
}

// --- COLLECTIONS ---

export async function createCollection(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const bannerImage = formData.get('banner_image') as string;
  const coverImage = formData.get('cover_image') as string;
  const displayOrder = parseInt(formData.get('display_order') as string) || 0;
  const isFeatured = formData.get('is_featured') === 'on';
  const isVisible = formData.get('is_visible') === 'on';

  const { error } = await supabase.from('collections').insert({
    name,
    slug,
    description,
    banner_image: bannerImage || null,
    cover_image: coverImage || null,
    display_order: displayOrder,
    is_featured: isFeatured,
    is_visible: isVisible,
  });

  if (error) return parseError(error, 'collections', 'CREATE');

  revalidatePath('/');
  revalidatePath('/admin/collections');
  return { success: true, message: 'Collection created successfully.' };
}

export async function updateCollection(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const id = formData.get('id') as string;
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const bannerImage = formData.get('banner_image') as string;
  const coverImage = formData.get('cover_image') as string;
  const displayOrder = parseInt(formData.get('display_order') as string) || 0;
  const isFeatured = formData.get('is_featured') === 'on';
  const isVisible = formData.get('is_visible') === 'on';

  const { error } = await supabase.from('collections').update({
    name,
    slug,
    description,
    banner_image: bannerImage || null,
    cover_image: coverImage || null,
    display_order: displayOrder,
    is_featured: isFeatured,
    is_visible: isVisible,
  }).eq('id', id);

  if (error) return parseError(error, 'collections', 'UPDATE');

  revalidatePath('/');
  revalidatePath('/admin/collections');
  return { success: true, message: 'Collection updated successfully.' };
}

export async function deleteCollection(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('collections').delete().eq('id', id);
  
  if (error) return parseError(error, 'collections', 'DELETE');

  revalidatePath('/');
  revalidatePath('/admin/collections');
  return { success: true, message: 'Collection deleted successfully.' };
}

// --- CATEGORIES ---

export async function createCategory(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const imageUrl = formData.get('image_url') as string;
  const displayOrder = parseInt(formData.get('display_order') as string) || 0;
  const isVisible = formData.get('is_visible') === 'on';

  const { error } = await supabase.from('categories').insert({
    name,
    slug,
    description,
    image_url: imageUrl || null,
    display_order: displayOrder,
    is_visible: isVisible,
  });

  if (error) return parseError(error, 'categories', 'CREATE');

  revalidatePath('/');
  revalidatePath('/admin/categories');
  return { success: true, message: 'Category created successfully.' };
}

export async function updateCategory(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const id = formData.get('id') as string;
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const imageUrl = formData.get('image_url') as string;
  const displayOrder = parseInt(formData.get('display_order') as string) || 0;
  const isVisible = formData.get('is_visible') === 'on';

  const { error } = await supabase.from('categories').update({
    name,
    slug,
    description,
    image_url: imageUrl || null,
    display_order: displayOrder,
    is_visible: isVisible,
  }).eq('id', id);

  if (error) return parseError(error, 'categories', 'UPDATE');

  revalidatePath('/');
  revalidatePath('/admin/categories');
  return { success: true, message: 'Category updated successfully.' };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  
  if (error) return parseError(error, 'categories', 'DELETE');

  revalidatePath('/');
  revalidatePath('/admin/categories');
  return { success: true, message: 'Category deleted successfully.' };
}

// --- DROPS ---

export async function createDrop(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;

  const dropData = {
    name,
    slug,
    description,
  };

  const { error } = await supabase.from('drops').insert(dropData);

  if (error) return parseError(error, 'drops', 'CREATE');

  revalidatePath('/admin/drops');
  return { success: true, message: 'Drop created successfully.' };
}

export async function deleteDrop(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('drops').delete().eq('id', id);
  
  if (error) return parseError(error, 'drops', 'DELETE');

  revalidatePath('/admin/drops');
  return { success: true, message: 'Drop deleted successfully.' };
}

// --- HOMEPAGE CONTENT ---

export async function updateHomepageSettings(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  
  const entries = [
    { key: 'hero_title', value: formData.get('hero_title') as string },
    { key: 'hero_subtitle', value: formData.get('hero_subtitle') as string },
    { key: 'hero_video_url', value: formData.get('hero_video_url') as string },
  ];

  for (const entry of entries) {
    if (entry.value !== null) {
      const { error } = await supabase
        .from('homepage_content')
        .upsert({ key: entry.key, value: entry.value }, { onConflict: 'key' });
        
      if (error) return parseError(error, 'homepage_content', `UPSERT ${entry.key}`);
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/homepage');
  return { success: true, message: 'Homepage settings updated.' };
}

// --- REVIEWS ---

export async function approveReview(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('product_reviews')
    .update({ is_verified: true })
    .eq('id', id);

  if (error) return parseError(error, 'product_reviews', 'UPDATE');

  revalidatePath('/admin/reviews');
  return { success: true, message: 'Review approved.' };
}

export async function deleteReview(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('product_reviews').delete().eq('id', id);
  
  if (error) return parseError(error, 'product_reviews', 'DELETE');

  revalidatePath('/admin/reviews');
  return { success: true, message: 'Review deleted.' };
}

// --- COUPONS ---

export async function createCoupon(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const supabase = createAdminClient();
  const code = (formData.get('code') as string).toUpperCase();
  const type = formData.get('discount_type') as string;
  const value = parseFloat(formData.get('discount_value') as string);
  const isActive = formData.get('is_active') === 'on';

  const { error } = await supabase.from('coupons').insert({
    code,
    type,
    value,
    is_active: isActive,
  });

  if (error) return parseError(error, 'coupons', 'CREATE');

  revalidatePath('/admin/coupons');
  return { success: true, message: 'Coupon created successfully.' };
}

export async function deleteCoupon(id: string): Promise<ActionState> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  
  if (error) return parseError(error, 'coupons', 'DELETE');

  revalidatePath('/admin/coupons');
  return { success: true, message: 'Coupon deleted successfully.' };
}
