'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createCoupon } from '@/app/actions/admin';
import SubmitButton from './SubmitButton';

export default function CouponForm() {
  const [state, formAction] = useActionState(createCoupon, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state && !state.success && state.error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-sm">
          <p className="text-xs text-red-400 font-medium">Error: {state.error.message}</p>
          <p className="text-[10px] text-red-400/70 mt-1">
            {state.error.code} | {state.error.table} ({state.error.action})
          </p>
        </div>
      )}
      {state && state.success && (
        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-sm">
          <p className="text-xs text-green-400 font-medium">{state.message}</p>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Code</label>
        <input required name="code" type="text" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors uppercase font-mono tracking-widest" placeholder="WELCOME10" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Type</label>
          <select name="discount_type" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors">
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Value</label>
          <input required name="discount_value" type="number" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="10" />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <input name="is_active" type="checkbox" defaultChecked className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
        <span className="text-sm text-kaseda-white">Active</span>
      </div>
      <SubmitButton label="Create Coupon" />
    </form>
  );
}
