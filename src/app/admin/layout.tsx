'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  Tag, 
  Archive, 
  ShoppingCart, 
  Users, 
  Ticket, 
  MonitorPlay, 
  BarChart3, 
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/collections', label: 'Collections', icon: Layers },
  { href: '/admin/drops', label: 'Drops', icon: Tag },
  { href: '/admin/inventory', label: 'Inventory', icon: Archive },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/homepage', label: 'Homepage', icon: MonitorPlay },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-kaseda-dark border-r border-white/5">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <Link href="/admin" className="font-[var(--font-outfit)] text-xl tracking-[0.2em] text-kaseda-white uppercase">
          KASEDA <span className="text-kaseda-accent text-xs">ADMIN</span>
        </Link>
        <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-kaseda-silver">
           <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {ADMIN_LINKS.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-sm transition-colors text-sm font-medium tracking-wide ${
                isActive 
                  ? 'bg-kaseda-accent/10 text-kaseda-accent' 
                  : 'text-kaseda-silver hover:text-kaseda-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-sm text-kaseda-silver hover:text-kaseda-error hover:bg-kaseda-error/10 transition-colors text-sm font-medium tracking-wide"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-kaseda-black flex overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 h-screen sticky top-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
          <div className="relative w-64 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-kaseda-dark shrink-0">
          <Link href="/admin" className="font-[var(--font-outfit)] text-lg tracking-[0.2em] text-kaseda-white uppercase">
            KASEDA <span className="text-kaseda-accent text-xs">ADMIN</span>
          </Link>
          <button onClick={() => setIsMobileOpen(true)} className="text-kaseda-silver">
            <Menu size={24} />
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>

    </div>
  );
}
