'use client';

import React, { useState, useMemo } from 'react';
import { type Customer } from '@/types/schemas';
import { Input } from '@/components/ui/Input';
import { formatRupiah, formatTanggal } from '@/utils/formatters';
import { Search, Users, Award, ShieldCheck } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';

interface CustomerListProps {
  initialCustomers: Customer[];
  analytics: {
    totalCustomers: number;
    averageSpending: number;
    loyalCustomers: Customer[];
  };
}

export const CustomerList: React.FC<CustomerListProps> = ({ initialCustomers, analytics }) => {
  const [search, setSearch] = useState('');

  // Saring data berdasarkan nama atau nomor HP
  const filteredCustomers = useMemo(() => {
    return initialCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );
  }, [initialCustomers, search]);

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Rangkuman Loyalitas Klien */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1">
              Basis Pelanggan
            </span>
            <span className="text-3xl font-bold text-foreground">
              {analytics.totalCustomers}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
            <Users className="w-4 h-4 text-primary" />
            <span>Terdaftar di dalam Edge JSON Storage</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1">
              Rata-Rata Transaksi
            </span>
            <span className="text-3xl font-bold text-primary">
              {formatRupiah(analytics.averageSpending)}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Tingkat konversi sehat</span>
          </div>
        </div>

        {/* Top Loyal Spotlight */}
        <div className="p-6 rounded-2xl bg-gradient-premium border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Top Loyalitas</span>
              <Award className="w-4 h-4 text-amber-500 animate-bounce" />
            </div>
            {analytics.loyalCustomers[0] ? (
              <>
                <span className="text-lg font-bold text-foreground block truncate">
                  {analytics.loyalCustomers[0].name}
                </span>
                <span className="text-xs text-muted-foreground block mt-0.5">
                  {analytics.loyalCustomers[0].totalOrders}x order • {formatRupiah(analytics.loyalCustomers[0].totalSpending)}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">Belum ada pemenang loyalitas</span>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-border/30 text-[11px] text-muted-foreground">
            Pelanggan VIP diutamakan untuk promo masa depan.
          </div>
        </div>
      </div>

      {/* 2. Daftar Klien dengan Filter Pencarian */}
      <div className="p-4 rounded-2xl bg-card border border-border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80">
          <Input
            icon={<Search className="w-4 h-4" />}
            placeholder="Cari nama atau nomor WhatsApp..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-xs text-muted-foreground self-end sm:self-center">
          Menampilkan <span className="font-semibold text-foreground">{filteredCustomers.length}</span> klien
        </span>
      </div>

      {/* Tabel Klien */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        {filteredCustomers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Pelanggan Tidak Ditemukan"
            description="Tidak ada profil pelanggan yang sesuai dengan kueri pencarian Anda."
            actionLabel={search ? "Hapus Filter" : undefined}
            onAction={search ? () => setSearch('') : undefined}
          />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Peringkat VIP
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Informasi Pelanggan
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Volume Pesanan
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Total Pengeluaran
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Bergabung Sejak
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredCustomers.map((cust, idx) => {
                  const isTop3 = idx < 3;
                  return (
                    <tr key={cust.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold ${
                            idx === 0
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              : idx === 1
                              ? 'bg-slate-400/10 text-slate-400 border border-slate-400/20'
                              : idx === 2
                              ? 'bg-amber-700/10 text-amber-600 border border-amber-700/20'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        {isTop3 && <span className="ml-2 text-[10px] font-bold text-primary uppercase">VIP</span>}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-xs text-foreground block">{cust.name}</span>
                        <span className="text-[10px] text-muted-foreground block">{cust.phone}</span>
                        {cust.address && <span className="text-[10px] text-muted-foreground block truncate max-w-xs">{cust.address}</span>}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-medium">{cust.totalOrders}x transaksi</span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-primary">
                          {formatRupiah(cust.totalSpending)}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-xs text-muted-foreground">
                        {formatTanggal(cust.joinedDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
