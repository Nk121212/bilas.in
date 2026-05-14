'use client';

import React, { useState } from 'react';
import { type RolePermission } from '@/types/schemas';
import { Button } from '@/components/ui/Button';
import { Check, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

const SEMUA_MENU = [
  { id: 'dashboard', name: 'Dashboard Analitik', isCriticalForOwner: true },
  { id: 'orders', name: 'Manajemen Pesanan (Orders)', isCriticalForOwner: false },
  { id: 'finance', name: 'Pembukuan Keuangan (Finance)', isCriticalForOwner: false },
  { id: 'customers', name: 'Direktori Pelanggan (Customers)', isCriticalForOwner: false },
  { id: 'reports', name: 'Sistem Ekspor & Laporan (Reports)', isCriticalForOwner: false },
  { id: 'settings', name: 'Konfigurasi Sistem (Settings)', isCriticalForOwner: true },
];

export const RolesConfigTab: React.FC<{ initialRoles: RolePermission[] }> = ({ initialRoles }) => {
  const [roles, setRoles] = useState<RolePermission[]>(initialRoles);
  const [loadingCode, setLoadingCode] = useState<string | null>(null);
  const { user } = useAuthStore();

  const handleToggleMenu = (roleCode: string, menuId: string) => {
    setRoles((prev) =>
      prev.map((role) => {
        if (role.code !== roleCode) return role;

        // Aturan Proteksi: Role owner tidak boleh kehilangan akses menu kritikal
        if (role.code === 'owner' && (menuId === 'settings' || menuId === 'dashboard')) {
          return role;
        }

        const exists = role.menus.includes(menuId);
        const nextMenus = exists ? role.menus.filter((m) => m !== menuId) : [...role.menus, menuId];
        return { ...role, menus: nextMenus };
      })
    );
  };

  const handleSaveRole = async (roleCode: string) => {
    const targetRole = roles.find((r) => r.code === roleCode);
    if (!targetRole) return;

    setLoadingCode(roleCode);
    try {
      const res = await fetch('/api/settings/roles', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: roleCode,
          menus: targetRole.menus,
          currentUser: user?.name || 'Owner',
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        // Berhasil disimpan
        alert(`Hak akses menu untuk peran "${targetRole.name}" berhasil dimutakhirkan.`);
      } else {
        alert(result.message || 'Gagal menyimpan konfigurasi hak akses.');
      }
    } catch {
      alert('Terjadi kesalahan koneksi saat menyimpan akses peran.');
    } finally {
      setLoadingCode(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-amber-600 dark:text-amber-400">
          <span className="font-bold">Keamanan RBAC:</span> Hak akses ini mengendalikan visibilitas tautan navigasi pada Sidebar sekaligus memproteksi rute secara dinamis di peramban pengguna. Peran <strong>Pemilik (Owner)</strong> diproteksi agar tidak kehilangan akses menu Konfigurasi.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div
            key={role.id}
            className="p-5 rounded-3xl bg-card border border-border shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3 border-b border-border pb-3">
                <div>
                  <h4 className="text-sm font-bold text-foreground">{role.name}</h4>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                    code: {role.code}
                  </span>
                </div>
                {role.isSystem && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                    Sistem
                  </span>
                )}
              </div>

              <span className="text-xs font-semibold text-muted-foreground block mb-2">
                Akses Menu Diizinkan:
              </span>

              <div className="space-y-2 my-4">
                {SEMUA_MENU.map((menu) => {
                  const isChecked = role.menus.includes(menu.id);
                  const isLocked = role.code === 'owner' && menu.isCriticalForOwner;

                  return (
                    <label
                      key={menu.id}
                      onClick={() => !isLocked && handleToggleMenu(role.code, menu.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all select-none ${
                        isLocked
                          ? 'bg-muted/40 border-border cursor-not-allowed opacity-75'
                          : 'cursor-pointer hover:bg-muted/30 border-border/60'
                      } ${isChecked ? 'border-primary/40 bg-primary/5' : ''}`}
                    >
                      <span className="text-xs font-medium text-foreground">{menu.name}</span>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                          isChecked ? 'bg-primary text-primary-foreground' : 'bg-background border border-border'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              className="w-full mt-4 font-bold"
              isLoading={loadingCode === role.code}
              onClick={() => handleSaveRole(role.code)}
            >
              Simpan Perubahan
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
