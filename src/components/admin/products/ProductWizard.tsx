'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Plus } from 'lucide-react';
import { createFullProduct } from '@/app/actions/product';
import ImageUploadWidget from '@/components/admin/ImageUploadWidget';

interface Category { id: string; name: string; }
interface Collection { id: string; name: string; }
interface Drop { id: string; name: string; }

interface ColorVariant {
  name: string;
  hex_code: string;
  images: string[];
}

const STEPS = [
  'Basic Info',
  'Pricing',
  'Images',
  'Variants',
  'SEO',
  'Publish'
];

const SIZES = ['S', 'M', 'L', 'XL'];

export default function ProductWizard({ categories, collections, drops }: { categories: Category[], collections: Collection[], drops: Drop[] }) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    short_description: '',
    description: '',
    price: '',
    compare_at_price: '',
    category_id: '',
    collection_id: '',
    drop_id: '',
    is_active: true,
    is_featured: false,
    meta_title: '',
    meta_description: ''
  });

  const [colors, setColors] = useState<ColorVariant[]>([{ name: '', hex_code: '#111111', images: [] }]);
  const [inventory, setInventory] = useState<Record<string, number>>({});

  const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const handlePrev = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const updateColor = <K extends keyof ColorVariant>(index: number, field: K, value: ColorVariant[K]) => {
    const newColors = [...colors];
    newColors[index] = { ...newColors[index], [field]: value };
    setColors(newColors);
  };

  const handleInventoryChange = (colorName: string, size: string, qty: string) => {
    setInventory(prev => ({ ...prev, [`${colorName}-${size}`]: parseInt(qty) || 0 }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    const inventoryArray = [];
    for (const color of colors) {
      if (!color.name) continue;
      for (const size of SIZES) {
        const qty = inventory[`${color.name}-${size}`] || 0;
        if (qty > 0) {
          inventoryArray.push({ colorName: color.name, size, stock: qty });
        }
      }
    }

    const payload = {
      ...formData,
      colors: colors.filter(c => c.name && c.hex_code),
      inventory: inventoryArray
    };

    const res = await createFullProduct(payload);
    
    if (res.success) {
      router.push('/admin/products');
    } else {
      setError(res.error?.message || 'Failed to create product');
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-medium text-white mb-6">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Product Name</label>
                <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Slug</label>
                <input required name="slug" value={formData.slug} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Short Description</label>
              <input required name="short_description" value={formData.short_description} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Full Description</label>
              <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors custom-scrollbar" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Category</label>
                <select required name="category_id" value={formData.category_id} onChange={handleChange} className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors">
                  <option value="">Select a category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Collection</label>
                <select required name="collection_id" value={formData.collection_id} onChange={handleChange} className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors">
                  <option value="">Select a collection</option>
                  {collections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Drop (Optional)</label>
                <select name="drop_id" value={formData.drop_id} onChange={handleChange} className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors">
                  <option value="">No Drop</option>
                  {drops.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-medium text-white mb-6">Pricing & Inventory Policy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Selling Price (₹)</label>
                <input required name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Compare At Price (MRP)</label>
                <input name="compare_at_price" type="number" step="0.01" value={formData.compare_at_price} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-white">Images & Colors</h2>
              <button 
                type="button" 
                onClick={() => setColors([...colors, { name: '', hex_code: '#ffffff', images: [] }])}
                className="flex items-center gap-2 text-sm text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={16} /> Add Color Variant
              </button>
            </div>
            
            <div className="space-y-8">
              {colors.map((color, idx) => (
                <div key={idx} className="p-6 bg-white/5 border border-white/10 rounded-xl space-y-6">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Color Name</label>
                      <input required value={color.name} onChange={(e) => updateColor(idx, 'name', e.target.value)} placeholder="e.g. Onyx" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
                    </div>
                    <div className="w-32">
                      <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Hex Code</label>
                      <div className="flex gap-2 items-center">
                        <input type="color" value={color.hex_code} onChange={(e) => updateColor(idx, 'hex_code', e.target.value)} className="w-8 h-8 rounded bg-transparent cursor-pointer" />
                        <span className="text-xs text-white/50">{color.hex_code}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Upload Images</label>
                    <ImageUploadWidget 
                      value={color.images} 
                      onChange={(urls) => updateColor(idx, 'images', urls)} 
                      maxFiles={5}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-medium text-white mb-6">Inventory Matrix</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] tracking-widest uppercase text-white/40 bg-black/40">
                    <th className="p-4 font-medium">Color Variant</th>
                    {SIZES.map(size => (
                      <th key={size} className="p-4 font-medium w-24 text-center">Size {size}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {colors.filter(c => c.name).map((color, idx) => (
                    <tr key={idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-sm text-white flex items-center gap-3">
                        <span className="w-4 h-4 rounded-full border border-white/20 shadow-inner" style={{ backgroundColor: color.hex_code }}></span>
                        {color.name}
                      </td>
                      {SIZES.map(size => (
                        <td key={size} className="p-4">
                          <input 
                            type="number"
                            min="0"
                            placeholder="0"
                            value={inventory[`${color.name}-${size}`] || ''}
                            onChange={(e) => handleInventoryChange(color.name, size, e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-md px-2 py-1.5 text-center text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" 
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                  {colors.filter(c => c.name).length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-white/40 text-sm">
                        Please add colors in the previous step first.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-medium text-white mb-6">Search Engine Optimization</h2>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Meta Title</label>
              <input name="meta_title" value={formData.meta_title} onChange={handleChange} placeholder="Optional override" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-white/50 mb-2">Meta Description</label>
              <textarea name="meta_description" value={formData.meta_description} onChange={handleChange} rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-kaseda-accent focus:outline-none transition-colors custom-scrollbar" />
            </div>
            <div className="mt-8 p-6 bg-black/40 border border-white/5 rounded-xl">
              <h3 className="text-sm font-medium text-white mb-4">Search Preview</h3>
              <div className="space-y-1">
                <p className="text-blue-400 text-lg hover:underline cursor-pointer">{formData.meta_title || formData.name || 'Product Name'}</p>
                <p className="text-green-500 text-sm">https://kaseda.co/products/{formData.slug || 'product-slug'}</p>
                <p className="text-white/60 text-sm max-w-2xl">{formData.meta_description || formData.short_description || 'Product description will appear here in search engine results.'}</p>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8 text-center py-12">
            <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-[var(--font-outfit)] text-white mb-2">Ready to Publish</h2>
              <p className="text-white/50">Your product is configured and ready to go live on the store.</p>
            </div>
            
            <div className="flex justify-center gap-8 pt-6">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input name="is_active" type="checkbox" checked={formData.is_active} onChange={handleChange} className="peer sr-only" />
                  <div className="w-5 h-5 rounded border border-white/30 bg-transparent peer-checked:bg-kaseda-accent peer-checked:border-kaseda-accent transition-colors" />
                  <Check size={12} className="absolute text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-sm text-white/80 group-hover:text-white transition-colors">Active on site</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input name="is_featured" type="checkbox" checked={formData.is_featured} onChange={handleChange} className="peer sr-only" />
                  <div className="w-5 h-5 rounded border border-white/30 bg-transparent peer-checked:bg-kaseda-accent peer-checked:border-kaseda-accent transition-colors" />
                  <Check size={12} className="absolute text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-sm text-white/80 group-hover:text-white transition-colors">Featured Product</span>
              </label>
            </div>

            {error && (
              <div className="max-w-md mx-auto mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">
                {error}
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Wizard Header */}
      <div className="mb-12">
        <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-8">Add New Product</h1>
        
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-white/5 z-0" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-kaseda-accent z-0 transition-all duration-500"
            style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
          />
          
          {STEPS.map((step, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-300 ${
                idx <= currentStep ? 'bg-kaseda-accent text-black shadow-[0_0_15px_rgba(176,147,90,0.5)]' : 'bg-black border border-white/10 text-white/30'
              }`}>
                {idx < currentStep ? <Check size={14} /> : idx + 1}
              </div>
              <span className={`text-[10px] font-medium tracking-widest uppercase absolute -bottom-6 w-24 text-center ${
                idx <= currentStep ? 'text-white' : 'text-white/30'
              }`}>
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Wizard Content */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 min-h-[500px] flex flex-col relative overflow-hidden">
        
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Wizard Footer */}
        <div className="flex justify-between items-center mt-12 pt-6 border-t border-white/5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 0 || isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30 disabled:pointer-events-none text-sm font-medium"
          >
            <ChevronLeft size={16} /> Back
          </button>
          
          {currentStep < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 bg-white text-black hover:bg-white/90 rounded-lg transition-colors text-sm font-medium shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-2.5 bg-kaseda-accent text-black hover:bg-[#c2a466] rounded-lg transition-colors text-sm font-bold tracking-wide shadow-[0_0_20px_rgba(176,147,90,0.3)] disabled:opacity-50"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Product'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
