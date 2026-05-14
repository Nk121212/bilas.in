import React from 'react';
import { ReportService } from '@/services/reportService';
import { ReportView } from '@/features/reports/ReportView';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  // Laporan awal dimuat server-side dengan tipe bulanan (default)
  const initialReport = await ReportService.generateReport('monthly');

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Sistem Pelaporan</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Buat laporan neraca harian, mingguan, bulanan, dan ekspor ke multi-format.
        </p>
      </div>

      <ReportView initialReport={initialReport} />
    </div>
  );
}
