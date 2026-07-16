import { createClient } from '@/lib/supabase/server';
import { createCollection, deleteCollection } from '@/app/actions/admin';
import { Trash2, Plus } from 'lucide-react';

export default async function CollectionsPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Collections
        </h1>
        <p className="text-kaseda-silver text-sm">Manage category buckets for your products.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* List */}
        <div className="lg:col-span-2 glass-panel rounded-sm border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Slug</th>
                <th className="p-4 font-medium">Order</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories?.map((cat) => (
                <tr key={cat.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm text-kaseda-white font-medium">{cat.name}</td>
                  <td className="p-4 text-sm text-kaseda-silver">{cat.slug}</td>
                  <td className="p-4 text-sm text-kaseda-silver">{cat.display_order}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${cat.is_visible ? 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20' : 'bg-white/5 text-kaseda-silver border-white/10'}`}>
                      {cat.is_visible ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <form action={async () => {
                      'use server';
                      await deleteCollection(cat.id);
                    }}>
                      <button type="submit" className="text-kaseda-error hover:text-red-400 transition-colors p-2">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {(!categories || categories.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-kaseda-silver text-sm">No collections found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Create Form */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-6 border border-white/5 rounded-sm sticky top-24">
            <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white mb-6 flex items-center gap-2">
              <Plus size={16} /> Create Collection
            </h3>
            <form action={createCollection} className="space-y-4">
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
                <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Image URL</label>
                <input name="image_url" type="url" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" placeholder="https://..." />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Display Order</label>
                  <input required name="display_order" type="number" defaultValue="0" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2.5 text-sm text-kaseda-white focus:border-kaseda-accent focus:outline-none transition-colors" />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input name="is_visible" type="checkbox" defaultChecked className="w-4 h-4 text-kaseda-accent bg-transparent border-white/20 focus:ring-kaseda-accent" />
                    <span className="text-sm text-kaseda-white">Visible</span>
                  </label>
                </div>
              </div>
              <button type="submit" className="w-full bg-kaseda-white text-kaseda-black py-3 mt-4 text-xs font-medium tracking-widest uppercase hover:bg-kaseda-accent hover:text-white transition-colors rounded-sm">
                Save Collection
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
