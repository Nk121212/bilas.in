import { readJson, writeJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { UserSchema, type User, LogSchema } from '@/types/schemas';

export class UserService {
  /**
   * Mengambil semua akun pengguna sistem yang terdaftar
   */
  static async getUsers(): Promise<User[]> {
    try {
      return await readJson('users.json', z.array(UserSchema));
    } catch {
      // Fallback jika kosong
      const seedOwner: User[] = [
        {
          id: 'usr_1',
          username: 'admin',
          passwordHash: 'admin123',
          name: 'Admin Laundry',
          role: 'owner',
          createdAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
        },
      ];
      await writeJson('users.json', seedOwner, z.array(UserSchema));
      return seedOwner;
    }
  }

  /**
   * Membuat akun pengguna/staf baru
   */
  static async createUser(
    data: { username: string; passwordRaw: string; name: string; role: string },
    currentUser: string
  ): Promise<User | { error: string }> {
    const users = await this.getUsers();

    // Validasi duplikasi username
    if (users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) {
      return { error: 'Username sudah digunakan oleh akun lain' };
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      username: data.username,
      passwordHash: data.passwordRaw, // Penyimpanan raw tersimulasi untuk kemudahan demo review
      name: data.name,
      role: data.role,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    await writeJson('users.json', users, z.array(UserSchema));

    // Catat Log
    await this.logAction(
      'Tambah Akun',
      `Akun staf baru "${data.name}" (${data.username}) didaftarkan dengan peran: ${data.role}.`,
      currentUser
    );

    return newUser;
  }

  /**
   * Mengubah profil akun atau kata sandi
   */
  static async updateUser(
    id: string,
    data: { name?: string; role?: string; passwordRaw?: string },
    currentUser: string
  ): Promise<User | null> {
    const users = await this.getUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) return null;

    // Proteksi: Akun usr_1 (Owner utama) tidak boleh diubah perannya menjadi selain owner
    if (id === 'usr_1' && data.role && data.role !== 'owner') {
      data.role = 'owner';
    }

    const current = users[index];
    if (data.name) current.name = data.name;
    if (data.role) current.role = data.role;
    if (data.passwordRaw) current.passwordHash = data.passwordRaw;

    users[index] = current;
    await writeJson('users.json', users, z.array(UserSchema));

    await this.logAction(
      'Edit Akun',
      `Profil akun "${current.name}" diperbarui.`,
      currentUser
    );

    return current;
  }

  /**
   * Menghapus akun pengguna
   */
  static async deleteUser(id: string, currentUser: string): Promise<boolean> {
    // Proteksi mutlak: Akun utama usr_1 tidak boleh dihapus agar sistem tidak terkunci
    if (id === 'usr_1') return false;

    const users = await this.getUsers();
    const target = users.find((u) => u.id === id);
    const filtered = users.filter((u) => u.id !== id);

    if (!target || filtered.length === users.length) return false;

    await writeJson('users.json', filtered, z.array(UserSchema));

    await this.logAction(
      'Hapus Akun',
      `Akun staf "${target.name}" (${target.username}) dihapus dari sistem.`,
      currentUser
    );

    return true;
  }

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
      // Abaikan jika pencatatan log terganggu
    }
  }
}
