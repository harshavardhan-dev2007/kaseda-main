'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
import { formatPrice, getBackgroundTint } from '@/lib/utils';
import FloatingAnimation from '@/components/animations/FloatingAnimation';
import type { Product, ProductColor, ProductImage } from '@/types';

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const defaultColor: ProductColor = product.colors?.[0] ?? { id: '', product_id: product.id, name: 'Default', hex_code: '#111111', display_order: 0 };
  const [selectedColor, setSelectedColor] = useState<ProductColor>(defaultColor);
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L' | 'XL'>('M');
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  
  const { addItem, openCart } = useCartStore();

  const handleAddToCart = () => {
    setIsAdding(true);
    
    // Simulate network request/animation
    setTimeout(() => {
      setIsAdding(false);
      setIsAdded(true);
      
      const imageForColor = product.images?.find(img => img.color_id === selectedColor.id)?.url || '';
      
      addItem(product, selectedColor, selectedSize, imageForColor);
      
      setTimeout(() => {
        setIsAdded(false);
        openCart();
      }, 1000);
      
    }, 600);
  };

  const bgTint = getBackgroundTint(selectedColor.hex_code);
  const currentImage = product.images?.find(img => img.color_id === selectedColor.id)?.url;

  return (
    <div className="relative min-h-screen pt-32 pb-24">
      {/* Dynamic Background Atmosphere */}
      <div 
        className="fixed inset-0 z-0 transition-colors duration-1000 ease-premium"
        style={{ backgroundColor: bgTint }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-kaseda-black/80 via-transparent to-kaseda-black/90 pointer-events-none" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 min-h-[75vh]">
          
          {/* Left: Floating Product Image */}
          <div className="lg:col-span-7 flex items-center justify-center relative">
            <FloatingAnimation 
              duration={7} 
              yOffset={12}
              rotation={1}
              className="relative w-full max-w-[600px] aspect-[3/4] z-10"
            >
              <div className="w-full h-full relative rounded-md overflow-hidden glass-panel-strong shadow-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedColor.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                    className="absolute inset-0"
                  >
                    {currentImage && (
                      <Image
                        src={currentImage}
                        alt={`${product.name} in ${selectedColor.name}`}
                        fill
                        className="object-cover"
                        priority
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </FloatingAnimation>
          </div>

          {/* Right: Product Details */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="font-[var(--font-outfit)] text-4xl md:text-5xl font-extralight tracking-wide text-kaseda-white uppercase mb-4 leading-tight">
                {product.name}
              </h1>
              <p className="text-2xl font-[var(--font-outfit)] text-kaseda-accent mb-8 tracking-wider">
                {formatPrice(product.price)}
              </p>
              <p className="text-kaseda-silver/80 font-light leading-relaxed mb-10 text-sm md:text-base">
                {product.description}
              </p>
            </motion.div>

            {/* Colors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-8"
            >
              <div className="flex justify-between items-center mb-4">
                <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist">
                  Color
                </span>
                <span className="text-xs text-kaseda-white font-light">{selectedColor.name}</span>
              </div>
              <div className="flex gap-4">
                {product.colors?.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color)}
                    className="group relative w-10 h-10 rounded-full flex items-center justify-center focus-visible:outline-none"
                    aria-label={`Select ${color.name}`}
                  >
                    <span 
                      className="absolute inset-0 rounded-full transition-transform duration-300 border border-white/20"
                      style={{ 
                        backgroundColor: color.hex_code,
                        transform: selectedColor.id === color.id ? 'scale(0.8)' : 'scale(1)'
                      }}
                    />
                    {selectedColor.id === color.id && (
                      <motion.span
                        layoutId="color-ring"
                        className="absolute inset-[-4px] border border-kaseda-accent rounded-full"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Sizes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-12"
            >
              <div className="flex justify-between items-center mb-4">
                <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist">
                  Size
                </span>
                <button className="text-[11px] font-medium tracking-[0.1em] uppercase text-kaseda-silver hover:text-kaseda-white underline underline-offset-4 transition-colors">
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {(['S', 'M', 'L', 'XL'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`relative py-4 border transition-all duration-300 text-sm tracking-widest ${
                      selectedSize === size
                        ? 'border-kaseda-accent text-kaseda-accent bg-kaseda-accent/5'
                        : 'border-white/10 text-kaseda-silver hover:border-white/30 hover:text-kaseda-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Add to Cart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <button
                onClick={handleAddToCart}
                disabled={isAdding || isAdded}
                className={`relative w-full overflow-hidden py-5 px-8 font-medium tracking-[0.2em] uppercase text-sm transition-all duration-500 flex items-center justify-center ${
                  isAdded
                    ? 'bg-kaseda-success text-kaseda-black border border-kaseda-success'
                    : 'bg-kaseda-white text-kaseda-black hover:bg-transparent hover:text-kaseda-white border border-transparent hover:border-white/30'
                }`}
              >
                <span className={`relative z-10 flex items-center gap-3 transition-opacity duration-300 ${isAdding ? 'opacity-0' : 'opacity-100'}`}>
                  {isAdded ? (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Added to Cart
                    </>
                  ) : (
                    'Add to Cart'
                  )}
                </span>

                {/* Loading State */}
                {isAdding && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-kaseda-black/30 border-t-kaseda-black rounded-full animate-spin" />
                  </div>
                )}
                
                {/* Hover Effect Layer */}
                {!isAdded && !isAdding && (
                  <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                )}
              </button>
            </motion.div>

          </div>
        </div>

        {/* Product Story section would go here (scroll down) */}
        <div className="mt-32 pt-32 border-t border-white/10 min-h-[50vh]">
            <h3 className="font-[var(--font-outfit)] text-2xl tracking-[0.2em] uppercase text-kaseda-white/50 text-center mb-16">
              Product Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
               <div>
                  <h4 className="text-sm font-medium tracking-[0.2em] uppercase text-kaseda-white mb-4">Fabric</h4>
                  <p className="text-kaseda-silver/70 font-light text-sm">Heavyweight 240 GSM organic cotton. Extremely dense, soft handfeel.</p>
               </div>
               <div>
                  <h4 className="text-sm font-medium tracking-[0.2em] uppercase text-kaseda-white mb-4">Fit</h4>
                  <p className="text-kaseda-silver/70 font-light text-sm">Signature oversized block. Dropped shoulders, wider body, slightly cropped.</p>
               </div>
               <div>
                  <h4 className="text-sm font-medium tracking-[0.2em] uppercase text-kaseda-white mb-4">Care</h4>
                  <p className="text-kaseda-silver/70 font-light text-sm">Machine wash cold. Do not tumble dry. Iron inside out.</p>
               </div>
            </div>
        </div>

      </div>
    </div>
  );
}
