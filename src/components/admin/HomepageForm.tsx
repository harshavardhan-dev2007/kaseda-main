'use client';

import { useActionState } from 'react';
import { updateHomepageSettings } from '@/app/actions/admin';
import SubmitButton from './SubmitButton';

export default function HomepageForm({ settings }: { settings: Record<string, string> }) {
  const [state, formAction] = useActionState(updateHomepageSettings, null);

  return (
    <form action={formAction} className="space-y-6">
      {state && !state.success && state.error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-sm mb-4">
          <p className="text-xs text-red-400 font-medium">Error: {state.error.message}</p>
          <p className="text-[10px] text-red-400/70 mt-1">
            {state.error.code} | {state.error.table} ({state.error.action})
          </p>
        </div>
      )}
      {state && state.success && (
        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-sm mb-4">
          <p className="text-xs text-green-400 font-medium">{state.message}</p>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Hero Title</label>
        <textarea 
          name="hero_title" 
          rows={2} 
          defaultValue={settings['hero_title'] || 'From Kalam \nTo Kapada'} 
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors"
        />
        <p className="text-xs text-kaseda-silver/50 mt-2">Use \n for line breaks to match the design.</p>
      </div>
      
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Hero Subtitle</label>
        <input 
          name="hero_subtitle" 
          type="text" 
          defaultValue={settings['hero_subtitle'] || 'Premium streetwear crafted with intention.'} 
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors"
        />
      </div>
      
      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Cinematic Background Video URL (MP4)</label>
        <input 
          name="hero_video_url" 
          type="url" 
          defaultValue={settings['hero_video_url'] || ''} 
          placeholder="https://your-cdn.com/video.mp4"
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors"
        />
        <p className="text-xs text-kaseda-silver/50 mt-2">Leave blank to use the fallback dark pattern.</p>
      </div>

      <div className="pt-6 border-t border-white/5">
        <SubmitButton 
          label="Publish Changes" 
          className="bg-kaseda-white text-kaseda-black px-8 py-3 text-xs font-medium tracking-widest uppercase hover:bg-kaseda-accent hover:text-white transition-colors rounded-sm disabled:opacity-50"
        />
      </div>
    </form>
  );
}
