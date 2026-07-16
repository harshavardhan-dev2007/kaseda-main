'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ArrowRight, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';

export default function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, subtotal } = useCartStore();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll when cart is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const cartSubtotal = subtotal();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[200] bg-kaseda-black/60 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 z-[201] w-full md:w-[480px] bg-kaseda-dark 
                       border-l border-white/5 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 md:p-8 border-b border-white/5">
              <h2 className="font-[var(--font-outfit)] text-xl font-light tracking-[0.2em] text-kaseda-white uppercase">
                Your Cart
              </h2>
              <button
                onClick={closeCart}
                className="p-2 text-kaseda-silver hover:text-kaseda-white transition-colors"
                aria-label="Close cart"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center">
                    <X size={32} className="text-kaseda-silver/50" />
                  </div>
                  <div>
                    <p className="text-kaseda-white mb-2">Your cart is empty.</p>
                    <p className="text-sm text-kaseda-silver">Explore our collections to find your fit.</p>
                  </div>
                  <button
                    onClick={closeCart}
                    className="mt-4 border-b border-kaseda-accent text-kaseda-accent text-sm tracking-widest uppercase pb-1"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  {items.map((item) => (
                    <div key={`${item.product.id}-${item.color.id}-${item.size}`} className="flex gap-6">
                      {/* Image */}
                      <div className="relative w-24 h-32 bg-white/5 rounded-md overflow-hidden flex-shrink-0">
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-white/20">
                            No Image
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-[var(--font-outfit)] text-kaseda-white truncate pr-4">
                            {item.product.name}
                          </h3>
                          <button
                            onClick={() => removeItem(item.product.id, item.color.id, item.size)}
                            className="text-kaseda-silver hover:text-kaseda-error transition-colors p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} strokeWidth={1.5} />
                          </button>
                        </div>
                        
                        <p className="text-kaseda-silver text-sm mb-4">
                          {formatPrice(item.product.price)}
                        </p>

                        <div className="text-xs text-kaseda-silver mb-4 space-y-1">
                          <p>Color: <span className="text-kaseda-white">{item.color.name}</span></p>
                          <p>Size: <span className="text-kaseda-white">{item.size}</span></p>
                        </div>

                        <div className="mt-auto flex items-center gap-4">
                          <div className="flex items-center border border-white/10 rounded">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.color.id, item.size, item.quantity - 1)}
                              className="p-2 text-kaseda-silver hover:text-kaseda-white"
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.color.id, item.size, item.quantity + 1)}
                              className="p-2 text-kaseda-silver hover:text-kaseda-white"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/5 p-6 md:p-8 bg-kaseda-black/50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-kaseda-silver">Subtotal</span>
                  <span className="text-xl font-[var(--font-outfit)] text-kaseda-white">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>
                
                <p className="text-xs text-kaseda-silver/60 mb-6 text-center">
                  Shipping & taxes calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full bg-kaseda-white text-kaseda-black py-4 flex items-center justify-center gap-2
                             hover:bg-kaseda-accent hover:text-white transition-colors duration-300 rounded-sm font-medium tracking-widest uppercase text-sm"
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
