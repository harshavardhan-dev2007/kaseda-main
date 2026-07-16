import CategoryExplorer from '@/components/category-explorer/CategoryExplorer';
import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { getCategories, getHomepageSettings } from '@/lib/supabase/queries';

export default async function Home() {
  const categories = await getCategories();
  const settings = await getHomepageSettings();

  const heroTitle = settings?.hero_title || 'From Kalam \nTo Kapada';
  const heroSubtitle = settings?.hero_subtitle || 'Premium streetwear crafted with intention.';
  const heroVideo = settings?.hero_video_url;

  return (
    <div className="bg-kaseda-black">
      {/* Landing Hero (Placeholder for Cinematic Video) */}
      <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
        {heroVideo ? (
          <video 
            autoPlay 
            muted 
            loop 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover z-0"
          >
            <source src={heroVideo} type="video/mp4" />
          </video>
        ) : (
          <div className="absolute inset-0 bg-kaseda-dark">
            {/* Subtle grid pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90 z-0 pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 text-center flex flex-col items-center px-4">
          <h1 className="text-kaseda-white mb-6 uppercase whitespace-pre-line leading-tight">
            {heroTitle.split('\n').map((line: string, i: number, arr: string[]) => (
              <span key={i} className={i === arr.length - 1 ? 'text-transparent border-text block md:inline md:ml-4' : ''}>
                {line}
                {i < arr.length - 1 && <br className="md:hidden" />}
              </span>
            ))}
          </h1>
          <p className="text-kaseda-silver/80 text-sm md:text-base tracking-[0.2em] uppercase font-light max-w-lg mb-12">
            {heroSubtitle}
          </p>

          <Link
            href="#collections"
            className="group relative px-8 py-4 overflow-hidden border border-white/20 glass-panel hover:bg-white/5 transition-all duration-500"
          >
            <div className="absolute inset-0 w-0 bg-white/10 transition-all duration-[250ms] ease-out group-hover:w-full" />
            <span className="relative font-[var(--font-outfit)] tracking-[0.3em] uppercase text-sm font-medium text-kaseda-white flex items-center gap-3">
              Enter Gallery
              <ArrowDown size={14} className="group-hover:translate-y-1 transition-transform" />
            </span>
          </Link>
        </div>
      </section>

      {/* Category Explorer */}
      <CategoryExplorer initialCategories={categories} />

      <style jsx global>{`
        .border-text {
          -webkit-text-stroke: 1px rgba(255, 255, 255, 0.4);
          color: transparent;
        }
      `}</style>
    </div>
  );
}
