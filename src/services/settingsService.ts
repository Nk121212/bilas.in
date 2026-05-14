import { readJson, writeJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { 
  ServicePackageSchema, 
  type ServicePackage, 
  RolePermissionSchema, 
  type RolePermission, 
  LogSchema 
} from '@/types/schemas';

// Seed Awal Paket Layanan Default
const DEFAULT_SERVICES: ServicePackage[] = [
  { id: 'srv_1', name: 'Cuci Setrika', price: 8000, unit: 'kg', isActive: true },
  { id: 'srv_2', name: 'Cuci Kering', price: 6000, unit: 'kg', isActive: true },
  { id: 'srv_3', name: 'Setrika Saja', price: 5000, unit: 'kg', isActive: true },
  { id: 'srv_4', name: 'Dry Clean Premium', price: 25000, unit: 'pc', isActive: true },
];

// Seed Awal Role & Akses Menu Standar
const DEFAULT_ROLES: RolePermission[] = [
  {
    id: 'role_owner',
    code: 'owner',
    name: 'Pemilik (Owner)',
    menus: ['dashboard', 'orders', 'finance', 'customers', "reports", 'settings'],
    isSystem: true,
  },
  {
    id: 'role_manager',
    code: 'manager',
    name: 'Manajer Operasional',
    menus: ['dashboard', 'orders', 'finance', 'customers', 'reports'],
    isSystem: false,
  },
  {
    id: 'role_kasir',
    code: 'kasir',
    name: "Staf Kasir",
    menus: ['dashboard', 'orders', 'customers'],
    isSystem: false,
  },
];

export class SettingsService {
  // ==========================================
  // BAGIAN 1: MANAJEMEN PAKET TARIF LAYANAN
  // ==========================================

  /**
   * Mengambil semua paket layanan aktif maupun inaktif
   */
  static async getServices(): Promise<ServicePackage[]> {
    try {
      const services = await readJson('services.json', z.array(ServicePackageSchema));
      if (services.length === 0) {
        await writeJson('services.json', DEFAULT_SERVICES, z.array(ServicePackageSchema));
        return DEFAULT_SERVICES;
      }
      return services;
    } catch {
      await writeJson('services.json', DEFAULT_SERVICES, z.array(ServicePackageSchema));
      return DEFAULT_SERVICES;
    }
  }

  /**
   * Menambahkan paket layanan baru
   */
  static async createService(
    data: Omit<ServicePackage, 'id'>,
    currentUser: string
  ): Promise<ServicePackage> {
    const services = await this.getServices();
    const newService: ServicePackage = {
      id: `srv_${Date.now()}`,
      ...data,
    };

    services.push(newService);
    await writeJson('services.json', services, z.array(ServicePackageSchema));

    // Catat Log
    await this.logAction(
      'Tambah Layanan',
      `Paket layanan baru "${data.name}" ditambahkan dengan tarif Rp${data.price}/${data.unit}.`,
      currentUser
    );

    return newService;
  }

  /**
   * Mengubah data atau status aktif paket layanan
   */
  static async updateService(
    id: string,
    data: Partial<Omit<ServicePackage, 'id'>>,
    currentUser: string
  ): Promise<ServicePackage | null> {
    const services = await this.getServices();
    const index = services.findIndex((s) => s.id === id);

    if (index === -1) return null;

    const updatedService = { ...services[index], ...data };
    services[index] = updatedService;

    await writeJson('services.json', services, z.array(ServicePackageSchema));

    await this.logAction(
      'Edit Layanan',
      `Paket layanan "${updatedService.name}" diperbarui.`,
      currentUser
    );

    return updatedService;
  }

  /**
   * Menghapus paket layanan
   */
  static async deleteService(id: string, currentUser: string): Promise<boolean> {
    const services = await this.getServices();
    const target = services.find((s) => s.id === id);
    const filtered = services.filter((s) => s.id !== id);

    if (!target || filtered.length === services.length) return false;

    await writeJson('services.json', filtered, z.array(ServicePackageSchema));

    await this.logAction(
      'Hapus Layanan',
      `Paket layanan "${target.name}" dihapus dari sistem.`,
      currentUser
    );

    return true;
  }

  // ==========================================
  // BAGIAN 2: MANAJEMEN HAK AKSES PERAN (RBAC)
  // ==========================================

  /**
   * Mengambil daftar pemetaan hak akses menu per peran
   */
  static async getRoles(): Promise<RolePermission[]> {
    try {
      const roles = await readJson('roles.json', z.array(RolePermissionSchema));
      if (roles.length === 0) {
        await writeJson('roles.json', DEFAULT_ROLES, z.array(RolePermissionSchema));
        return DEFAULT_ROLES;
      }
      return roles;
    } catch {
      await writeJson('roles.json', DEFAULT_ROLES, z.array(RolePermissionSchema));
      return DEFAULT_ROLES;
    }
  }

  /**
   * Menyimpan pemutakhiran daftar menu yang diizinkan untuk peran tertentu
   */
  static async updateRoleMenus(
    code: string,
    menus: string[],
    currentUser: string
  ): Promise<RolePermission | null> {
    const roles = await this.getRoles();
    const index = roles.findIndex((r) => r.code === code);

    if (index === -1) return null;

    // Proteksi: Role owner tidak boleh kehilangan menu 'settings' dan 'dashboard'
    if (code === 'owner') {
      if (!menus.includes('settings')) menus.push('settings');
      if (!menus.includes('dashboard')) menus.push('dashboard');
    }

    roles[index].menus = menus;
    await writeJson('roles.json', roles, z.array(RolePermissionSchema));

    await this.logAction(
      'Update Hak Akses',
      `Menu akses untuk peran "${roles[index].name}" diubah menjadi: ${menus.join(', ')}.`,
      currentUser
    );

    return roles[index];
  }

  /**
   * Fungsi Helper Pencatatan Log Internal
   */
  private static async logAction(action: string, details: string, user: string) {
    try {
      const logs = await readJson('logs.json', z.array(LogSchema));
      logs.push({
        id: `log_${Date.now()}`,
        action,
        details,
        timestamp: new Date().toISOString(),
        user,
      });
      await writeJson('logs.json', logs, z.array(LogSchema));
    } catch {
      // Abaikan jika log terganggu
    }
  }
}
