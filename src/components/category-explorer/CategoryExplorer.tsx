'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import FloatingAnimation from '@/components/animations/FloatingAnimation';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

// Mock data for development until Supabase is fully populated
const MOCK_CATEGORIES: (Category & { mockImage: string })[] = [
  { id: '1', name: 'Regular Tees', slug: 'regular-tees', description: 'Classic fit everyday essentials.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1480&auto=format&fit=crop', display_order: 1, is_visible: true, created_at: '', updated_at: '' },
  { id: '2', name: 'Boxy Fit', slug: 'boxy-fit', description: 'Structured, wider silhouette.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1287&auto=format&fit=crop', display_order: 2, is_visible: true, created_at: '', updated_at: '' },
  { id: '3', name: 'Oversized', slug: 'oversized', description: 'Relaxed, dropped shoulders.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1315&auto=format&fit=crop', display_order: 3, is_visible: true, created_at: '', updated_at: '' },
  { id: '4', name: 'Hoodies', slug: 'hoodies', description: 'Heavyweight premium fleece.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1287&auto=format&fit=crop', display_order: 4, is_visible: true, created_at: '', updated_at: '' },
  { id: '5', name: 'Sweatshirts', slug: 'sweatshirts', description: 'Minimalist crewnecks.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1578587018452-892bace94f74?q=80&w=1287&auto=format&fit=crop', display_order: 5, is_visible: true, created_at: '', updated_at: '' },
  { id: '6', name: 'Tracks & Shorts', slug: 'tracks-shorts', description: 'Engineered for comfort.', image_url: '', mockImage: 'https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?q=80&w=1269&auto=format&fit=crop', display_order: 6, is_visible: true, created_at: '', updated_at: '' },
];

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function CategoryExplorer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useGSAP(() => {
    if (!scrollTrackRef.current || !containerRef.current) return;

    const sections = gsap.utils.toArray('.category-item');
    const totalWidth = scrollTrackRef.current.scrollWidth - window.innerWidth;

    // Horizontal scroll timeline
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: () => `+=${totalWidth}`,
        pin: true,
        scrub: 1,
        onUpdate: (self) => {
          // Calculate which item is closest to the center
          const progress = self.progress;
          const index = Math.min(
            Math.max(0, Math.round(progress * (sections.length - 1))),
            sections.length - 1
          );
          if (index !== activeIndex) {
             setActiveIndex(index);
          }
        }
      }
    });

    tl.to(scrollTrackRef.current, {
      x: () => -totalWidth,
      ease: 'none'
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, { scope: containerRef });

  const handleCategoryClick = (category: typeof MOCK_CATEGORIES[0], index: number) => {
    // Only allow clicking the active (centered) category
    if (index !== activeIndex) return;

    setIsTransitioning(true);
    setSelectedCategory(category.slug);

    // After animation, navigate
    setTimeout(() => {
      router.push(`/collections/${category.slug}`);
    }, 1200);
  };

  return (
    <div ref={containerRef} className="h-screen w-full overflow-hidden bg-kaseda-black relative" id="collections">
      
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-kaseda-dark opacity-50" />
      
      {/* Scroll Track */}
      <div 
        ref={scrollTrackRef} 
        className="flex h-full items-center pl-[50vw] pr-[50vw] w-fit relative z-10"
      >
        {MOCK_CATEGORIES.map((category, index) => {
          const isActive = index === activeIndex;
          const isSelected = selectedCategory === category.slug;
          
          // Calculate distance from center (0 = center, 1 = next/prev, etc.)
          const distance = Math.abs(index - activeIndex);
          
          return (
            <div 
              key={category.id}
              className={cn(
                "category-item relative shrink-0 flex flex-col items-center justify-center w-[300px] md:w-[450px] mx-[2vw] transition-all duration-700 ease-premium",
                isSelected ? "z-[100]" : "z-10"
              )}
              style={{
                opacity: isSelected ? 1 : Math.max(0.2, 1 - distance * 0.4),
                transform: `
                  scale(${isSelected ? 3 : Math.max(0.6, 1 - distance * 0.2)}) 
                  rotateY(${isSelected ? 0 : (index < activeIndex ? 25 : -25)}deg)
                  translateZ(${isSelected ? 200 : -distance * 100}px)
                `,
                filter: isSelected ? 'blur(0px)' : `blur(${distance * 4}px)`,
                cursor: isActive ? 'pointer' : 'default'
              }}
              onClick={() => handleCategoryClick(category, index)}
            >
              <FloatingAnimation 
                duration={isActive ? 6 : 0} 
                yOffset={isActive ? 15 : 0}
                rotation={isActive ? 2 : 0}
                className="relative w-full aspect-[3/4] rounded-sm overflow-hidden glass-panel-strong shadow-2xl"
              >
                {/* Image Placeholder */}
                <Image
                  src={category.mockImage}
                  alt={category.name}
                  fill
                  className="object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all duration-700"
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-kaseda-black via-transparent to-transparent opacity-80" />
              </FloatingAnimation>

              {/* Text */}
              <motion.div 
                className="absolute bottom-[-60px] text-center w-full"
                animate={{ 
                  opacity: isActive && !isSelected ? 1 : 0,
                  y: isActive && !isSelected ? 0 : 20
                }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="font-[var(--font-outfit)] text-3xl md:text-5xl font-extralight tracking-widest text-kaseda-white uppercase mb-2">
                  {category.name}
                </h2>
                <p className="text-kaseda-silver/80 text-sm tracking-wider font-light">
                  {category.description}
                </p>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Cinematic Transition Overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[90] bg-kaseda-black pointer-events-none"
            transition={{ duration: 0.8, delay: 0.4, ease: "easeInOut" }}
          />
        )}
      </AnimatePresence>
      
      {/* Perspective wrapper for Cover Flow effect */}
      <style jsx global>{`
        #collections {
          perspective: 1000px;
        }
        .category-item {
          transform-style: preserve-3d;
        }
      `}</style>
    </div>
  );
}
