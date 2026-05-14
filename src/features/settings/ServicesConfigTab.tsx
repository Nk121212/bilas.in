'use client';

import React, { useState } from 'react';
import { type ServicePackage } from '@/types/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { formatRupiah } from '@/utils/formatters';
import { useAuthStore } from '@/stores/useAuthStore';
import { ArchiveConfigSection } from './ArchiveConfigSection';

export const ServicesConfigTab: React.FC<{ initialServices: ServicePackage[] }> = ({
  initialServices,
}) => {
  const [services, setServices] = useState<ServicePackage[]>(initialServices);
  const [name, setName] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [unit, setUnit] = useState<'kg' | 'pc'>('kg');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthStore();

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || Number(price) <= 0) {
      alert('Nama paket dan harga yang valid wajib diisi.');
      return;
    }

    setIsLoading(true);
    const payload = {
      name,
      price: Number(price),
      unit,
      isActive: true,
      currentUser: user?.name || 'Owner / Manager',
    };

    try {
      const res = await fetch('/api/settings/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setServices((prev) => [...prev, result.data as ServicePackage]);
        setName('');
        setPrice('');
        setUnit('kg');
      } else {
        alert(result.message || 'Gagal menambahkan paket layanan.');
      }
    } catch {
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    // Optimistic UI update
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: nextStatus } : s)));

    try {
      await fetch(`/api/settings/services/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextStatus, currentUser: user?.name || 'Owner' }),
      });
    } catch {
      // Revert if error
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: currentStatus } : s)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus paket layanan ini?')) return;

    const original = [...services];
    setServices((prev) => prev.filter((s) => s.id !== id));

    try {
      const res = await fetch(`/api/settings/services/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUser: user?.name || 'Owner' }),
      });

      if (!res.ok) {
        setServices(original);
        alert('Gagal menghapus layanan.');
      }
    } catch {
      setServices(original);
      alert('Terjadi kesalahan jaringan.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri: Form Buat Layanan Baru */}
      <div className="p-6 rounded-3xl bg-card border border-border shadow-sm h-fit">
        <h3 className="text-sm font-bold text-foreground mb-4">Tambah Paket Layanan</h3>
        <form onSubmit={handleAddService} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Nama Layanan *</label>
            <Input
              placeholder="Contoh: Express 3 Jam"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Tarif Harga *</label>
            <Input
              type="number"
              placeholder="15000"
              value={price === '' ? '' : price}
              onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Satuan Hitung</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUnit('kg')}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  unit === 'kg'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                Per Kilogram (Kg)
              </button>
              <button
                type="button"
                onClick={() => setUnit('pc')}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  unit === 'pc'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                Per Satuan (Pc)
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full mt-2 font-bold" isLoading={isLoading}>
            <Plus className="w-4 h-4 mr-1.5" /> Simpan Layanan
          </Button>
        </form>
      </div>

      {/* Kolom Kanan: Daftar Layanan Tersedia */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="text-sm font-bold text-foreground px-1">Daftar Paket Terdaftar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {services.map((srv) => (
            <div
              key={srv.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative overflow-hidden ${
                srv.isActive
                  ? 'bg-card border-border shadow-xs'
                  : 'bg-muted/30 border-dashed border-border opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-foreground line-clamp-1">{srv.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      srv.isActive ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {srv.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-base font-extrabold text-primary">{formatRupiah(srv.price)}</span>
                  <span className="text-xs text-muted-foreground font-semibold">/ {srv.unit}</span>
                </div>
              </div>

              {/* Action toggles */}
              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => handleToggleActive(srv.id, srv.isActive)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  {srv.isActive ? (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-destructive" /> Matikan
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Aktifkan
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(srv.id)}
                  className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  title="Hapus Layanan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {services.length === 0 && (
            <div className="col-span-2 py-12 text-center text-xs text-muted-foreground border border-dashed rounded-2xl">
              Belum ada paket layanan terdaftar.
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Bagian Manajemen Arsip & Pembersihan Transaksi 3 Tahunan */}
      <ArchiveConfigSection />
    </div>
  );
};
