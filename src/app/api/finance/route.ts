import { NextResponse } from 'next/server';
import { FinanceService } from '@/services/financeService';
import { z } from 'zod';

const FinanceRequestSchema = z.object({
  type: z.enum(['income', 'expense']),
  description: z.string().min(1, 'Deskripsi/Sumber wajib diisi'),
  amount: z.number().positive('Jumlah harus lebih dari 0'),
  category: z.enum(['listrik', 'air', 'sabun', 'gaji', 'maintenance', 'transport', 'lainnya']).optional(),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = FinanceRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { type, description, amount, category, currentUser } = result.data;

    if (type === 'income') {
      const added = await FinanceService.addIncome(description, amount, currentUser);
      return NextResponse.json({ success: true, data: added }, { status: 201 });
    }

    // Jika tipe expense, wajib ada kategori valid
    if (!category) {
      return NextResponse.json(
        { success: false, message: 'Kategori pengeluaran wajib dipilih' },
        { status: 400 }
      );
    }

    const added = await FinanceService.addExpense(description, category, amount, currentUser);
    return NextResponse.json({ success: true, data: added }, { status: 201 });
  } catch (err) {
    console.error('POST finance error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat memproses entri keuangan' },
      { status: 500 }
    );
  }
}
