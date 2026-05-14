import { readJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { CustomerSchema, type Customer } from '@/types/schemas';

export class CustomerService {
  /**
   * Mengambil semua daftar pelanggan dengan urutan total belanja tertinggi (Loyalty Ranking)
   */
  static async getCustomers(): Promise<Customer[]> {
    const customers = await readJson('customers.json', z.array(CustomerSchema));
    return customers.sort((a, b) => b.totalSpending - a.totalSpending);
  }

  /**
   * Menghitung total basis pelanggan aktif dan rata-rata pengeluaran per pelanggan
   */
  static async getCustomerAnalytics() {
    const customers = await readJson('customers.json', z.array(CustomerSchema));
    const totalCustomers = customers.length;
    const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpending, 0);
    const averageSpending = totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers) : 0;

    // Pelanggan paling loyal (Top 3)
    const loyalCustomers = [...customers].sort((a, b) => b.totalOrders - a.totalOrders).slice(0, 3);

    return {
      totalCustomers,
      averageSpending,
      loyalCustomers,
    };
  }
}
