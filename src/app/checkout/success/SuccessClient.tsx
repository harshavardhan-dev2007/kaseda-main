'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import Image from 'next/image';

interface SuccessClientProps {
  orderId: string;
  order: {
    order_number: string;
    status: string;
    subtotal: number;
    shipping_cost: number;
    total: number;
    order_items: Array<{
      id: string;
      color: string;
      size: string;
      quantity: number;
      price: number;
      product: {
        name: string;
        images: Array<{ type: string; url: string }>;
      };
    }>;
  } | null;
}

export default function SuccessClient({ orderId, order }: SuccessClientProps) {
  const clearCart = useCartStore((state) => state.clearCart);
  useEffect(() => {
    // Clear cart immediately upon landing on the success page
    clearCart();
  }, [clearCart]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-12"
    >
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-kaseda-accent/10 rounded-full flex items-center justify-center mx-auto border border-kaseda-accent/20">
          <Check size={32} className="text-kaseda-accent" />
        </div>
        <h1 className="font-[var(--font-outfit)] text-4xl md:text-5xl font-light tracking-wider uppercase">
          Order Confirmed
        </h1>
        <p className="text-kaseda-silver max-w-lg mx-auto">
          Thank you for your purchase. We&apos;ve received your order and will notify you when it ships.
        </p>
      </div>

      <div className="glass-panel p-8 md:p-12 border border-white/10">
        {order && (
          <div className="mt-8 space-y-6">
            <div className="flex justify-between items-end border-b border-white/10 pb-6 mb-6">
              <div>
                <p className="text-kaseda-silver text-sm mb-1">Order number</p>
                <p className="text-kaseda-white font-mono">{order?.order_number || orderId}</p>
              </div>
              <div className="text-right">
                <p className="text-kaseda-silver text-sm mb-1">Status</p>
                <p className="text-green-400 capitalize">{order?.status || 'Processing'}</p>
              </div>
            </div>

            <h2 className="text-sm uppercase tracking-widest text-kaseda-silver">Order Details</h2>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {order?.order_items?.map((item) => {
                // Find main image from nested product relation
                const imageUrl = item.product?.images?.find((img) => img.type === 'main')?.url 
                  || item.product?.images?.[0]?.url 
                  || '/images/placeholder.jpg';

                return (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative w-16 h-20 bg-white/5 flex-shrink-0 border border-white/10">
                      <Image src={imageUrl} alt={item.product?.name || 'Product'} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-kaseda-white text-sm truncate">{item.product?.name || 'KASEDA Item'}</p>
                      <p className="text-kaseda-silver text-xs mt-1">{item.color} / {item.size} × {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-kaseda-white text-sm">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="flex justify-between text-sm text-kaseda-silver">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-kaseda-silver">
                <span>Shipping</span>
                <span>{order.shipping_cost === 0 ? 'Free' : formatPrice(order.shipping_cost)}</span>
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-white/10">
                <span className="uppercase tracking-widest text-sm text-kaseda-white">Total Paid</span>
                <span className="font-[var(--font-outfit)] text-2xl text-kaseda-accent">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <Link 
          href="/"
          className="inline-flex items-center gap-3 text-sm uppercase tracking-widest font-medium text-kaseda-white hover:text-kaseda-accent transition-colors group"
        >
          Return to Shop
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}
