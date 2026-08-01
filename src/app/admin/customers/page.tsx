import { createClient } from '@/lib/supabase/server';
import { Mail } from 'lucide-react';

import CustomersToolbar from '@/components/admin/CustomersToolbar';

export default async function CustomersPage(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const q = searchParams.q || '';

  const supabase = await createClient();
  
  let query = supabase
    .from('users')
    .select(`
      id,
      first_name,
      last_name,
      email,
      phone,
      created_at,
      orders(id, total, created_at)
    `);

  if (q) {
    query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`);
  }

  const { data: users } = await query.order('created_at', { ascending: false });

  // Compute LTV and Order Count
  const customers = users?.map(user => {
    const orderCount = user.orders?.length || 0;
    const ltv = user.orders?.reduce((sum: number, order: { total: number }) => sum + (order.total || 0), 0) || 0;
    return { ...user, orderCount, ltv };
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-outfit)] text-3xl font-medium tracking-wide text-white mb-2">
            Customers
          </h1>
          <p className="text-white/50 text-sm">View and manage your customer base and their lifetime value.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/5">
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col">
        {/* Toolbar */}
        <CustomersToolbar initialSearch={q} />

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] tracking-widest uppercase text-white/40 bg-black/40">
                <th className="p-4 pl-6 w-12">
                  <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer" />
                </th>
                <th className="p-4 font-medium">Customer Name</th>
                <th className="p-4 font-medium">Contact</th>
                <th className="p-4 font-medium text-center">Orders</th>
                <th className="p-4 font-medium text-right pr-6">Lifetime Value</th>
              </tr>
            </thead>
            <tbody>
              {customers?.map((customer) => {
                const fullName = customer.first_name || customer.last_name 
                  ? `${customer.first_name || ''} ${customer.last_name || ''}`.trim() 
                  : 'No Name Provided';

                return (
                  <tr key={customer.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                    <td className="p-4 pl-6">
                      <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-transparent text-kaseda-accent focus:ring-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-sm font-bold group-hover:bg-white/20 transition-colors shrink-0">
                          {fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-kaseda-accent transition-colors">
                            {fullName}
                          </p>
                          <p className="text-xs text-white/40 mt-0.5">Joined {new Date(customer.created_at).toLocaleDateString('en-IN')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1 text-sm text-white/70">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-white/30" />
                          {customer.email}
                        </div>
                        {customer.phone && (
                          <div className="flex items-center gap-2">
                            <span className="text-white/30 text-[10px] w-3 text-center">📞</span>
                            {customer.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-sm text-white">
                        {customer.orderCount}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <p className="text-sm font-medium text-white">₹{customer.ltv.toLocaleString('en-IN')}</p>
                    </td>
                  </tr>
                );
              })}
              {(!customers || customers.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-white/40 text-sm">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-white/50 bg-black/20">
          <p>Showing {customers?.length || 0} customers</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-colors disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
