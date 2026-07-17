'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// --- COLLECTIONS ---

export async function createCollection(formData: FormData): Promise<void> {
  const supabase = await createClient();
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

  if (error) {
    console.error('createCollection error:', error);
    return;
  }
  revalidatePath('/');
  revalidatePath('/admin/collections');
}

export async function deleteCollection(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) {
    console.error('deleteCollection error:', error);
    return;
  }
  revalidatePath('/');
  revalidatePath('/admin/collections');
}

// --- DROPS ---

export async function createDrop(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const isActive = formData.get('is_active') === 'on';

  const { error } = await supabase.from('drops').insert({
    name,
    slug,
    description,
    is_active: isActive,
  });

  if (error) {
    console.error('createDrop error:', error);
    return;
  }
  revalidatePath('/admin/drops');
}

export async function deleteDrop(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from('drops').delete().eq('id', id);
  if (error) {
    console.error('deleteDrop error:', error);
    return;
  }
  revalidatePath('/admin/drops');
}

// --- HOMEPAGE CONTENT ---

export async function updateHomepageSettings(formData: FormData): Promise<void> {
  const supabase = await createClient();
  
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
        
      if (error) {
        console.error(`updateHomepageSettings error for ${entry.key}:`, error);
        return;
      }
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/homepage');
}

// --- REVIEWS ---

export async function approveReview(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('product_reviews')
    .update({ is_verified: true })
    .eq('id', id);

  if (error) {
    console.error('approveReview error:', error);
    return;
  }
  revalidatePath('/admin/reviews');
}

export async function deleteReview(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from('product_reviews').delete().eq('id', id);
  if (error) {
    console.error('deleteReview error:', error);
    return;
  }
  revalidatePath('/admin/reviews');
}

// --- COUPONS ---

export async function createCoupon(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const code = (formData.get('code') as string).toUpperCase();
  const discountType = formData.get('discount_type') as string;
  const discountValue = parseFloat(formData.get('discount_value') as string);
  const isActive = formData.get('is_active') === 'on';

  const { error } = await supabase.from('coupons').insert({
    code,
    discount_type: discountType,
    discount_value: discountValue,
    is_active: isActive,
  });

  if (error) {
    console.error('createCoupon error:', error);
    return;
  }
  revalidatePath('/admin/coupons');
}

export async function deleteCoupon(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) {
    console.error('deleteCoupon error:', error);
    return;
  }
  revalidatePath('/admin/coupons');
}
