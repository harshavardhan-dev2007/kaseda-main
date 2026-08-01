import { createAdminClient } from '@/lib/supabase/admin';
import CollectionForm from '@/components/admin/CollectionForm';
import DeleteCollectionButton from '@/components/admin/DeleteCollectionButton';
import { Plus } from 'lucide-react';

export default async function CollectionsPage() {
  const supabase = createAdminClient();
  const { data: collections } = await supabase
    .from('collections')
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
              {collections?.map((col) => (
                <tr key={col.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm text-kaseda-white font-medium">{col.name}</td>
                  <td className="p-4 text-sm text-kaseda-silver">{col.slug}</td>
                  <td className="p-4 text-sm text-kaseda-silver">{col.display_order}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${col.is_visible ? 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20' : 'bg-white/5 text-kaseda-silver border-white/10'}`}>
                      {col.is_visible ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <DeleteCollectionButton id={col.id} />
                  </td>
                </tr>
              ))}
              {(!collections || collections.length === 0) && (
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
            <CollectionForm />
          </div>
        </div>
      </div>
    </div>
  );
}
