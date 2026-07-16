'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createFullProduct(payload: any) {
  const supabase = await createClient();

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
        drop_id: payload.drop_id || null,
        is_featured: payload.is_featured,
        is_active: payload.is_active,
      })
      .select('id')
      .single();

    if (productError || !product) throw new Error(`Product Error: ${productError?.message}`);

    const productId = product.id;

    // 2. Insert Colors
    const colorInserts = payload.colors.map((c: any, index: number) => ({
      product_id: productId,
      name: c.name,
      hex_code: c.hex_code,
      display_order: index
    }));

    const { data: insertedColors, error: colorError } = await supabase
      .from('product_colors')
      .insert(colorInserts)
      .select('id, name');

    if (colorError || !insertedColors) throw new Error(`Color Error: ${colorError?.message}`);

    // Map color names to their new database IDs for images and inventory
    const colorIdMap: Record<string, string> = {};
    insertedColors.forEach(c => { colorIdMap[c.name] = c.id; });

    // 3. Insert Images
    const imageInserts: any[] = [];
    payload.colors.forEach((c: any) => {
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
      if (imageError) throw new Error(`Image Error: ${imageError.message}`);
    }

    // 4. Insert Inventory
    const inventoryInserts: any[] = [];
    payload.inventory.forEach((inv: any) => {
      const colorId = colorIdMap[inv.colorName];
      if (colorId && inv.quantity > 0) {
        inventoryInserts.push({
          product_id: productId,
          color_id: colorId,
          size: inv.size,
          sku: `${payload.slug}-${inv.colorName}-${inv.size}`.toUpperCase(),
          quantity: parseInt(inv.quantity, 10)
        });
      }
    });

    if (inventoryInserts.length > 0) {
      const { error: invError } = await supabase.from('product_inventory').insert(inventoryInserts);
      if (invError) throw new Error(`Inventory Error: ${invError.message}`);
    }

    // Success - Revalidate routes
    revalidatePath('/');
    revalidatePath(`/collections/${payload.category_id}`); // Needs actual category slug ideally, but this clears cache
    revalidatePath('/admin/products');
    
    return { success: true };

  } catch (error: any) {
    console.error('Failed to create product:', error);
    return { success: false, error: error.message };
  }
}
