'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createCollection } from '@/app/actions/admin';
import SubmitButton from './SubmitButton';

export default function CollectionForm() {
  const [state, formAction] = useActionState(createCollection, null);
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
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Name</label>
        <input required name="name" type="text" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="e.g. Heavyweight Basics" />
      </div>
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Slug</label>
        <input required name="slug" type="text" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="e.g. heavyweight-basics" />
      </div>
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Description</label>
        <textarea name="description" rows={3} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="Short description..."></textarea>
      </div>
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Cover Image URL</label>
        <input name="cover_image" type="url" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="https://..." />
      </div>
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Banner Image URL</label>
        <input name="banner_image" type="url" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="https://..." />
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Display Order</label>
          <input required name="display_order" type="number" defaultValue="0" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" />
        </div>
        <div className="flex items-end pb-2 gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input name="is_visible" type="checkbox" defaultChecked className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
            <span className="text-sm text-kaseda-white">Visible</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input name="is_featured" type="checkbox" className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
            <span className="text-sm text-kaseda-white">Featured</span>
          </label>
        </div>
      </div>
      <SubmitButton label="Save Collection" />
    </form>
  );
}
