'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { load } from '@cashfreepayments/cashfree-js';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid phone number required'),
  email: z.string().email('Valid email required'),
  addressLine1: z.string().min(5, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(6, 'Valid pincode required'),
  deliveryMethod: z.enum(['standard', 'express']),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const STEPS = ['Shipping', 'Delivery', 'Payment'];

export default function CheckoutForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const { items, subtotal } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    
    // Handle Cashfree redirects (error only, success redirects to /checkout/success)
    const params = new URLSearchParams(window.location.search);
    const errorMsg = params.get('error');
    
    if (errorMsg === 'payment_failed') {
      setTimeout(() => setPaymentError('Your payment failed or was cancelled. Please try again.'), 0);
    } else if (errorMsg) {
      setTimeout(() => setPaymentError(`An error occurred: ${errorMsg}`), 0);
    }

    return () => clearTimeout(timer);
  }, []);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryMethod: 'standard',
    },
  });

  const formData = useWatch({ control });
  const deliveryMethod = formData.deliveryMethod || 'standard';
  const cartSubtotal = subtotal();
  const shippingCost = deliveryMethod === 'express' ? 500 : 0; // ₹500 for express, free for standard
  const total = cartSubtotal + shippingCost;

  const nextStep = async () => {
    let fieldsToValidate: (keyof CheckoutFormData)[] = [];
    
    if (currentStep === 0) {
      fieldsToValidate = ['fullName', 'email', 'phone', 'addressLine1', 'city', 'state', 'pincode'];
    }
    
    const isStepValid = await trigger(fieldsToValidate);
    
    if (isStepValid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const processPayment = async (data: CheckoutFormData) => {
    if (items.length === 0) return;
    
    setPaymentError(null);
    setIsProcessing(true);

    try {
      const res = await fetch('/api/cashfree/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          items,
          totals: {
            subtotal: cartSubtotal,
            shipping: shippingCost,
            total
          },
          customerDetails: {
            fullName: data.fullName,
            phone: data.phone,
            email: data.email
          },
          shippingAddress: {
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            city: data.city,
            state: data.state,
            pincode: data.pincode
          }
        }),
      });
      
      const { payment_session_id } = await res.json();

      if (!payment_session_id) {
        throw new Error('Failed to create payment session');
      }

      // 2. Load Cashfree SDK
      const cashfree = await load({
        mode: process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT === 'PRODUCTION' ? 'production' : 'sandbox',
      });

      // 3. Initiate Checkout
      const checkoutOptions = {
        paymentSessionId: payment_session_id,
        redirectTarget: "_self", // Redirects in the same window
      };
      
      cashfree.checkout(checkoutOptions);

    } catch {
      setPaymentError('An error occurred while connecting to the payment gateway. Please try again.');
      setIsProcessing(false);
    }
  };

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-kaseda-silver mb-6">Your cart is empty.</p>
        <Link href="/" className="text-kaseda-accent uppercase tracking-widest border-b border-kaseda-accent pb-1">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
        
        {/* Left: Checkout Flow */}
        <div className="lg:col-span-7">
          
          {/* Step Indicator */}
          <div className="flex items-center gap-4 mb-12 overflow-x-auto pb-4">
            {STEPS.map((step, index) => (
              <div key={step} className="flex items-center gap-4 shrink-0">
                <div className={`flex items-center gap-2 text-sm tracking-widest uppercase transition-colors ${
                  index === currentStep 
                    ? 'text-kaseda-white font-medium' 
                    : index < currentStep 
                      ? 'text-kaseda-accent' 
                      : 'text-kaseda-silver/50'
                }`}>
                  {index < currentStep ? (
                    <Check size={16} />
                  ) : (
                    <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] opacity-60">
                      {index + 1}
                    </span>
                  )}
                  {step}
                </div>
                {index < STEPS.length - 1 && (
                  <ChevronRight size={14} className="text-white/20" />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(processPayment)} className="space-y-8">
            
            {/* Step 1: Shipping Address */}
            <AnimatePresence mode="wait">
              {currentStep === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <input
                        {...register('fullName')}
                        placeholder="Full Name"
                        className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                      />
                      {errors.fullName && <p className="text-kaseda-error text-xs mt-2">{errors.fullName.message}</p>}
                    </div>
                    <div>
                      <input
                        {...register('email')}
                        type="email"
                        placeholder="Email Address"
                        className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                      />
                      {errors.email && <p className="text-kaseda-error text-xs mt-2">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div>
                    <input
                      {...register('addressLine1')}
                      placeholder="Address Line 1"
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                    />
                    {errors.addressLine1 && <p className="text-kaseda-error text-xs mt-2">{errors.addressLine1.message}</p>}
                  </div>

                  <div>
                    <input
                      {...register('addressLine2')}
                      placeholder="Apartment, suite, etc. (optional)"
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1">
                      <input
                        {...register('city')}
                        placeholder="City"
                        className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                      />
                      {errors.city && <p className="text-kaseda-error text-xs mt-2">{errors.city.message}</p>}
                    </div>
                    <div className="md:col-span-1">
                      <input
                        {...register('state')}
                        placeholder="State"
                        className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                      />
                      {errors.state && <p className="text-kaseda-error text-xs mt-2">{errors.state.message}</p>}
                    </div>
                    <div className="md:col-span-1">
                      <input
                        {...register('pincode')}
                        placeholder="Pincode"
                        className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                      />
                      {errors.pincode && <p className="text-kaseda-error text-xs mt-2">{errors.pincode.message}</p>}
                    </div>
                  </div>

                  <div>
                    <input
                      {...register('phone')}
                      placeholder="Phone Number (for delivery updates)"
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-kaseda-white placeholder:text-kaseda-silver focus:outline-none focus:border-kaseda-accent transition-colors"
                    />
                    {errors.phone && <p className="text-kaseda-error text-xs mt-2">{errors.phone.message}</p>}
                  </div>

                  <div className="pt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={nextStep}
                      className="bg-kaseda-white text-kaseda-black px-8 py-4 font-medium tracking-widest uppercase text-sm hover:bg-kaseda-accent hover:text-white transition-colors"
                    >
                      Continue to Delivery
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Delivery Method */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <label className={`block relative p-6 border rounded-sm cursor-pointer transition-colors ${deliveryMethod === 'standard' ? 'border-kaseda-accent bg-kaseda-accent/5' : 'border-white/10 hover:border-white/30'}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            {...register('deliveryMethod')}
                            value="standard"
                            className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent focus:ring-offset-kaseda-black"
                          />
                          <div>
                            <p className="text-kaseda-white font-medium tracking-wide">Standard Delivery</p>
                            <p className="text-kaseda-silver text-sm mt-1">4-7 business days</p>
                          </div>
                        </div>
                        <span className="text-kaseda-white tracking-widest uppercase text-sm">Free</span>
                      </div>
                    </label>

                    <label className={`block relative p-6 border rounded-sm cursor-pointer transition-colors ${deliveryMethod === 'express' ? 'border-kaseda-accent bg-kaseda-accent/5' : 'border-white/10 hover:border-white/30'}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            {...register('deliveryMethod')}
                            value="express"
                            className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent focus:ring-offset-kaseda-black"
                          />
                          <div>
                            <p className="text-kaseda-white font-medium tracking-wide">Express Delivery</p>
                            <p className="text-kaseda-silver text-sm mt-1">1-2 business days</p>
                          </div>
                        </div>
                        <span className="text-kaseda-white tracking-widest uppercase text-sm">{formatPrice(500)}</span>
                      </div>
                    </label>
                  </div>

                  <div className="pt-8 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="text-kaseda-silver hover:text-kaseda-white tracking-widest uppercase text-sm transition-colors"
                    >
                      Back to Shipping
                    </button>
                    <button
                      type="button"
                      onClick={nextStep}
                      className="bg-kaseda-white text-kaseda-black px-8 py-4 font-medium tracking-widest uppercase text-sm hover:bg-kaseda-accent hover:text-white transition-colors"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Payment Confirmation */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="glass-panel p-6 border border-white/10 space-y-4">
                    <div className="flex justify-between border-b border-white/10 pb-4">
                      <span className="text-kaseda-silver text-sm">Contact</span>
                      <span className="text-kaseda-white text-sm">{formData.email}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-4">
                      <span className="text-kaseda-silver text-sm">Ship to</span>
                      <span className="text-kaseda-white text-sm text-right max-w-[250px]">
                        {formData.addressLine1}, {formData.city}, {formData.state} {formData.pincode}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-kaseda-silver text-sm">Method</span>
                      <span className="text-kaseda-white text-sm">
                        {deliveryMethod === 'express' ? 'Express Delivery' : 'Standard Delivery'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/5 p-6 border border-white/10 flex items-center justify-center gap-4 rounded-sm">
                    {/* Simulated secure payment icon */}
                    <div className="w-8 h-8 rounded-full border border-kaseda-success text-kaseda-success flex items-center justify-center">
                      <Check size={16} />
                    </div>
                    <div>
                      <p className="text-kaseda-white text-sm tracking-wide">Secure Payment by Cashfree</p>
                      <p className="text-kaseda-silver text-xs mt-1">UPI, Cards, NetBanking supported</p>
                    </div>
                  </div>

                  {paymentError && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-kaseda-error/10 border border-kaseda-error/20 p-4 rounded-sm flex items-start gap-3"
                    >
                      <span className="text-kaseda-error mt-0.5">⚠️</span>
                      <p className="text-kaseda-error text-sm">{paymentError}</p>
                    </motion.div>
                  )}

                  <div className="pt-8 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="text-kaseda-silver hover:text-kaseda-white tracking-widest uppercase text-sm transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="bg-kaseda-accent text-white px-8 py-4 font-medium tracking-widest uppercase text-sm hover:bg-kaseda-accent-dark transition-colors flex items-center gap-3 disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </>
                      ) : (
                        `Pay ${formatPrice(total)}`
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </form>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-32 glass-panel p-8 border border-white/10">
            <h2 className="font-[var(--font-outfit)] text-xl font-light tracking-[0.1em] uppercase text-kaseda-white mb-8 border-b border-white/10 pb-4">
              Order Summary
            </h2>
            
            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={`${item.product.id}-${item.color.id}-${item.size}`} className="flex gap-4">
                  <div className="relative w-16 h-20 bg-white/5 flex-shrink-0 border border-white/10">
                     {item.image_url && (
                        <Image src={item.image_url} alt={item.product.name} fill className="object-cover" />
                     )}
                     <span className="absolute -top-2 -right-2 w-5 h-5 bg-kaseda-white text-kaseda-black text-[10px] rounded-full flex items-center justify-center font-medium">
                        {item.quantity}
                     </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-kaseda-white text-sm truncate pr-2">{item.product.name}</p>
                    <p className="text-kaseda-silver text-xs mt-1">{item.color.name} / {item.size}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-kaseda-white text-sm">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 border-t border-white/10 pt-6">
              <div className="flex justify-between text-sm text-kaseda-silver">
                <span>Subtotal</span>
                <span className="text-kaseda-white">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-kaseda-silver">
                <span>Shipping</span>
                <span className="text-kaseda-white">{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-white/10">
                <span className="text-kaseda-white uppercase tracking-widest text-sm">Total</span>
                <span className="font-[var(--font-outfit)] text-2xl text-kaseda-accent">{formatPrice(total)}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}
