'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import FloatingAnimation from '@/components/animations/FloatingAnimation';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CategoryExplorerProps {
  initialCategories: Category[];
}

export default function CategoryExplorer({ initialCategories }: CategoryExplorerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useGSAP(() => {
    if (!scrollTrackRef.current || !containerRef.current || initialCategories.length === 0) return;

    const sections = gsap.utils.toArray('.category-item');
    
    // If only one section, no need to scroll
    if (sections.length <= 1) return;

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
  }, { scope: containerRef, dependencies: [initialCategories.length] });

  const handleCategoryClick = (category: Category, index: number) => {
    // Only allow clicking the active (centered) category
    if (index !== activeIndex) return;

    setIsTransitioning(true);
    setSelectedCategory(category.slug);

    // After animation, navigate
    setTimeout(() => {
      router.push(`/collections/${category.slug}`);
    }, 1200);
  };

  if (initialCategories.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-kaseda-black">
        <p className="text-kaseda-silver tracking-widest uppercase font-light">Loading Collections...</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-screen w-full overflow-hidden bg-kaseda-black relative" id="collections">
      
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-kaseda-dark opacity-50" />
      
      {/* Scroll Track */}
      <div 
        ref={scrollTrackRef} 
        className="flex h-full items-center pl-[50vw] pr-[50vw] w-fit relative z-10"
      >
        {initialCategories.map((category, index) => {
          const isActive = index === activeIndex;
          const isSelected = selectedCategory === category.slug;
          
          // Calculate distance from center (0 = center, 1 = next/prev, etc.)
          const distance = Math.abs(index - activeIndex);
          
          const imageUrl = category.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1480&auto=format&fit=crop';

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
                  src={imageUrl}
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
