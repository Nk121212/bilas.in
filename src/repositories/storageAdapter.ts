import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

// Simple in-memory cache to support consecutive reads/writes inside serverless container seamlessly
const memoryCache = new Map<string, unknown>();
const writeLocks = new Map<string, boolean>();

/**
 * Menyediakan jalur berkas aktif. Jika berjalan di Vercel atau environment Serverless,
 * adapter akan mengalihkan jalur penulisan ke `/tmp` agar terhindar dari batasan EROFS.
 */
async function getStorageFilePath(filename: string): Promise<string> {
  const originalPath = path.join(process.cwd(), 'src', 'data', filename);
  const isVercel = process.env.VERCEL || process.env.AWS_REGION || false;

  if (!isVercel) {
    return originalPath;
  }

  const tmpPath = path.join('/tmp', filename);
  
  // Jika file di /tmp belum ada, salin dari src/data sebagai status awal
  try {
    await fs.access(tmpPath);
  } catch {
    try {
      const initialData = await fs.readFile(originalPath, 'utf-8');
      await fs.writeFile(tmpPath, initialData, 'utf-8');
    } catch (err) {
      console.warn(`Gagal menyalin file awal ke /tmp untuk ${filename}:`, err);
      // Buat file array/objek kosong jika tidak ada sumber
      const emptyContent = filename.includes('settings') ? '{}' : '[]';
      await fs.writeFile(tmpPath, emptyContent, 'utf-8');
    }
  }

  return tmpPath;
}

/**
 * Membaca data JSON dengan aman dan memvalidasinya menggunakan Zod schema.
 */
export async function readJson<T>(filename: string, schema: z.ZodType<T>): Promise<T> {
  // Jika ada cache di memori serverless aktif, gunakan untuk kecepatan tinggi
  if (memoryCache.has(filename)) {
    return memoryCache.get(filename) as T;
  }

  const targetPath = await getStorageFilePath(filename);
  try {
    const rawContent = await fs.readFile(targetPath, 'utf-8');
    const parsed = JSON.parse(rawContent);
    const validated = schema.parse(parsed);
    memoryCache.set(filename, validated);
    return validated;
  } catch (error: unknown) {
    const isEnoent = error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'ENOENT';
    if (!isEnoent) {
      console.warn(`Peringatan skema pada JSON ${filename}, menggunakan struktur fallback aman.`);
    }
    const fallbackData = filename.includes('settings') ? {} : [];
    return fallbackData as unknown as T;
  }
}

/**
 * Mekanisme tunggu penguncian sederhana untuk mencegah Race Condition saat penulisan konkuren.
 */
async function acquireLock(filename: string): Promise<void> {
  while (writeLocks.get(filename)) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  writeLocks.set(filename, true);
}

function releaseLock(filename: string): void {
  writeLocks.set(filename, false);
}

/**
 * Menulis data JSON secara Atomik (menggunakan berkas .tmp lalu di-rename)
 * dengan pencegahan korupsi data serta pembuatan berkas cadangan otomatis (.bak).
 */
export async function writeJson<T>(filename: string, data: T, schema: z.ZodType<T>): Promise<boolean> {
  await acquireLock(filename);
  try {
    // Validasi skema sebelum menulis
    const validatedData = schema.parse(data);
    const targetPath = await getStorageFilePath(filename);
    const tmpFilePath = `${targetPath}.tmp`;
    const backupFilePath = `${targetPath}.bak`;

    const jsonString = JSON.stringify(validatedData, null, 2);

    // 1. Buat backup dari file saat ini jika ada
    try {
      await fs.copyFile(targetPath, backupFilePath);
    } catch {
      // Abaikan jika file sumber belum ada untuk di-backup
    }

    // 2. Tulis ke file temporary
    await fs.writeFile(tmpFilePath, jsonString, 'utf-8');

    // 3. Rename atomic untuk menghindari berkas terputus (corrupt)
    await fs.rename(tmpFilePath, targetPath);

    // Update in-memory cache
    memoryCache.set(filename, validatedData);
    return true;
  } catch (error) {
    console.error(`Gagal melakukan penulisan atomik pada ${filename}:`, error);
    
    // Coba restore dari backup jika penulisan utama gagal total
    const targetPath = await getStorageFilePath(filename);
    const backupFilePath = `${targetPath}.bak`;
    try {
      await fs.copyFile(backupFilePath, targetPath);
      console.log(`Berhasil memulihkan ${filename} dari cadangan .bak`);
    } catch {
      // Tidak bisa restore
    }
    return false;
  } finally {
    releaseLock(filename);
  }
}
