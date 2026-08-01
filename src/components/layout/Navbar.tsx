'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toggleCart, totalItems } = useCartStore();
  const navRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 50);
  });

  const itemCount = totalItems();

  const navLinks = [
    { href: '/#collections', label: 'Collections' },
    { href: '/#categories', label: 'Categories' },
    { href: '/about', label: 'About' },
  ];

  return (
    <>
      <motion.nav
        ref={navRef}
        className={cn(
          'fixed top-0 left-0 right-0 z-[100] transition-all duration-700',
          isScrolled
            ? 'bg-kaseda-black/80 backdrop-blur-xl border-b border-white/5'
            : 'bg-transparent'
        )}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between h-20 md:h-24">
            {/* Logo */}
            <Link
              href="/"
              className="relative z-10 group"
              aria-label="KASEDA Home"
            >
              <span
                className="font-[var(--font-outfit)] text-xl md:text-2xl font-extralight tracking-[0.3em] text-kaseda-white 
                           group-hover:text-kaseda-accent transition-colors duration-500"
              >
                KASEDA
              </span>
            </Link>

            {/* Center Nav Links (Desktop) */}
            <div className="hidden md:flex items-center gap-12">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[13px] font-light tracking-[0.2em] uppercase text-kaseda-silver 
                             hover:text-kaseda-white transition-colors duration-500 relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-kaseda-accent 
                                   group-hover:w-full transition-all duration-500" />
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-6">
              {/* Cart Button */}
              <button
                onClick={toggleCart}
                className="relative p-2 text-kaseda-silver hover:text-kaseda-white 
                           transition-colors duration-300"
                aria-label={`Shopping cart with ${itemCount} items`}
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                <AnimatePresence>
                  {itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-kaseda-accent text-kaseda-black 
                                 text-[10px] font-medium rounded-full flex items-center justify-center"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-kaseda-silver hover:text-kaseda-white 
                           transition-colors duration-300"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X size={20} strokeWidth={1.5} />
                ) : (
                  <Menu size={20} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[99] bg-kaseda-black/95 backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col items-center justify-center h-full gap-10">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-2xl font-[var(--font-outfit)] font-extralight tracking-[0.2em] 
                               uppercase text-kaseda-white hover:text-kaseda-accent transition-colors duration-500"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
