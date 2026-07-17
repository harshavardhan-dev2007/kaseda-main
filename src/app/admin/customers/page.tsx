export default function CustomersPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Customers
        </h1>
        <p className="text-kaseda-silver text-sm">View and manage your customer base.</p>
      </div>

      <div className="glass-panel p-12 border border-white/5 rounded-sm text-center">
        <p className="text-kaseda-silver text-sm mb-2">Customer management is linked to Supabase Auth.</p>
        <p className="text-kaseda-silver/60 text-xs">Customers are created automatically when they register on the storefront.</p>
      </div>
    </div>
  );
}
