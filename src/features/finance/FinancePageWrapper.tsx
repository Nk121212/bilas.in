'use client';

import React, { useState } from 'react';
import { type FinanceSummary } from '@/services/financeService';
import { StatCard } from '@/components/shared/StatCard';
import { FinanceOverview } from '@/features/finance/FinanceOverview';
import { FinanceModalForm } from '@/features/finance/FinanceModalForm';
import { formatRupiah } from '@/utils/formatters';
import { WalletCards, TrendingUp, TrendingDown, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const FinancePageWrapper: React.FC<{ summary: FinanceSummary }> = ({ summary }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Manajemen Keuangan</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Rekap pembukuan masuk/keluar, proporsi pengeluaran, dan margin laba kotor.
          </p>
        </div>

        <Button size="sm" className="gap-2 h-10 font-semibold self-start sm:self-auto" onClick={() => setIsModalOpen(true)}>
          <PlusCircle className="w-4 h-4" />
          Catat Kas Manual
        </Button>
      </div>

      {/* Rangkuman Metrik Atas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="Total Pemasukan"
          value={formatRupiah(summary.totalIncome)}
          icon={TrendingUp}
          subtitle="Akumulasi seluruh transaksi"
          index={0}
        />
        <StatCard
          title="Total Pengeluaran"
          value={formatRupiah(summary.totalExpense)}
          icon={TrendingDown}
          subtitle="Beban biaya operasional"
          index={1}
        />
        <StatCard
          title="Laba Bersih (Profit)"
          value={formatRupiah(summary.netProfit)}
          icon={WalletCards}
          trend={{ value: 'Stabil', isPositive: summary.netProfit >= 0 }}
          subtitle="Pemasukan dikurangi beban"
          index={2}
        />
      </div>

      {/* Detail Analitik Kategori & Daftar Transaksi Terakhir */}
      <FinanceOverview summary={summary} />

      {/* Modal Input Kas */}
      <FinanceModalForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};
