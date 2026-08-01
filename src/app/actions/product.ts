'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { ActionState } from './types';

function parseError(error: unknown, table: string, action: string): ActionState {
  console.error(`[Product Action Error] ${action} on ${table}:`, error);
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

interface ColorVariant {
  name: string;
  hex_code: string;
  images?: string[];
}

interface InventoryItem {
  colorName: string;
  size: string;
  stock: number;
}

export interface ProductPayload {
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: string;
  compare_at_price?: string;
  category_id: string;
  collection_id: string;
  drop_id?: string;
  is_featured: boolean;
  is_active: boolean;
  colors: ColorVariant[];
  inventory: InventoryItem[];
}

export async function createFullProduct(payload: ProductPayload): Promise<ActionState> {
  const supabase = createAdminClient();

  try {
    // 1. Insert Product
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        name: payload.name,
        slug: payload.slug,
        description: payload.description,
        short_description: payload.short_description,
        price: parseFloat(payload.price),
        compare_at_price: payload.compare_at_price ? parseFloat(payload.compare_at_price) : null,
        category_id: payload.category_id,
        collection_id: payload.collection_id,
        drop_id: payload.drop_id || null,
        is_featured: payload.is_featured,
        is_active: payload.is_active,
      })
      .select('id')
      .single();

    if (productError || !product) return parseError(productError, 'products', 'CREATE');

    const productId = product.id;

    // 2. Insert Colors
    const colorInserts = payload.colors.map((c, index: number) => ({
      product_id: productId,
      name: c.name,
      hex_code: c.hex_code,
      display_order: index
    }));

    const { data: insertedColors, error: colorError } = await supabase
      .from('product_colors')
      .insert(colorInserts)
      .select('id, name');

    if (colorError || !insertedColors) return parseError(colorError, 'product_colors', 'CREATE');

    // Map color names to their new database IDs for images and inventory
    const colorIdMap: Record<string, string> = {};
    insertedColors.forEach(c => { colorIdMap[c.name] = c.id; });

    // 3. Insert Images
    const imageInserts: Array<Record<string, unknown>> = [];
    payload.colors.forEach((c) => {
      const colorId = colorIdMap[c.name];
      if (colorId && c.images) {
        c.images.forEach((imgUrl: string, imgIndex: number) => {
          imageInserts.push({
            product_id: productId,
            color_id: colorId,
            url: imgUrl,
            alt_text: `${payload.name} in ${c.name}`,
            type: imgIndex === 0 ? 'main' : 'gallery',
            display_order: imgIndex
          });
        });
      }
    });

    if (imageInserts.length > 0) {
      const { error: imageError } = await supabase.from('product_images').insert(imageInserts);
      if (imageError) return parseError(imageError, 'product_images', 'CREATE');
    }

    // 4. Insert Inventory
    const inventoryInserts: Array<Record<string, unknown>> = [];
    payload.inventory.forEach((inv) => {
      const colorId = colorIdMap[inv.colorName];
      if (colorId && inv.stock > 0) {
        inventoryInserts.push({
          product_id: productId,
          color_id: colorId,
          size: inv.size,
          stock: typeof inv.stock === 'string' ? parseInt(inv.stock, 10) : inv.stock
        });
      }
    });

    if (inventoryInserts.length > 0) {
      const { error: invError } = await supabase.from('product_inventory').insert(inventoryInserts);
      if (invError) return parseError(invError, 'product_inventory', 'CREATE');
    }

    // Success - Revalidate routes
    revalidatePath('/');
    revalidatePath(`/categories/${payload.category_id}`); 
    revalidatePath(`/collections/${payload.collection_id}`);
    revalidatePath('/admin/products');
    
    return { success: true, message: 'Product created successfully.' };

  } catch (error) {
    return parseError(error, 'products', 'CREATE_CATCH');
  }
}

export async function updateProduct(id: string, payload: Partial<ProductPayload>): Promise<ActionState> {
  const supabase = createAdminClient();

  const updateData: Record<string, unknown> = {};
  if (payload.name) updateData.name = payload.name;
  if (payload.slug) updateData.slug = payload.slug;
  if (payload.description) updateData.description = payload.description;
  if (payload.short_description) updateData.short_description = payload.short_description;
  if (payload.price) updateData.price = parseFloat(payload.price);
  if (payload.compare_at_price) updateData.compare_at_price = parseFloat(payload.compare_at_price);
  if (payload.category_id) updateData.category_id = payload.category_id;
  if (payload.collection_id) updateData.collection_id = payload.collection_id;
  if (payload.drop_id) updateData.drop_id = payload.drop_id;
  if (payload.is_featured !== undefined) updateData.is_featured = payload.is_featured;
  if (payload.is_active !== undefined) updateData.is_active = payload.is_active;

  const { error } = await supabase.from('products').update(updateData).eq('id', id);
  if (error) return parseError(error, 'products', 'UPDATE');

  revalidatePath('/admin/products');
  return { success: true, message: 'Product updated successfully.' };
}

export async function updateInventory(inventoryId: string, stock: number): Promise<ActionState> {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from('product_inventory')
    .update({ stock })
    .eq('id', inventoryId);

  if (error) return parseError(error, 'product_inventory', 'UPDATE');

  revalidatePath('/admin/inventory');
  return { success: true, message: 'Inventory updated successfully.' };
}
