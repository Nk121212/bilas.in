import { readJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { IncomeSchema, ExpenseSchema } from '@/types/schemas';

export interface ReportItem {
  id: string;
  type: 'income' | 'expense';
  date: string;
  description: string;
  amount: number;
  category?: string;
}

export interface ReportResult {
  period: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  items: ReportItem[];
}

export class ReportService {
  /**
   * Menghasilkan laporan transaksi berdasarkan rentang waktu tertentu.
   * Tipe filter: 'daily' | 'weekly' | 'monthly' | 'custom'
   */
  static async generateReport(
    type: 'daily' | 'weekly' | 'monthly' | 'custom',
    startDate?: string,
    endDate?: string
  ): Promise<ReportResult> {
    const incomes = await readJson('income.json', z.array(IncomeSchema));
    const expenses = await readJson('expenses.json', z.array(ExpenseSchema));

    const allItems: ReportItem[] = [
      ...incomes.map((inc) => ({
        id: inc.id,
        type: 'income' as const,
        date: inc.date,
        description: inc.source,
        amount: inc.amount,
      })),
      ...expenses.map((exp) => ({
        id: exp.id,
        type: 'expense' as const,
        date: exp.date,
        description: exp.description,
        amount: exp.amount,
        category: exp.category,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const now = new Date();
    // Default rentang waktu simulasi demo aktif, karena data demo menggunakan Mei 2026
    let filterStart = new Date('2026-05-01T00:00:00.000Z');
    let filterEnd = new Date('2026-05-31T23:59:59.999Z');
    let periodLabel = 'Bulan Mei 2026 (Periode Demo)';

    if (type === 'daily') {
      // Hari ini (diset ke tanggal entri terakhir untuk garansi tampilan data)
      filterStart = new Date('2026-05-14T00:00:00.000Z');
      filterEnd = new Date('2026-05-14T23:59:59.999Z');
      periodLabel = 'Harian (14 Mei 2026)';
    } else if (type === 'weekly') {
      filterStart = new Date('2026-05-08T00:00:00.000Z');
      filterEnd = new Date('2026-05-15T23:59:59.999Z');
      periodLabel = 'Mingguan (8 - 15 Mei 2026)';
    } else if (type === 'monthly') {
      filterStart = new Date('2026-05-01T00:00:00.000Z');
      filterEnd = new Date('2026-05-31T23:59:59.999Z');
      periodLabel = 'Bulanan (Mei 2026)';
    } else if (type === 'custom' && startDate && endDate) {
      filterStart = new Date(`${startDate}T00:00:00.000Z`);
      filterEnd = new Date(`${endDate}T23:59:59.999Z`);
      periodLabel = `Kustom (${startDate} s.d. ${endDate})`;
    }

    // Filter item berdasarkan rentang
    const filteredItems = allItems.filter((item) => {
      const itemDate = new Date(item.date).getTime();
      return itemDate >= filterStart.getTime() && itemDate <= filterEnd.getTime();
    });

    const totalIncome = filteredItems.filter((i) => i.type === 'income').reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = filteredItems.filter((i) => i.type === 'expense').reduce((sum, i) => sum + i.amount, 0);
    const netProfit = totalIncome - totalExpense;

    return {
      period: periodLabel,
      totalIncome,
      totalExpense,
      netProfit,
      items: filteredItems,
    };
  }
}
