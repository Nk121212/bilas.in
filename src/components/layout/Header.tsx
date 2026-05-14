'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sun, Moon, Bell, Search, Menu, LogOut } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { useAuthStore } from '@/stores/useAuthStore';

export const Header: React.FC = () => {
  const router = useRouter();
  const { theme, toggleTheme, toggleMobileMenu } = useUIStore();
  const { user, logout } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Ambil inisial nama atau default
  const userInitials = user?.name ? user.name.slice(0, 2).toUpperCase() : 'ST';
  const userName = user?.name || 'Staf Kasir';
  const userRole = user?.role || 'kasir';

  const handleLogout = async () => {
    if (!confirm('Apakah Anda yakin ingin keluar dari sesi aplikasi?')) return;

    setIsLoggingOut(true);
    try {
      // Hapus cookie sisi server
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Abaikan jika jaringan terganggu, tetap lanjutkan penghapusan sesi klien
    }

    // Bersihkan sesi di klien
    logout();
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-6 border-b border-border bg-card/80 backdrop-blur-md">
      {/* Mobile menu trigger button */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          onClick={toggleMobileMenu}
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted active:scale-95 transition-all"
          title="Buka Menu Navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-bold text-lg text-foreground">bilas.in</span>
      </div>

      {/* Global search simulation / info block */}
      <div className="hidden md:flex items-center gap-2 max-w-xs w-full relative">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3" />
        <input
          type="text"
          placeholder="Cari order, pelanggan (Ctrl+K)..."
          disabled
          className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted/50 border border-transparent text-xs text-muted-foreground focus:outline-none cursor-not-allowed"
        />
        <kbd className="absolute right-2 px-1.5 py-0.5 text-[10px] font-mono bg-background border border-border rounded text-muted-foreground">
          Ctrl K
        </kbd>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Real-time sync indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Cloud Edge Sync
        </div>

        {/* Theme switcher */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Ganti Tema"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <button className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-destructive" />
        </button>

        {/* Avatar profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-border">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-inner select-none">
            {userInitials}
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold text-foreground leading-none line-clamp-1">
              {userName}
            </span>
            <span className="text-[10px] text-primary uppercase font-bold tracking-wider mt-1">
              {userRole}
            </span>
          </div>

          {/* Action Tombol Logout Kustom Berkelas */}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-1.5 ml-1 px-3 py-2 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 text-xs font-bold transition-all disabled:opacity-50"
            title="Keluar dari Sesi Aktif"
          >
            <LogOut className={`w-3.5 h-3.5 ${isLoggingOut ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
