'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Archive, Download, Calendar, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export const ArchiveConfigSection: React.FC = () => {
  const router = useRouter();
  const { user } = useAuthStore();
  const [startDate, setStartDate] = useState('2026-01-01');
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingDate, setIsSavingDate] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Ambil tanggal jangkar awal dari server
  useEffect(() => {
    async function fetchSystemDate() {
      try {
        const res = await fetch('/api/settings/system');
        const result = await res.json();
        if (res.ok && result.success && result.data?.archiveStartDate) {
          setStartDate(result.data.archiveStartDate);
          setIsReady(true);
        }
      } catch {
        // Abaikan jika offline
        setIsReady(true);
      }
    }
    fetchSystemDate();
  }, []);

  // Hitung selisih waktu secara reaktif
  const anchorTime = new Date(startDate || '2026-01-01').getTime();
  const nowTime = Date.now();
  const diffDays = Math.max(0, Math.floor((nowTime - anchorTime) / (1000 * 60 * 60 * 24)));
  
  // Asumsi 3 tahun = 3 * 365 hari = 1095 hari
  const TARGET_DAYS = 1095;
  const isDue = diffDays >= TARGET_DAYS;
  const remainingDays = Math.max(0, TARGET_DAYS - diffDays);

  const handleUpdateStartDate = async () => {
    if (!user || user.role !== 'owner') {
      alert('Hanya akun Pemilik (Owner) yang diizinkan untuk mengubah tanggal jangkar siklus.');
      return;
    }

    setIsSavingDate(true);
    try {
      const res = await fetch('/api/settings/system', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          archiveStartDate: startDate,
          currentUser: user?.name || 'Owner',
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        alert('Tanggal awal siklus arsip berhasil dimutakhirkan.');
        router.refresh();
      } else {
        alert(result.message || 'Gagal menyimpan tanggal.');
      }
    } catch {
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setIsSavingDate(false);
    }
  };

  const handleBackupAndArchive = async () => {
    // Proteksi di sisi klien: Hanya owner yang boleh melakukan pengosongan
    if (user?.role !== 'owner') {
      alert('Akses Ditolak: Fitur pengosongan dan unduhan arsip transaksi masif hanya dapat diakses oleh Pemilik (Owner).');
      return;
    }

    const warningMsg = isDue
      ? 'PERINGATAN SIKLUS 3 TAHUN TERCAPAI:\nTindakan ini akan mengunduh salinan cadangan lengkap lalu MENGHAPUS/MENGOSONGKAN seluruh data pesanan dan log keuangan aktif di aplikasi! Lanjutkan?'
      : 'Siklus umur data belum mencapai 3 tahun. Sistem hanya akan mengunduh salinan cadangan murni tanpa mengosongkan data transaksi di aplikasi. Lanjutkan?';

    if (!confirm(warningMsg)) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/settings/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUser: user?.name || 'Owner' }),
      });

      const result = await res.json();
      
      // Unduh file snapshot jika ada
      if (result.snapshot) {
        const jsonString = JSON.stringify(result.snapshot, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `arsip_transaksi_3tahunan_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      // Tampilkan notifikasi status
      alert(result.message);

      // Jika berhasil reset, muat ulang halaman agar dasbor langsung menunjukkan angka nol
      if (result.success) {
        window.location.reload();
      }
    } catch {
      alert('Koneksi terputus saat mencoba mengeksekusi siklus arsip.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isReady) return null;

  return (
    <div className="p-6 rounded-3xl bg-card border border-border shadow-sm space-y-5 max-w-2xl">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-primary/10 text-primary flex-shrink-0 mt-0.5">
          <Archive className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">Siklus Arsip & Pembersihan Data (3 Tahunan)</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Sistem dirancang untuk melakukan pemutakhiran penyimpanan jangka panjang. Setelah umur transaksi mencapai 3 tahun, Anda dapat mengunduh bundel arsip sekaligus mengosongkan beban penyimpanan aktif.
          </p>
        </div>
      </div>

      {/* Box Indikator Umur Data */}
      <div className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
        isDue 
          ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400' 
          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
      }`}>
        <div className="flex items-center gap-3">
          {isDue ? (
            <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 animate-bounce" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          )}
          <div>
            <span className="text-xs font-bold block uppercase tracking-wider">
              {isDue ? 'Jatuh Tempo Arsip Tercapai!' : 'Status Transaksi: Masa Aktif'}
            </span>
            <span className="text-xs font-medium text-muted-foreground mt-0.5 block">
              Umur Data: <strong className="text-foreground">{diffDays} hari</strong> dari total siklus 1.095 hari.
            </span>
          </div>
        </div>

        <div className="text-right sm:text-right w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0 border-border/60">
          <span className="text-[10px] text-muted-foreground block font-semibold uppercase tracking-wider">
            {isDue ? 'Tindakan:' : 'Sisa Waktu:'}
          </span>
          <span className="text-sm font-extrabold font-mono">
            {isDue ? 'Siap Reset' : `${remainingDays} Hari`}
          </span>
        </div>
      </div>

      {/* Pengaturan Tanggal Jangkar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 border-t border-border">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-foreground mb-1">
            Tanggal Awal Jangkar Siklus
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="pl-9"
            />
          </div>
          <span className="text-[10px] text-muted-foreground block mt-1 italic">
            * Tips: Ubah ke tahun lampau (misal: 2022) untuk menguji simulasi reset 3 tahun.
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={isSavingDate}
          onClick={handleUpdateStartDate}
          className="h-10 font-bold text-xs"
        >
          Simpan Tanggal
        </Button>
      </div>

      {/* Tombol Utama Eksekusi */}
      <Button
        type="button"
        size="lg"
        isLoading={isLoading}
        onClick={handleBackupAndArchive}
        className={`w-full font-extrabold text-xs py-4 rounded-xl shadow-md transition-all ${
          isDue 
            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20' 
            : 'bg-primary hover:bg-primary/90 text-primary-foreground'
        }`}
      >
        <Download className="w-4 h-4 mr-2 flex-shrink-0" />
        {isDue ? 'Arsip, Unduh Salinan, & Kosongkan Transaksi' : 'Unduh Salinan Cadangan Data Transaksi'}
      </Button>
    </div>
  );
};
