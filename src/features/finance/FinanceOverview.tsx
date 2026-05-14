'use client';

import React from 'react';
import { type FinanceSummary } from '@/services/financeService';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatRupiah, formatTanggal } from '@/utils/formatters';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface FinanceOverviewProps {
  summary: FinanceSummary;
}

const KATEGORI_WARNA: Record<string, string> = {
  listrik: '#eab308', // amber
  air: '#06b6d4',     // cyan
  sabun: '#ec4899',   // pink
  gaji: '#8b5cf6',    // purple
  maintenance: '#f97316', // orange
  transport: '#10b981', // emerald
  lainnya: '#6b7280', // gray
};

export const FinanceOverview: React.FC<FinanceOverviewProps> = ({ summary }) => {
  // Hanya ambil kategori yang memiliki nilai pengeluaran untuk diagram pie
  const pieData = summary.categoryBreakdown.filter((c) => c.amount > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom 1: Distribusi Breakdown Kategori (Pie Chart) */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground mb-1">Distribusi Pengeluaran</h3>
          <span className="text-xs text-muted-foreground block mb-4">
            Komposisi beban biaya operasional
          </span>

          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-xs text-muted-foreground">
              Belum ada pencatatan pengeluaran.
            </div>
          ) : (
            <div className="h-48 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-2 rounded-lg bg-popover text-popover-foreground text-xs font-semibold shadow-md border border-border">
                            <span className="capitalize">{data.category}</span>:{' '}
                            <span className="text-destructive">{formatRupiah(data.amount)}</span> ({data.percentage}%)
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Pie
                    data={pieData}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.category} fill={KATEGORI_WARNA[entry.category] || '#6b7280'} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Central donut info */}
              <div className="absolute flex flex-col items-center pointer-events-none text-center">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">Total Keluar</span>
                <span className="text-xs font-bold text-foreground mt-0.5">
                  {formatRupiah(summary.totalExpense)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Legend Daftar Breakdown */}
        <div className="mt-4 space-y-2 pt-4 border-t border-border/60 max-h-36 overflow-y-auto pr-1">
          {summary.categoryBreakdown.map((cat) => (
            <div key={cat.category} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: KATEGORI_WARNA[cat.category] || '#6b7280' }}
                />
                <span className="capitalize font-medium text-foreground">{cat.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-muted-foreground">{formatRupiah(cat.amount)}</span>
                <span className="text-[10px] font-bold px-1 rounded bg-muted text-muted-foreground w-8 text-right">
                  {cat.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kolom 2 & 3: Riwayat Arus Kas Terkini */}
      <div className="lg:col-span-2 p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
        <h3 className="text-base font-semibold text-foreground mb-1">Riwayat Transaksi Kas</h3>
        <span className="text-xs text-muted-foreground mb-4 block">
          Catatan keluar masuk pembukuan kas yang divalidasi sistem
        </span>

        {summary.recentTransactions.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground py-8">
            Belum ada transaksi terekam.
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {summary.recentTransactions.map((trx) => (
              <div
                key={trx.id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/30 transition-colors border border-border/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      trx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'
                    }`}
                  >
                    {trx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-foreground truncate block leading-tight">
                      {trx.description}
                    </span>
                    <span className="text-[10px] text-muted-foreground block mt-0.5">
                      {formatTanggal(trx.date, true)}
                    </span>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold flex-shrink-0 pl-2 ${
                    trx.type === 'income' ? 'text-emerald-500' : 'text-destructive'
                  }`}
                >
                  {trx.type === 'income' ? '+' : '-'}{formatRupiah(trx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
