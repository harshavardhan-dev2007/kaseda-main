'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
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
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  CreditCard
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAdminStore } from '@/store/adminStore';
import clsx from 'clsx';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/collections', label: 'Collections', icon: Layers },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/drops', label: 'Drops', icon: Tag }, // Will reuse Tag or change later
  { href: '/admin/inventory', label: 'Inventory', icon: Archive },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare }, // Added Reviews
  { href: '/admin/homepage', label: 'Homepage CMS', icon: MonitorPlay },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard }, // Added Payments
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isSidebarCollapsed, toggleSidebar } = useAdminStore();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isSidebarCollapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-screen bg-[#0A0A0A]/80 backdrop-blur-xl border-r border-white/5 flex flex-col sticky top-0 z-40 shrink-0"
    >
      <div className="h-16 border-b border-white/5 flex items-center justify-between px-4">
        {!isSidebarCollapsed && (
          <Link href="/admin" className="font-[var(--font-outfit)] text-xl tracking-[0.2em] text-white uppercase overflow-hidden whitespace-nowrap">
            KASEDA
          </Link>
        )}
        {isSidebarCollapsed && (
          <Link href="/admin" className="font-[var(--font-outfit)] text-xl font-bold tracking-widest text-white mx-auto">
            K
          </Link>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-3 space-y-1 custom-scrollbar">
        {ADMIN_LINKS.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              title={isSidebarCollapsed ? link.label : undefined}
              className={clsx(
                "flex items-center rounded-lg transition-all duration-200 group relative",
                isSidebarCollapsed ? "justify-center py-3" : "gap-3 px-3 py-2.5",
                isActive 
                  ? "bg-white/10 text-white shadow-sm" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={isSidebarCollapsed ? 22 : 18} className={clsx("shrink-0", isActive ? "text-white" : "text-white/60 group-hover:text-white")} />
              
              {!isSidebarCollapsed && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-sm font-medium tracking-wide whitespace-nowrap"
                >
                  {link.label}
                </motion.span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/5 space-y-2">
        <button
          onClick={toggleSidebar}
          className={clsx(
            "flex items-center w-full rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors",
            isSidebarCollapsed ? "justify-center py-3" : "gap-3 px-3 py-2.5"
          )}
        >
          {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={18} />}
          {!isSidebarCollapsed && <span className="text-sm font-medium">Collapse</span>}
        </button>

        <button
          onClick={handleLogout}
          title={isSidebarCollapsed ? "Sign Out" : undefined}
          className={clsx(
            "flex items-center w-full rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors",
            isSidebarCollapsed ? "justify-center py-3" : "gap-3 px-3 py-2.5"
          )}
        >
          <LogOut size={isSidebarCollapsed ? 22 : 18} className="shrink-0" />
          {!isSidebarCollapsed && <span className="text-sm font-medium tracking-wide">Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}
