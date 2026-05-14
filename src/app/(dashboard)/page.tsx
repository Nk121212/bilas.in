import React from 'react';
import { DashboardService } from '@/services/dashboardService';
import { DashboardMetrics } from '@/features/dashboard/DashboardMetrics';
import { RevenueChart } from '@/features/dashboard/RevenueChart';
import { WeeklyOrdersChart } from '@/features/dashboard/WeeklyOrdersChart';
import { RecentActivity } from '@/features/dashboard/RecentActivity';
import Link from 'next/link';
import { PlusCircle, FileText, ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  // Ambil summary via Service Layer secara langsung pada Server Component
  const summary = await DashboardService.getSummary();

  return (
    <div className="space-y-8 pb-12">
      {/* Title & Quick Greeting Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Ringkasan Usaha</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Pantau metrik finansial dan operasional laundry secara real-time.
          </p>
        </div>

        {/* Quick Action Links */}
        <div className="flex items-center gap-3">
          <Link
            href="/orders?action=new"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Order Baru
          </Link>
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-all"
          >
            <FileText className="w-4 h-4" />
            Laporan
          </Link>
        </div>
      </div>

      {/* 1. Kumpulan Stat Cards */}
      <DashboardMetrics summary={summary} />

      {/* 2. Visualisasi Grafik (Revenue & Volume Order) */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <div className="lg:col-span-4">
          <RevenueChart data={summary.revenueChartData} />
        </div>
        <div className="lg:col-span-3">
          <WeeklyOrdersChart data={summary.weeklyOrdersData} />
        </div>
      </div>

      {/* 3. Panel Bawah: Aktivitas Terkini & Jalan Pintas Cepat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity activities={summary.recentActivities} />
        </div>

        {/* Quick Tips / Sistem Status Info Card */}
        <div className="p-6 rounded-2xl bg-gradient-premium border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">AI-Optimized</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-primary/10 text-primary font-mono font-bold">
                v0.1.0
              </span>
            </div>
            <h4 className="text-base font-semibold text-foreground">Sistem Berjalan Mulus</h4>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Arsitektur JSON storage Anda terproteksi adapter fallback otomatis di Vercel. Siap ditingkatkan ke PostgreSQL kapan pun bisnis Anda membutuhkan skalabilitas tinggi.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-border/40 flex items-center justify-between text-xs text-foreground font-medium">
            <span>Panduan Migrasi SQL</span>
            <Link href="/reports" className="text-primary hover:underline inline-flex items-center gap-1">
              Lihat Docs <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
