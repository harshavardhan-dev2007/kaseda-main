'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// --- COLLECTIONS ---

export async function createCollection(formData: FormData) {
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
    image_url: imageUrl,
    display_order: displayOrder,
    is_visible: isVisible,
  });

  if (error) throw new Error(error.message);
  revalidatePath('/'); // Revalidate storefront homepage where categories are shown
  revalidatePath('/admin/collections');
}

export async function deleteCollection(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath('/admin/collections');
}

// --- DROPS ---

export async function createDrop(formData: FormData) {
  const supabase = await createClient();
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const description = formData.get('description') as string;
  const isVisible = formData.get('is_active') === 'on';

  const { error } = await supabase.from('drops').insert({
    name,
    slug,
    description,
    is_active: isVisible,
  });

  if (error) throw new Error(error.message);
  revalidatePath('/admin/drops');
}

export async function deleteDrop(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('drops').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/drops');
}

// --- HOMEPAGE CONTENT ---

export async function updateHomepageSettings(formData: FormData) {
  const supabase = await createClient();
  
  const entries = [
    { key: 'hero_title', value: formData.get('hero_title') as string },
    { key: 'hero_subtitle', value: formData.get('hero_subtitle') as string },
    { key: 'hero_video_url', value: formData.get('hero_video_url') as string },
  ];

  for (const entry of entries) {
    if (entry.value !== null) {
      // Upsert logic based on key
      const { error } = await supabase
        .from('homepage_content')
        .upsert({ key: entry.key, value: entry.value }, { onConflict: 'key' });
        
      if (error) throw new Error(`Failed to update ${entry.key}: ${error.message}`);
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/homepage');
}
