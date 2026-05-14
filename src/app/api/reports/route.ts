import { NextResponse } from 'next/server';
import { ReportService } from '@/services/reportService';
import { z } from 'zod';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get('type') || 'monthly';
    const startParam = searchParams.get('start') || undefined;
    const endParam = searchParams.get('end') || undefined;

    const typeSchema = z.enum(['daily', 'weekly', 'monthly', 'custom']);
    const parseResult = typeSchema.safeParse(typeParam);

    const validatedType = parseResult.success ? parseResult.data : 'monthly';
    const report = await ReportService.generateReport(validatedType, startParam, endParam);

    return NextResponse.json({ success: true, data: report });
  } catch (err) {
    console.error('GET reports error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat sistem laporan' },
      { status: 500 }
    );
  }
}
