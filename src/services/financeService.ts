import { readJson, writeJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { 
  IncomeSchema, 
  ExpenseSchema, 
  type Income, 
  type Expense, 
  LogSchema 
} from '@/types/schemas';

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  categoryBreakdown: Array<{ category: string; amount: number; percentage: number }>;
  recentTransactions: Array<{ id: string; type: 'income' | 'expense'; description: string; amount: number; date: string }>;
}

export class FinanceService {
  /**
   * Mengambil rangkuman metrik keuangan lengkap beserta breakdown kategori
   */
  static async getFinanceSummary(): Promise<FinanceSummary> {
    const incomes = await readJson('income.json', z.array(IncomeSchema));
    const expenses = await readJson('expenses.json', z.array(ExpenseSchema));

    const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    const netProfit = totalIncome - totalExpense;

    // Breakdown pengeluaran per kategori
    const categories = ['listrik', 'air', 'sabun', 'gaji', 'maintenance', 'transport', 'lainnya'] as const;
    const categoryBreakdown = categories.map((cat) => {
      const amount = expenses.filter((e) => e.category === cat).reduce((sum, item) => sum + item.amount, 0);
      const percentage = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
      return {
        category: cat,
        amount,
        percentage,
      };
    });

    // Gabungkan transaksi terakhir untuk timeline riwayat arus kas
    const recentTransactions = [
      ...incomes.map((inc) => ({
        id: inc.id,
        type: 'income' as const,
        description: inc.source,
        amount: inc.amount,
        date: inc.date,
      })),
      ...expenses.map((exp) => ({
        id: exp.id,
        type: 'expense' as const,
        description: exp.description,
        amount: exp.amount,
        date: exp.date,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);

    return {
      totalIncome,
      totalExpense,
      netProfit,
      categoryBreakdown,
      recentTransactions,
    };
  }

  /**
   * Menambahkan entri pemasukan manual
   */
  static async addIncome(source: string, amount: number, currentUser: string): Promise<Income> {
    const incomes = await readJson('income.json', z.array(IncomeSchema));
    const newIncome: Income = {
      id: `inc_manual_${Date.now()}`,
      source,
      amount,
      date: new Date().toISOString(),
      isAutoSync: false,
    };

    incomes.push(newIncome);
    await writeJson('income.json', incomes, z.array(IncomeSchema));

    // Catat Log
    const logs = await readJson('logs.json', z.array(LogSchema));
    logs.push({
      id: `log_${Date.now()}`,
      action: 'Kas Masuk Manual',
      details: `Pemasukan Rp${amount.toLocaleString('id-ID')} dicatat dari sumber: ${source}.`,
      timestamp: new Date().toISOString(),
      user: currentUser,
    });
    await writeJson('logs.json', logs, z.array(LogSchema));

    return newIncome;
  }

  /**
   * Menambahkan entri pengeluaran berkategori
   */
  static async addExpense(
    description: string,
    category: Expense['category'],
    amount: number,
    currentUser: string
  ): Promise<Expense> {
    const expenses = await readJson('expenses.json', z.array(ExpenseSchema));
    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      description,
      category,
      amount,
      date: new Date().toISOString(),
    };

    expenses.push(newExpense);
    await writeJson('expenses.json', expenses, z.array(ExpenseSchema));

    // Catat Log
    const logs = await readJson('logs.json', z.array(LogSchema));
    logs.push({
      id: `log_${Date.now()}`,
      action: `Kas Keluar: ${category.toUpperCase()}`,
      details: `Pengeluaran Rp${amount.toLocaleString('id-ID')} dicatat untuk: ${description}.`,
      timestamp: new Date().toISOString(),
      user: currentUser,
    });
    await writeJson('logs.json', logs, z.array(LogSchema));

    return newExpense;
  }
}
