import { createClient } from '@/lib/supabase/server';
import CouponForm from '@/components/admin/CouponForm';
import DeleteCouponButton from '@/components/admin/DeleteCouponButton';
import { Plus } from 'lucide-react';

export default async function CouponsPage() {
  const supabase = await createClient();
  const { data: coupons } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Coupons
        </h1>
        <p className="text-kaseda-silver text-sm">Manage discount codes and promotional offers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel rounded-sm border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-xs tracking-wider uppercase text-kaseda-silver/70">
                <th className="p-4 font-medium">Code</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Value</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons?.map((coupon) => (
                <tr key={coupon.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm text-kaseda-white font-medium font-mono tracking-widest">{coupon.code}</td>
                  <td className="p-4 text-sm text-kaseda-silver capitalize">{coupon.type}</td>
                  <td className="p-4 text-sm text-kaseda-white">
                    {coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded-sm border ${coupon.is_active ? 'bg-kaseda-success/10 text-kaseda-success border-kaseda-success/20' : 'bg-white/5 text-kaseda-silver border-white/10'}`}>
                      {coupon.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <DeleteCouponButton id={coupon.id} />
                  </td>
                </tr>
              ))}
              {(!coupons || coupons.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-kaseda-silver text-sm">No coupons found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-1">
          <div className="glass-panel p-6 border border-white/5 rounded-sm sticky top-24">
            <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white mb-6 flex items-center gap-2">
              <Plus size={16} /> Create Coupon
            </h3>
            <CouponForm />
          </div>
        </div>
      </div>
    </div>
  );
}
