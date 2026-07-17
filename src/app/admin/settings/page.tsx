export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Settings
        </h1>
        <p className="text-kaseda-silver text-sm">Global store configuration.</p>
      </div>

      <div className="glass-panel p-8 border border-white/5 rounded-sm space-y-6">
        <div className="border-b border-white/5 pb-4">
          <h3 className="font-medium tracking-wide uppercase text-sm text-kaseda-white">Store Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Store Name</label>
            <input readOnly defaultValue="KASEDA" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white/60 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">Currency</label>
            <input readOnly defaultValue="INR (₹)" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-sm text-kaseda-white/60 cursor-not-allowed" />
          </div>
        </div>
        <p className="text-xs text-kaseda-silver/50">Store settings are configured via environment variables and Supabase project settings.</p>
      </div>
    </div>
  );
}
