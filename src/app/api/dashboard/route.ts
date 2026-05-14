import { NextResponse } from 'next/server';
import { DashboardService } from '@/services/dashboardService';

export async function GET() {
  try {
    const summary = await DashboardService.getSummary();
    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat ringkasan dasbor' },
      { status: 500 }
    );
  }
}
