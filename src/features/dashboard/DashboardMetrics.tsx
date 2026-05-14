'use client';

import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, CheckCircle } from 'lucide-react';
import { StatCard } from '@/components/shared/StatCard';
import { formatRupiah } from '@/utils/formatters';
import { type DashboardSummary } from '@/services/dashboardService';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';

interface DashboardMetricsProps {
  summary: DashboardSummary | null;
  isLoading?: boolean;
}

export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({ summary, isLoading }) => {
  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="Pemasukan Hari Ini"
        value={formatRupiah(summary.incomeToday)}
        icon={TrendingUp}
        trend={{ value: '12.5%', isPositive: true }}
        subtitle="vs kemarin"
        index={0}
      />
      <StatCard
        title="Pengeluaran Hari Ini"
        value={formatRupiah(summary.expenseToday)}
        icon={TrendingDown}
        subtitle="Batas aman harian"
        index={1}
      />
      <StatCard
        title="Total Profit Bersih"
        value={formatRupiah(summary.profit)}
        icon={DollarSign}
        trend={{ value: '8.3%', isPositive: true }}
        subtitle="Akumulasi bulan ini"
        index={2}
      />
      <StatCard
        title="Order Aktif / Selesai"
        value={`${summary.activeOrdersCount} / ${summary.completedOrdersCount}`}
        icon={ShoppingBag}
        subtitle="Menunggu proses penjemputan"
        index={3}
      />
    </div>
  );
};
