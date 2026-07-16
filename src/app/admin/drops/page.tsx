import { createClient } from '@/lib/supabase/server';
import { createDrop, deleteDrop } from '@/app/actions/admin';
import { Trash2, Plus } from 'lucide-react';

export default async function DropsPage() {
  const supabase = await createClient();
  const { data: drops } = await supabase
    .from('drops')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Drops
        </h1>
        <p className="text-kaseda-silver text-sm">Manage limited releases and specific drop events.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel rounded-sm border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Slug</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drops?.map((drop) => (
                <tr key={drop.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm text-kaseda-white font-medium">{drop.name}</td>
                  <td className="p-4 text-sm text-kaseda-silver">{drop.slug}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${drop.is_active ? 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20' : 'bg-white/5 text-kaseda-silver border-white/10'}`}>
                      {drop.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <form action={async () => {
                      'use server';
                      await deleteDrop(drop.id);
                    }}>
                      <button type="submit" className="text-kaseda-error hover:text-red-400 transition-colors p-2">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {(!drops || drops.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-kaseda-silver text-sm">No drops found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-1">
          <div className="glass-panel p-6 border border-white/5 rounded-sm sticky top-24">
            <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white mb-6 flex items-center gap-2">
              <Plus size={16} /> Create Drop
            </h3>
            <form action={createDrop} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Name</label>
                <input required name="name" type="text" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="e.g. Drop 001 - Origin" />
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Slug</label>
                <input required name="slug" type="text" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="e.g. drop-001" />
              </div>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Description</label>
                <textarea name="description" rows={3} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="About this drop..."></textarea>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input name="is_active" type="checkbox" defaultChecked className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
                <span className="text-sm text-kaseda-white">Active (Visible in filters)</span>
              </div>
              <button type="submit" className="w-full bg-kaseda-white text-kaseda-black py-3 mt-4 text-xs font-medium tracking-widest uppercase hover:bg-kaseda-accent hover:text-white transition-colors rounded-sm">
                Create Drop
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
