import { z } from 'zod';

// Order Status Enum
export const OrderStatusEnum = z.enum([
  'diterima',
  'dicuci',
  'dikeringkan',
  'disetrika',
  'selesai',
  'diambil',
]);

export type OrderStatus = z.infer<typeof OrderStatusEnum>;

// Order Schema
export const OrderSchema = z.object({
  id: z.string(),
  invoiceCode: z.string(),
  customerName: z.string().min(1, 'Nama pelanggan wajib diisi'),
  phone: z.string().min(1, 'Nomor HP wajib diisi'),
  address: z.string().optional(),
  laundryType: z.string().min(1, 'Tipe laundry wajib dipilih'),
  weight: z.number().positive('Berat harus lebih dari 0'),
  pricePerKg: z.number().nonnegative(),
  subtotal: z.number().nonnegative(),
  status: OrderStatusEnum,
  entryDate: z.string(),
  estimatedCompletion: z.string(),
  notes: z.string().optional(),
});

export type Order = z.infer<typeof OrderSchema>;

// Customer Schema
export const CustomerSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Nama wajib diisi'),
  phone: z.string().min(1, 'Nomor HP wajib diisi'),
  address: z.string().optional().default(''),
  totalOrders: z.number().nonnegative().default(0),
  totalSpending: z.number().nonnegative().default(0),
  joinedDate: z.string(),
});

export type Customer = z.infer<typeof CustomerSchema>;

// Income Schema
export const IncomeSchema = z.object({
  id: z.string(),
  source: z.string().min(1, 'Sumber pemasukan wajib diisi'),
  amount: z.number().positive('Jumlah harus lebih dari 0'),
  date: z.string(),
  isAutoSync: z.boolean().default(false),
});

export type Income = z.infer<typeof IncomeSchema>;

// Expense Schema
export const ExpenseSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'Deskripsi wajib diisi'),
  category: z.enum(['listrik', 'air', 'sabun', 'gaji', 'maintenance', 'transport', 'lainnya']),
  amount: z.number().positive('Jumlah pengeluaran harus lebih dari 0'),
  date: z.string(),
});

export type Expense = z.infer<typeof ExpenseSchema>;

// User Schema
export const UserSchema = z.object({
  id: z.string(),
  username: z.string().min(3),
  passwordHash: z.string(),
  name: z.string(),
  role: z.string(),
  createdAt: z.string(),
});

export type User = z.infer<typeof UserSchema>;

// Log Schema
export const LogSchema = z.object({
  id: z.string(),
  action: z.string(),
  details: z.string(),
  timestamp: z.string(),
  user: z.string(),
});

export type Log = z.infer<typeof LogSchema>;

// Service Package (Dynamic Pricing) Schema
export const ServicePackageSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Nama paket wajib diisi'),
  price: z.number().positive('Harga harus lebih dari 0'),
  unit: z.enum(['kg', 'pc']).default('kg'),
  isActive: z.boolean().default(true),
});

export type ServicePackage = z.infer<typeof ServicePackageSchema>;

// Role & Menu Permissions Schema
export const RolePermissionSchema = z.object({
  id: z.string(),
  code: z.string().min(1, 'Kode role wajib diisi'),
  name: z.string().min(1, 'Nama role wajib diisi'),
  menus: z.array(z.string()),
  isSystem: z.boolean().default(false),
});

export type RolePermission = z.infer<typeof RolePermissionSchema>;

// System Settings Schema
export const SystemSettingsSchema = z.object({
  storeName: z.string().default('Bilas.in Premium Laundry'),
  phone: z.string().default('081234567890'),
  address: z.string().default('Jl. Sudirman No. 88, Jakarta Selatan'),
  thermalPrinterWidth: z.number().default(58),
  currency: z.string().default('IDR'),
  archiveStartDate: z.string().default('2026-01-01'),
});

export type SystemSettings = z.infer<typeof SystemSettingsSchema>;
