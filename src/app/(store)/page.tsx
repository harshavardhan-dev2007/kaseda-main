import CategoryExplorer from '@/components/category-explorer/CategoryExplorer';
import { ArrowDown } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="bg-kaseda-black">
      {/* Landing Hero (Placeholder for Cinematic Video) */}
      <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Placeholder Background (will be replaced by video) */}
        <div className="absolute inset-0 bg-kaseda-dark">
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center flex flex-col items-center">
          <h1 className="text-kaseda-white mb-6 uppercase">
            From Kalam <br className="md:hidden" />
            <span className="text-transparent border-text block md:inline md:ml-4">To Kapada</span>
          </h1>
          <p className="text-kaseda-silver/80 text-sm md:text-base tracking-[0.2em] uppercase font-light max-w-lg mb-12">
            Premium streetwear crafted with intention.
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
      <CategoryExplorer />

      <style jsx global>{`
        .border-text {
          -webkit-text-stroke: 1px rgba(255, 255, 255, 0.4);
          color: transparent;
        }
      `}</style>
    </div>
  );
}
