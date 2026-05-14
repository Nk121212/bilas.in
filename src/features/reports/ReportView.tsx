'use client';

import React, { useState, useEffect, useRef } from 'react';
import { type ReportResult } from '@/services/reportService';
import { formatRupiah, formatTanggal } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FileDown, Printer, FileText, Calendar, RefreshCw } from 'lucide-react';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';

export const ReportView: React.FC<{ initialReport: ReportResult }> = ({ initialReport }) => {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('monthly');
  const [startDate, setStartDate] = useState('2026-05-01');
  const [endDate, setEndDate] = useState('2026-05-31');
  const [report, setReport] = useState<ReportResult>(initialReport);
  const [isLoading, setIsLoading] = useState(false);

  const printAreaRef = useRef<HTMLDivElement>(null);

  const fetchReport = async () => {
    setIsLoading(true);
    try {
      let url = `/api/reports?type=${reportType}`;
      if (reportType === 'custom') {
        url += `&start=${startDate}&end=${endDate}`;
      }
      const res = await fetch(url);
      const result = await res.json();
      if (res.ok && result.success) {
        setReport(result.data as ReportResult);
      }
    } catch {
      console.error('Gagal memuat laporan terbaru');
    } finally {
      setIsLoading(false);
    }
  };

  // Muat otomatis saat filter berganti
  useEffect(() => {
    if (reportType !== 'custom') {
      fetchReport();
    }
  // eslint-disable-next-deps
  }, [reportType]);

  // Fungsi Ekspor CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Tipe', 'Tanggal', 'Keterangan', 'Kategori', 'Jumlah'];
    const rows = report.items.map((item) => [
      item.id,
      item.type.toUpperCase(),
      item.date,
      `"${item.description.replace(/"/g, '""')}"`,
      item.category || '-',
      item.amount,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `laporan_bilasin_${reportType}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fungsi Ekspor Excel (HTML Table .xls)
  const handleExportExcel = () => {
    const tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"></head>
      <body>
        <h3>Laporan Usaha bilas.in - ${report.period}</h3>
        <table border="1">
          <thead>
            <tr>
              <th>ID Transaksi</th>
              <th>Tipe Neraca</th>
              <th>Tanggal</th>
              <th>Keterangan</th>
              <th>Kategori</th>
              <th>Nominal (IDR)</th>
            </tr>
          </thead>
          <tbody>
            ${report.items
              .map(
                (item) => `
              <tr>
                <td>${item.id}</td>
                <td>${item.type.toUpperCase()}</td>
                <td>${item.date}</td>
                <td>${item.description}</td>
                <td>${item.category || '-'}</td>
                <td>${item.amount}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
          <tfoot>
            <tr>
              <th colspan="5">TOTAL PEMASUKAN</th>
              <th>${report.totalIncome}</th>
            </tr>
            <tr>
              <th colspan="5">TOTAL PENGELUARAN</th>
              <th>${report.totalExpense}</th>
            </tr>
            <tr>
              <th colspan="5">PROFIT BERSIH</th>
              <th>${report.netProfit}</th>
            </tr>
          </tfoot>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `laporan_bilasin_${reportType}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fungsi Ekspor JSON
  const handleExportJSON = () => {
    const jsonString = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `backup_laporan_${reportType}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fungsi Ekspor PDF / Mode Print
  const handlePrintPDF = () => {
    const printContent = printAreaRef.current?.innerHTML;
    if (!printContent) return;

    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Cetak Laporan - ${report.period}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #333; margin: 20px; font-size: 12px; }
            h2 { color: #4f46e5; margin-bottom: 5px; }
            .header-info { margin-bottom: 20px; font-size: 11px; color: #666; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
            .summary-box { display: flex; justify-content: space-between; margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .summary-item { text-align: center; }
            .summary-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: bold; }
            .summary-val { font-size: 16px; font-weight: bold; margin-top: 5px; }
            .text-green { color: #10b981; }
            .text-red { color: #ef4444; }
            .text-indigo { color: #4f46e5; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
            th { background-color: #f1f5f9; font-weight: bold; color: #334155; text-transform: uppercase; font-size: 10px; }
            .text-right { text-align: right; }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Panel Kontrol Filter Laporan */}
      <div className="p-4 rounded-2xl bg-card border border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Tipe Laporan Dropdown */}
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as unknown as typeof reportType)}
            className="h-10 px-3 rounded-xl border border-border bg-background text-xs font-semibold text-foreground outline-none cursor-pointer"
          >
            <option value="daily">Laporan Harian (Hari Ini)</option>
            <option value="weekly">Laporan Mingguan</option>
            <option value="monthly">Laporan Bulanan</option>
            <option value="custom">Rentang Tanggal Kustom</option>
          </select>

          {/* Input Tanggal Kustom (Muncul jika pilih Custom) */}
          {reportType === 'custom' && (
            <div className="flex items-center gap-2">
              <Input
                type="date"
                className="h-10 text-xs"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">-</span>
              <Input
                type="date"
                className="h-10 text-xs"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <Button size="sm" className="h-10 px-3" onClick={fetchReport} disabled={isLoading}>
                Terapkan
              </Button>
            </div>
          )}
        </div>

        {/* Tombol Ekspor Multi Format */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs" onClick={fetchReport} disabled={isLoading}>
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button variant="secondary" size="sm" className="h-9 gap-1.5 text-xs font-medium" onClick={handleExportCSV}>
            <FileDown className="w-3.5 h-3.5" />
            CSV
          </Button>

          <Button variant="secondary" size="sm" className="h-9 gap-1.5 text-xs font-medium" onClick={handleExportExcel}>
            <FileText className="w-3.5 h-3.5" />
            Excel
          </Button>

          <Button variant="secondary" size="sm" className="h-9 gap-1.5 text-xs font-medium" onClick={handleExportJSON}>
            <FileDown className="w-3.5 h-3.5 text-amber-500" />
            JSON
          </Button>

          <Button size="sm" className="h-9 gap-1.5 text-xs font-semibold" onClick={handlePrintPDF}>
            <Printer className="w-3.5 h-3.5" />
            Cetak PDF
          </Button>
        </div>
      </div>

      {/* Area Tampilan & Cetak Laporan Terisolasi */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={5} />
          </div>
        ) : (
          <div ref={printAreaRef} className="p-6">
            {/* Header Laporan untuk Print View */}
            <div className="header-info block">
              <h2>Laporan Rekapitulasi Usaha bilas.in</h2>
              <div>Periode: <strong>{report.period}</strong></div>
              <div>Dicetak pada: {formatTanggal(new Date().toISOString(), true)}</div>
            </div>

            {/* Kotak Ringkasan Neraca */}
            <div className="summary-box my-4">
              <div className="summary-item">
                <div className="summary-label">Total Pemasukan</div>
                <div className="summary-val text-green">{formatRupiah(report.totalIncome)}</div>
              </div>
              <div className="summary-item border-x border-slate-200 px-6">
                <div className="summary-label">Total Pengeluaran</div>
                <div className="summary-val text-red">{formatRupiah(report.totalExpense)}</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">Profit Bersih</div>
                <div className="summary-val text-indigo">{formatRupiah(report.netProfit)}</div>
              </div>
            </div>

            {/* Tabel Butir Transaksi */}
            <div className="mt-4">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                Rincian Riwayat Transaksi ({report.items.length} butir)
              </div>

              {report.items.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground border border-dashed rounded-xl">
                  Tidak ada transaksi tercatat pada periode ini.
                </div>
              ) : (
                <table className="text-xs">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Keterangan Transaksi</th>
                      <th>Kategori</th>
                      <th className="text-right">Kas Masuk</th>
                      <th className="text-right">Kas Keluar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.items.map((item) => (
                      <tr key={item.id}>
                        <td className="whitespace-nowrap text-slate-500">
                          {formatTanggal(item.date, true)}
                        </td>
                        <td className="font-medium text-slate-900">{item.description}</td>
                        <td className="capitalize text-slate-500">{item.category || '-'}</td>
                        <td className="text-right font-semibold text-emerald-600">
                          {item.type === 'income' ? formatRupiah(item.amount) : '-'}
                        </td>
                        <td className="text-right font-semibold text-rose-600">
                          {item.type === 'expense' ? formatRupiah(item.amount) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
