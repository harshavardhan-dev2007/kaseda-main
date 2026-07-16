import { createClient } from '@/lib/supabase/server';
import { updateHomepageSettings } from '@/app/actions/admin';
import { MonitorPlay } from 'lucide-react';

export default async function HomepageAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from('homepage_content').select('*');
  
  const settings: Record<string, string> = {};
  data?.forEach(item => { settings[item.key] = item.value; });

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Homepage Content
        </h1>
        <p className="text-kaseda-silver text-sm">Update the cinematic landing experience.</p>
      </div>

      <div className="glass-panel p-8 border border-white/5 rounded-sm">
        <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white mb-8 flex items-center gap-2 border-b border-white/5 pb-4">
          <MonitorPlay size={18} className="text-kaseda-accent" /> Hero Section
        </h3>
        
        <form action={updateHomepageSettings} className="space-y-6">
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
            <button type="submit" className="bg-kaseda-white text-kaseda-black px-8 py-3 text-xs font-medium tracking-widest uppercase hover:bg-kaseda-accent hover:text-white transition-colors rounded-sm">
              Publish Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
