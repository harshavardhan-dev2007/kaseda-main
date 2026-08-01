import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runTest() {
  console.log("Starting E2E Inventory Test...\n");

  try {
    // 1. Create a dummy category
    console.log("1. Creating dummy category...");
    const { data: category, error: catError } = await supabase
      .from('categories')
      .insert({
        name: 'Test Category',
        slug: 'test-category-' + Date.now(),
        display_order: 1,
        is_visible: true
      })
      .select('id').single();
      
    if (catError) throw catError;
    const categoryId = category.id;

    // 2. Create Product
    console.log("2. Creating product...");
    const productSlug = 'test-prod-' + Date.now();
    const { data: product, error: prodError } = await supabase
      .from('products')
      .insert({
        name: 'Test Product',
        slug: productSlug,
        description: 'Test',
        short_description: 'Test',
        price: 100,
        category_id: categoryId,
        is_active: true
      })
      .select('id').single();
      
    if (prodError) throw prodError;
    const productId = product.id;

    // 3. Create Color
    console.log("3. Creating color...");
    const { data: color, error: colError } = await supabase
      .from('product_colors')
      .insert({
        product_id: productId,
        name: 'TestColor',
        hex_code: '#000000',
        display_order: 0
      })
      .select('id').single();

    if (colError) throw colError;
    const colorId = color.id;

    // 4. Create Inventory row with stock = 10
    console.log("4. Creating inventory (stock = 10)...");
    const { data: inventory, error: invError } = await supabase
      .from('product_inventory')
      .insert({
        product_id: productId,
        color_id: colorId,
        size: 'L',
        stock: 10
      })
      .select('id, stock').single();
      
    if (invError) throw invError;
    
    if (inventory.stock !== 10) {
      throw new Error(`Expected initial stock 10, got ${inventory.stock}`);
    }
    console.log(`✅ Inventory created with stock: ${inventory.stock}`);

    // 5. Update Inventory to 15
    console.log("5. Updating inventory stock to 15...");
    const { error: updError } = await supabase
      .from('product_inventory')
      .update({ stock: 15 })
      .eq('id', inventory.id);
      
    if (updError) throw updError;

    const { data: updatedInv } = await supabase
      .from('product_inventory')
      .select('stock')
      .eq('id', inventory.id)
      .single();

    if (updatedInv?.stock !== 15) {
      throw new Error(`Expected updated stock 15, got ${updatedInv?.stock}`);
    }
    console.log(`✅ Inventory updated to stock: ${updatedInv.stock}`);

    // 6. Create Fake Order and Order Items
    console.log("6. Creating fake order and order_item...");
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: 'TEST-' + Date.now(),
        status: 'pending',
        subtotal: 100,
        discount: 0,
        shipping_cost: 0,
        total: 100,
        shipping_address: {}
      })
      .select('id').single();
      
    if (orderError) throw orderError;
    const orderId = order.id;

    const { error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: orderId,
        product_id: productId,
        color: 'TestColor',
        size: 'L',
        quantity: 2, // Purchased quantity
        price: 100
      });
      
    if (itemError) throw itemError;

    // 7. Simulate Webhook
    console.log("7. Simulating webhook deducting inventory...");
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);
      
    if (orderItems && orderItems.length > 0) {
      for (const item of orderItems) {
        const { data: invData } = await supabase
          .from('product_inventory')
          .select('id, stock')
          .eq('product_id', item.product_id)
          .eq('size', item.size)
          .limit(1)
          .single();

        if (invData) {
          const newStock = Math.max(0, invData.stock - item.quantity);
          await supabase
            .from('product_inventory')
            .update({ stock: newStock })
            .eq('id', invData.id);
        }
      }
    }

    const { data: finalInv } = await supabase
      .from('product_inventory')
      .select('stock')
      .eq('id', inventory.id)
      .single();

    if (finalInv?.stock !== 13) {
      throw new Error(`Expected final stock 13 (15 - 2), got ${finalInv?.stock}`);
    }
    console.log(`✅ Inventory correctly deducted by 2! Final stock: ${finalInv.stock}`);

    console.log("\n🎉 All E2E inventory tests passed successfully!");
    
  } catch (err) {
    console.error("Test Failed:", err);
    process.exit(1);
  }
}

runTest();
