'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

const footerLinks = {
  shop: [
    { label: 'Regular Tees', href: '/collections/regular-tees' },
    { label: 'Boxy Fit', href: '/collections/boxy-fit' },
    { label: 'Oversized', href: '/collections/oversized' },
    { label: 'Hoodies', href: '/collections/hoodies' },
    { label: 'Sweatshirts', href: '/collections/sweatshirts' },
    { label: 'Tracks & Shorts', href: '/collections/tracks-shorts' },
  ],
  company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Shipping', href: '/shipping' },
    { label: 'Returns', href: '/returns' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ],
};

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5">
      {/* Main Footer */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h3
                className="font-[var(--font-outfit)] text-2xl font-extralight tracking-[0.3em] 
                           text-kaseda-white mb-4"
              >
                KASEDA
              </h3>
              <p className="text-sm text-kaseda-silver/70 font-light leading-relaxed max-w-xs">
                From Kalam to Kapada. Premium streetwear crafted with intention,
                designed for those who wear their story.
              </p>
              {/* Social */}
              <div className="flex items-center gap-4 mt-8">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-kaseda-ash hover:text-kaseda-white transition-colors duration-300 flex items-center justify-center"
                  aria-label="Instagram"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-kaseda-ash hover:text-kaseda-white transition-colors duration-300 flex items-center justify-center"
                  aria-label="Twitter"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                  </svg>
                </a>
              </div>
            </motion.div>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h4
                className="font-[var(--font-outfit)] text-[11px] font-medium tracking-[0.25em] 
                           uppercase text-kaseda-mist mb-6"
              >
                Shop
              </h4>
              <ul className="space-y-3">
                {footerLinks.shop.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-kaseda-ash hover:text-kaseda-white 
                                 transition-colors duration-300 font-light"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Company Links */}
          <div className="md:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h4
                className="font-[var(--font-outfit)] text-[11px] font-medium tracking-[0.25em] 
                           uppercase text-kaseda-mist mb-6"
              >
                Company
              </h4>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-kaseda-ash hover:text-kaseda-white 
                                 transition-colors duration-300 font-light"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Legal Links */}
          <div className="md:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h4
                className="font-[var(--font-outfit)] text-[11px] font-medium tracking-[0.25em] 
                           uppercase text-kaseda-mist mb-6"
              >
                Legal
              </h4>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-kaseda-ash hover:text-kaseda-white 
                                 transition-colors duration-300 font-light"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-kaseda-steel font-light tracking-wider">
              © {new Date().getFullYear()} KASEDA. All rights reserved.
            </p>
            <p className="text-xs text-kaseda-steel/50 font-light tracking-wider">
              FROM KALAM TO KAPADA
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
