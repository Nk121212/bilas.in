'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useRouter } from 'next/navigation';

const FormSchema = z.object({
  type: z.enum(['income', 'expense']),
  description: z.string().min(1, 'Deskripsi wajib diisi'),
  amount: z.number().positive('Jumlah harus di atas 0'),
  category: z.enum(['listrik', 'air', 'sabun', 'gaji', 'maintenance', 'transport', 'lainnya']).optional(),
});

type FormValues = z.infer<typeof FormSchema>;

export const FinanceModalForm: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      type: 'income',
      description: '',
      amount: 50000,
      category: 'lainnya',
    },
  });

  const watchType = watch('type');

  const onSubmit = async (data: FormValues) => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, currentUser: 'Admin Laundry' }),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        reset();
        onClose();
        router.refresh(); // Refresh halaman agar data terbaru langsung terekam di analitik
      } else {
        setErrorMsg(result.message || 'Gagal menyimpan pencatatan kas');
      }
    } catch {
      setErrorMsg('Koneksi terputus. Gagal menyimpan.');
    }
  };

  const typeOptions = [
    { label: 'Kas Masuk (Pemasukan Manual)', value: 'income' },
    { label: 'Kas Keluar (Pengeluaran Operasional)', value: 'expense' },
  ];

  const categoryOptions = [
    { label: 'Biaya Listrik', value: 'listrik' },
    { label: 'Biaya Air', value: 'air' },
    { label: 'Sabun, Deterjen & Softener', value: 'sabun' },
    { label: 'Gaji Pegawai / Staf', value: 'gaji' },
    { label: 'Perawatan Mesin (Maintenance)', value: 'maintenance' },
    { label: 'Transportasi & Penjemputan', value: 'transport' },
    { label: 'Lainnya', value: 'lainnya' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Pencatatan Arus Kas Manual" maxWidth="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMsg && (
          <div className="p-2 rounded-lg bg-destructive/10 text-destructive text-xs font-semibold text-center">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">Tipe Mutasi *</label>
          <Select options={typeOptions} {...register('type')} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">Sumber / Keterangan *</label>
          <Input placeholder="Penjualan parfum / Tagihan air" error={errors.description?.message} {...register('description')} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">Jumlah Nominal (Rp) *</label>
          <Input
            type="number"
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />
        </div>

        {watchType === 'expense' && (
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Kategori Pengeluaran *</label>
            <Select options={categoryOptions} error={errors.category?.message} {...register('category')} />
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Catat Mutasi
          </Button>
        </div>
      </form>
    </Modal>
  );
};
