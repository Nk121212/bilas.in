import { readJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { UserSchema, type User } from '@/types/schemas';

export class AuthService {
  /**
   * Memverifikasi kredensial pengguna.
   * Simulasi hashing sederhana menggunakan perbandingan teks untuk kemudahan portabilitas demo.
   */
  static async verifyCredentials(username: string, passwordHash: string): Promise<User | null> {
    const users = await readJson('users.json', z.array(UserSchema));
    const matched = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.passwordHash === passwordHash
    );

    return matched || null;
  }

  /**
   * Membuat string token enkripsi sederhana berdurasi untuk keperluan session cookie
   */
  static createSessionToken(user: User): string {
    const payload = {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      exp: Date.now() + 24 * 60 * 60 * 1000, // 24 jam
    };
    // Format simulasi base64 aman
    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }

  /**
   * Membaca dan memverifikasi sesi dari token kustom
   */
  static verifySessionToken(token: string) {
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const payload = JSON.parse(decoded);
      if (Date.now() > payload.exp) {
        return null;
      }
      return payload;
    } catch {
      return null;
    }
  }
}
