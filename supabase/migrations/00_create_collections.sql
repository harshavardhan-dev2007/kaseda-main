-- Create Collections Table
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    banner_image TEXT,
    cover_image TEXT,
    display_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on collections
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;

-- Create policies for collections
CREATE POLICY "Collections are viewable by everyone" ON public.collections
    FOR SELECT USING (true);

-- Allow Service Role to manage collections (this is implicit, but good to be explicit or leave it to standard service_role bypass)
-- Actually, service_role bypasses RLS automatically, so no need for explicit policies for admin operations if using service_role key.

-- Add collection_id to products
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS products_collection_id_idx ON public.products(collection_id);

-- Update products foreign key constraints (already added above)
