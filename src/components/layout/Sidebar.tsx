'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Shirt, 
  WalletCards, 
  Users, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Sliders,
  X
} from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';

// Peta bawaan sementara saat memuat dari API agar sidebar langsung tampil mulus
const DEFAULT_ROLE_MENUS: Record<string, string[]> = {
  owner: ['dashboard', 'orders', 'finance', 'customers', 'reports', 'settings'],
  manager: ['dashboard', 'orders', 'finance', 'customers', 'reports'],
  kasir: ['dashboard', 'orders', 'customers'],
};

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isSidebarCollapsed, toggleSidebar, isMobileMenuOpen, closeMobileMenu } = useUIStore();
  const { user } = useAuthStore();

  const currentRole = user?.role || 'kasir'; // Fallback aman
  const [allowedMenus, setAllowedMenus] = useState<string[]>(
    DEFAULT_ROLE_MENUS[currentRole] || ['dashboard', 'orders']
  );

  // Ambil daftar akses menu real-time dari konfigurasi peran di server
  useEffect(() => {
    async function fetchRolePermissions() {
      try {
        const res = await fetch('/api/settings/roles');
        const result = await res.json();
        if (res.ok && result.success) {
          const roles = result.data as Array<{ code: string; menus: string[] }>;
          const match = roles.find((r) => r.code === currentRole);
          if (match) {
            setAllowedMenus(match.menus);
          }
        }
      } catch {
        // Gunakan bawaan jika jaringan terputus
      }
    }

    if (user) {
      fetchRolePermissions();
    }
  }, [user, currentRole]);

  // Proteksi Navigasi Klien: Jika rute aktif tidak diizinkan oleh peran, arahkan ke beranda
  useEffect(() => {
    const routeKeyMap: Record<string, string> = {
      '/': 'dashboard',
      '/orders': 'orders',
      '/finance': 'finance',
      '/customers': 'customers',
      '/reports': 'reports',
      '/settings': 'settings',
    };

    // Cari tahu menu ID dari rute saat ini
    const activeMenuKey = Object.keys(routeKeyMap).find(
      (path) => pathname === path || (path !== '/' && pathname.startsWith(path))
    );

    if (activeMenuKey) {
      const requiredPerm = routeKeyMap[activeMenuKey];
      if (!allowedMenus.includes(requiredPerm)) {
        // Pengalihan cerdas kembali ke root jika staf kasir membuka rute terlarang
        router.replace('/');
      }
    }
  }, [pathname, allowedMenus, router]);

  const allMenuItems = [
    { id: 'dashboard', name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { id: 'orders', name: 'Orders', path: '/orders', icon: Shirt },
    { id: 'finance', name: 'Finance', path: '/finance', icon: WalletCards },
    { id: 'customers', name: 'Customers', path: '/customers', icon: Users },
    { id: 'reports', name: 'Reports', path: '/reports', icon: BarChart3 },
    { id: 'settings', name: 'Konfigurasi', path: '/settings', icon: Sliders },
  ];

  // Saring butir menu yang dapat diakses oleh peran ini
  const visibleMenuItems = allMenuItems.filter((item) => allowedMenus.includes(item.id));

  return (
    <>
      {/* Desktop Sidebar (>= md) */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 80 : 260 }}
        transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
        className="sticky top-0 h-screen hidden md:flex flex-col border-r border-border bg-card text-card-foreground select-none z-30"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-border">
          <Link href="/" className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-indigo-500 text-white shadow-md flex-shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            {!isSidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col"
              >
                <span className="font-bold text-base tracking-tight leading-none text-foreground">bilas.in</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-1">
                  {user ? `Role: ${user.role}` : 'SaaS 2026'}
                </span>
              </motion.div>
            )}
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {visibleMenuItems.map((item) => {
            const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  'flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all relative overflow-hidden group',
                  isActive
                    ? 'text-primary bg-primary/10 font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                  />
                )}
                <Icon className={cn("w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110", isActive && "text-primary")} />
                {!isSidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Toggle */}
        <div className="p-4 border-t border-border flex items-center justify-end">
          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors mx-auto"
            title={isSidebarCollapsed ? "Perluas Sidebar" : "Persempit Sidebar"}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Drawer Navigation (< md) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
            />

            {/* Sliding Panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-3/4 max-w-xs bg-card border-r border-border shadow-2xl z-50 flex flex-col md:hidden select-none"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between h-16 px-5 border-b border-border">
                <Link href="/" onClick={closeMobileMenu} className="flex items-center gap-3 overflow-hidden">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-indigo-500 text-white shadow-md flex-shrink-0">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-base tracking-tight leading-none text-foreground">bilas.in</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-1">
                      {user ? `Role: ${user.role}` : 'SaaS 2026'}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={closeMobileMenu}
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted active:scale-95 transition-all"
                  title="Tutup Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Navigation Links */}
              <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
                {visibleMenuItems.map((item) => {
                  const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={closeMobileMenu}
                      className={cn(
                        'flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all relative overflow-hidden',
                        isActive
                          ? 'text-primary bg-primary/10 font-semibold'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                      )}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full" />
                      )}
                      <Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-primary")} />
                      <span className="whitespace-nowrap">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
