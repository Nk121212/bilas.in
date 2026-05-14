import React from 'react';
import { SettingsService } from '@/services/settingsService';
import { UserService } from '@/services/userService';
import { SettingsDashboard } from '@/features/settings/SettingsDashboard';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  // Ambil data bawaan secara berbarengan di sisi server
  const [initialServices, initialRoles, initialUsers] = await Promise.all([
    SettingsService.getServices(),
    SettingsService.getRoles(),
    UserService.getUsers(),
  ]);

  // Siapkan versi aman users tanpa membocorkan hash password
  const safeInitialUsers = initialUsers.map((u) => ({
    id: u.id,
    username: u.username,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt,
  }));

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Konfigurasi Sistem</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Kelola paket tarif layanan, pembatasan hak akses menu per peran (RBAC), dan direktori akun staf.
        </p>
      </div>

      <SettingsDashboard 
        initialServices={initialServices} 
        initialRoles={initialRoles} 
        initialUsers={safeInitialUsers} 
      />
    </div>
  );
}
