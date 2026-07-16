'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { formatPrice } from '@/lib/utils';
import FloatingAnimation from '@/components/animations/FloatingAnimation';
import type { Product } from '@/types';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CollectionGalleryProps {
  products: Product[];
}

export default function CollectionGallery({ products }: CollectionGalleryProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(() => {
    if (!galleryRef.current) return;

    const slides = gsap.utils.toArray('.product-slide');
    
    // Create ScrollTrigger for each slide to track active state
    slides.forEach((slide: any, i) => {
      ScrollTrigger.create({
        trigger: slide,
        start: 'top center',
        end: 'bottom center',
        onToggle: (self) => {
          if (self.isActive) setActiveIndex(i);
        }
      });
    });

    // We rely on CSS scroll-snap for the snapping behavior 
    // rather than GSAP pinning to maintain the "art gallery" smooth scrolling feel

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, { scope: galleryRef });

  return (
    <div 
      ref={galleryRef} 
      className="relative w-full h-screen overflow-y-auto overflow-x-hidden snap-y snap-mandatory bg-kaseda-black"
    >
      {/* Background Environment Base */}
      <div className="fixed inset-0 z-0 pointer-events-none transition-colors duration-1000 ease-in-out bg-kaseda-dark" />

      {/* Main Content Area */}
      <div className="relative z-10">
        {products.map((product, index) => {
          const isActive = index === activeIndex;
          const isPrev = index === activeIndex - 1;
          const isNext = index === activeIndex + 1;
          
          // Image URL handling (safe access)
          const imageUrl = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1480&auto=format&fit=crop';

          return (
            <div 
              key={product.id}
              className="product-slide w-full h-screen snap-center flex items-center justify-center relative px-4 py-24 md:py-0"
            >
              <div className="w-full max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-center h-full max-h-[800px]">
                
                {/* Image Section (Center focus) */}
                <div className="md:col-span-7 h-[50vh] md:h-[80vh] flex items-center justify-center relative">
                  <FloatingAnimation 
                    duration={isActive ? 6 : 0} 
                    yOffset={isActive ? 20 : 0}
                    rotation={isActive ? 3 : 0}
                    className="relative w-[80%] max-w-[500px] aspect-[3/4] z-10 transition-all duration-1000 ease-out"
                    style={{
                      filter: isActive ? 'blur(0px)' : 'blur(12px)',
                      opacity: isActive ? 1 : 0.3,
                      transform: isActive ? 'scale(1)' : 'scale(0.85)',
                    }}
                  >
                    <div className="w-full h-full relative rounded-md overflow-hidden shadow-2xl glass-panel">
                      <Image
                        src={imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-[2s] hover:scale-105"
                        priority={index === 0}
                      />
                    </div>
                  </FloatingAnimation>
                </div>

                {/* Details Section */}
                <div className="md:col-span-5 flex flex-col justify-center transition-all duration-700 h-[30vh] md:h-auto"
                     style={{
                       opacity: isActive ? 1 : 0,
                       transform: isActive ? 'translateY(0)' : 'translateY(40px)',
                       pointerEvents: isActive ? 'auto' : 'none'
                     }}>
                  
                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                  >
                    <h2 className="font-[var(--font-outfit)] text-3xl md:text-5xl font-extralight tracking-wide text-kaseda-white uppercase mb-4 leading-tight">
                      {product.name}
                    </h2>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  >
                    <p className="text-xl font-[var(--font-outfit)] text-kaseda-accent mb-6 tracking-wider">
                      {formatPrice(product.price)}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                  >
                    <p className="text-kaseda-silver/80 font-light leading-relaxed mb-10 max-w-md">
                      {product.description}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      className="inline-block px-10 py-4 border border-white/20 text-kaseda-white uppercase tracking-[0.2em] text-sm
                               hover:bg-kaseda-white hover:text-kaseda-black transition-all duration-500 ease-out glass-panel"
                    >
                      View Product
                    </Link>
                  </motion.div>
                </div>
                
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
