import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function test() {
  console.log('Fetching categories...');
  const { data, error } = await supabase.from('categories').select('*');
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Categories:', data);
  }
}

test();
