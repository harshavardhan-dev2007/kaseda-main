import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-kaseda-black flex flex-col relative overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-kaseda-dark via-kaseda-black to-kaseda-black" />
      
      {/* Header */}
      <header className="relative z-10 w-full p-6 md:p-10 flex justify-between items-center">
        <Link 
          href="/" 
          className="text-kaseda-silver hover:text-kaseda-white transition-colors flex items-center gap-2 text-sm tracking-widest uppercase"
        >
          <ArrowLeft size={16} /> Back to Store
        </Link>
        <Link
          href="/"
          className="font-[var(--font-outfit)] text-2xl font-extralight tracking-[0.3em] text-kaseda-white hover:text-kaseda-accent transition-colors duration-500"
        >
          KASEDA
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 w-full max-w-[480px] mx-auto">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 p-6 text-center text-kaseda-silver/50 text-xs font-light tracking-widest uppercase">
        © {new Date().getFullYear()} Kaseda
      </footer>
    </div>
  );
}
