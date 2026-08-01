import { createClient } from '@/lib/supabase/server';
import DropForm from '@/components/admin/DropForm';
import DeleteDropButton from '@/components/admin/DeleteDropButton';
import { Plus } from 'lucide-react';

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
                    <DeleteDropButton id={drop.id} />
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
            <DropForm />
          </div>
        </div>
      </div>
    </div>
  );
}
