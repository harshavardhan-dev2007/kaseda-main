'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Upload } from 'lucide-react';
import { createFullProduct } from '@/app/actions/product';

interface Category { id: string; name: string; }
interface Drop { id: string; name: string; }

interface ColorVariant {
  name: string;
  hex_code: string;
  images: string[];
}

export default function ProductForm({ categories, drops }: { categories: Category[], drops: Drop[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Complex Form State
  const [colors, setColors] = useState<ColorVariant[]>([{ name: 'Onyx', hex_code: '#111111', images: [''] }]);
  
  // Inventory state: mapped by colorName + size
  const SIZES = ['S', 'M', 'L', 'XL'];
  const [inventory, setInventory] = useState<Record<string, number>>({});

  const addColor = () => {
    setColors([...colors, { name: '', hex_code: '#ffffff', images: [''] }]);
  };

  const updateColor = (index: number, field: keyof ColorVariant, value: any) => {
    const newColors = [...colors];
    newColors[index] = { ...newColors[index], [field]: value };
    setColors(newColors);
  };

  const addImage = (colorIndex: number) => {
    const newColors = [...colors];
    newColors[colorIndex].images.push('');
    setColors(newColors);
  };

  const updateImage = (colorIndex: number, imgIndex: number, value: string) => {
    const newColors = [...colors];
    newColors[colorIndex].images[imgIndex] = value;
    setColors(newColors);
  };

  const handleInventoryChange = (colorName: string, size: string, qty: string) => {
    const key = `${colorName}-${size}`;
    setInventory({ ...inventory, [key]: parseInt(qty) || 0 });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    
    // Flatten inventory back to array
    const inventoryArray = [];
    for (const color of colors) {
      if (!color.name) continue;
      for (const size of SIZES) {
        const qty = inventory[`${color.name}-${size}`] || 0;
        if (qty > 0) {
          inventoryArray.push({ colorName: color.name, size, quantity: qty });
        }
      }
    }

    const payload = {
      name: formData.get('name'),
      slug: formData.get('slug'),
      description: formData.get('description'),
      short_description: formData.get('short_description'),
      price: formData.get('price'),
      compare_at_price: formData.get('compare_at_price'),
      category_id: formData.get('category_id'),
      drop_id: formData.get('drop_id'),
      is_featured: formData.get('is_featured') === 'on',
      is_active: formData.get('is_active') === 'on',
      colors: colors.filter(c => c.name && c.hex_code),
      inventory: inventoryArray
    };

    const res = await createFullProduct(payload);
    
    if (res.success) {
      router.push('/admin/products');
    } else {
      setError(res.error || 'Failed to create product');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-12">
      
      {error && (
        <div className="p-4 bg-kaseda-error/10 border border-kaseda-error/30 text-kaseda-error text-sm rounded-sm">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="glass-panel p-8 border border-white/5 rounded-sm space-y-6">
        <h2 className="font-medium tracking-widest uppercase text-sm text-kaseda-white border-b border-white/5 pb-4">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Product Name</label>
            <input required name="name" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Slug</label>
            <input required name="slug" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Short Description</label>
          <input required name="short_description" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
        </div>

        <div>
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Full Description</label>
          <textarea required name="description" rows={4} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Price (₹)</label>
            <input required name="price" type="number" step="0.01" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Compare At Price (Optional)</label>
            <input name="compare_at_price" type="number" step="0.01" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Collection</label>
            <select required name="category_id" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none">
              <option value="">Select a collection</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Drop (Optional)</label>
            <select name="drop_id" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none">
              <option value="">No Drop</option>
              {drops.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-8 pt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input name="is_active" type="checkbox" defaultChecked className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
            <span className="text-sm text-kaseda-white">Active (Visible on site)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input name="is_featured" type="checkbox" className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
            <span className="text-sm text-kaseda-white">Featured Product</span>
          </label>
        </div>
      </div>

      {/* Colors & Images */}
      <div className="glass-panel p-8 border border-white/5 rounded-sm space-y-6">
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h2 className="font-medium tracking-widest uppercase text-sm text-kaseda-white">Colors & Images</h2>
          <button type="button" onClick={addColor} className="text-xs text-kaseda-accent hover:text-white uppercase tracking-widest flex items-center gap-1 transition-colors">
            <Plus size={14} /> Add Color
          </button>
        </div>

        {colors.map((color, colorIdx) => (
          <div key={colorIdx} className="bg-white/5 p-6 rounded-sm border border-white/5 space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Color Name</label>
                <input required value={color.name} onChange={(e) => updateColor(colorIdx, 'name', e.target.value)} placeholder="e.g. Onyx" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" />
              </div>
              <div className="w-32">
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Hex Code</label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={color.hex_code} onChange={(e) => updateColor(colorIdx, 'hex_code', e.target.value)} className="w-8 h-8 rounded-sm bg-transparent cursor-pointer" />
                  <span className="text-xs text-kaseda-silver">{color.hex_code}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Image URLs (Main image first)</label>
              <div className="space-y-2">
                {color.images.map((img, imgIdx) => (
                  <div key={imgIdx} className="flex gap-2">
                    <input 
                      required 
                      type="url"
                      value={img} 
                      onChange={(e) => updateImage(colorIdx, imgIdx, e.target.value)} 
                      placeholder="https://images.unsplash.com/..." 
                      className="flex-1 bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" 
                    />
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => addImage(colorIdx)} className="text-[10px] text-kaseda-silver hover:text-white uppercase tracking-widest mt-2 flex items-center gap-1 transition-colors">
                <Upload size={12} /> Add another image
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inventory Matrix */}
      <div className="glass-panel p-8 border border-white/5 rounded-sm space-y-6">
        <h2 className="font-medium tracking-widest uppercase text-sm text-kaseda-white border-b border-white/5 pb-4">Inventory Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
                <th className="p-4 font-medium">Color Variant</th>
                {SIZES.map(size => (
                  <th key={size} className="p-4 font-medium w-24 text-center">Size {size}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colors.filter(c => c.name).map((color, idx) => (
                <tr key={idx} className="border-b border-white/5">
                  <td className="p-4 text-sm text-kaseda-white flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: color.hex_code }}></span>
                    {color.name}
                  </td>
                  {SIZES.map(size => (
                    <td key={size} className="p-4">
                      <input 
                        type="number"
                        min="0"
                        placeholder="0"
                        onChange={(e) => handleInventoryChange(color.name, size, e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-center text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none" 
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-kaseda-accent text-white py-4 font-medium tracking-widest uppercase text-sm hover:bg-kaseda-accent-dark transition-colors disabled:opacity-50 flex justify-center items-center gap-2 rounded-sm"
      >
        {isSubmitting ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Creating Product...
          </>
        ) : (
          'Publish Product'
        )}
      </button>

    </form>
  );
}
