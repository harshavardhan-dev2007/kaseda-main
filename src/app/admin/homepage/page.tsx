import { createClient } from '@/lib/supabase/server';
import HomepageForm from '@/components/admin/HomepageForm';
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
        
        <HomepageForm settings={settings} />
      </div>
    </div>
  );
}
