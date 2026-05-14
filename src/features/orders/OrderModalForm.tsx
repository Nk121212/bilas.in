'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { OrderSchema, type Order, type ServicePackage } from '@/types/schemas';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useOrderStore } from '@/stores/useOrderStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatRupiah } from '@/utils/formatters';

const FormSchema = OrderSchema.omit({ id: true, invoiceCode: true, entryDate: true });
type FormValues = z.infer<typeof FormSchema>;

// Standar tarif bawaan jika API sedang dimuat atau gagal
const FALLBACK_SERVICES: ServicePackage[] = [
  { id: 'srv_1', name: 'Cuci Setrika', price: 8000, unit: 'kg', isActive: true },
  { id: 'srv_2', name: 'Cuci Kering', price: 6000, unit: 'kg', isActive: true },
  { id: 'srv_3', name: 'Setrika Saja', price: 5000, unit: 'kg', isActive: true },
  { id: 'srv_4', name: 'Dry Clean Premium', price: 25000, unit: 'pc', isActive: true },
];

export const OrderModalForm: React.FC = () => {
  const { isFormModalOpen, setFormModalOpen, optimisticAddOrder } = useOrderStore();
  const { user } = useAuthStore();
  const [services, setServices] = useState<ServicePackage[]>(FALLBACK_SERVICES);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      address: '',
      laundryType: 'Cuci Setrika',
      weight: 1,
      pricePerKg: 8000,
      subtotal: 8000,
      status: 'diterima',
      estimatedCompletion: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      notes: '',
    },
  });

  // Ambil daftar paket dinamis aktif dari server saat modal dibuka
  useEffect(() => {
    async function fetchDynamicServices() {
      try {
        const res = await fetch('/api/settings/services');
        const result = await res.json();
        if (res.ok && result.success) {
          const allServices = result.data as ServicePackage[];
          const activeOnly = allServices.filter((s) => s.isActive);
          if (activeOnly.length > 0) {
            setServices(activeOnly);
          }
        }
      } catch {
        // Abaikan jika offline, tetap gunakan fallback bawaan
      }
    }

    if (isFormModalOpen) {
      fetchDynamicServices();
    }
  }, [isFormModalOpen]);

  const watchLaundryType = watch('laundryType');
  const watchWeight = watch('weight');
  const watchPricePerKg = watch('pricePerKg');

  // Cari tahu objek layanan yang sedang dipilih
  const currentServiceObj = services.find((s) => s.name === watchLaundryType) || services[0];

  // Auto set harga per satuan saat tipe laundry diganti
  useEffect(() => {
    if (currentServiceObj) {
      setValue('pricePerKg', currentServiceObj.price, { shouldValidate: true });
    }
  }, [watchLaundryType, currentServiceObj, setValue]);

  // Auto hitung subtotal saat berat/qty atau harga berubah
  useEffect(() => {
    const weightVal = Number(watchWeight) || 0;
    const priceVal = Number(watchPricePerKg) || 0;
    setValue('subtotal', weightVal * priceVal, { shouldValidate: true });
  }, [watchWeight, watchPricePerKg, setValue]);

  const onSubmit = async (data: FormValues) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          currentUser: user ? `${user.name} (${user.role})` : 'Staf Kasir',
        }),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        optimisticAddOrder(result.data as Order);
        reset();
        setFormModalOpen(false);
      } else {
        alert(result.message || 'Gagal menyimpan order');
      }
    } catch {
      alert('Koneksi terputus. Gagal membuat order.');
    }
  };

  // Peta opsi dropdown dari paket layanan aktif
  const tipeOptions = services.map((s) => ({
    label: `${s.name} (${formatRupiah(s.price)}/${s.unit})`,
    value: s.name,
  }));

  const statusOptions = [
    { label: 'Diterima (Baru Masuk)', value: 'diterima' },
    { label: 'Sedang Dicuci', value: 'dicuci' },
    { label: 'Sedang Dikeringkan', value: 'dikeringkan' },
    { label: 'Sedang Disetrika', value: 'disetrika' },
    { label: 'Selesai (Siap Diambil)', value: 'selesai' },
    { label: 'Sudah Diambil Pelanggan', value: 'diambil' },
  ];

  const unitLabel = currentServiceObj?.unit === 'pc' ? 'Jumlah (Pc)' : 'Berat (Kg)';
  const tarifLabel = currentServiceObj?.unit === 'pc' ? 'Tarif / Pc' : 'Tarif / Kg';

  return (
    <Modal
      isOpen={isFormModalOpen}
      onClose={() => setFormModalOpen(false)}
      title="Buat Order Laundry Baru"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Nama Pelanggan *</label>
            <Input placeholder="Budi Santoso" error={errors.customerName?.message} {...register('customerName')} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Nomor WhatsApp *</label>
            <Input placeholder="08123456789" error={errors.phone?.message} {...register('phone')} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">Alamat (Opsional)</label>
          <Input placeholder="Jl. Sudirman No. 12" error={errors.address?.message} {...register('address')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Layanan Laundry *</label>
            <Select options={tipeOptions} error={errors.laundryType?.message} {...register('laundryType')} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Status Awal *</label>
            <Select options={statusOptions} error={errors.status?.message} {...register('status')} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3 rounded-xl bg-muted/40 border border-border">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">{unitLabel}</label>
            <Input
              type="number"
              step="0.1"
              min="0.1"
              error={errors.weight?.message}
              {...register('weight', { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">{tarifLabel}</label>
            <Input
              type="number"
              error={errors.pricePerKg?.message}
              {...register('pricePerKg', { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-primary mb-1">Total Biaya</label>
            <div className="h-10 flex items-center px-3 rounded-xl bg-background border border-border font-bold text-sm text-primary">
              {formatRupiah(watch('subtotal') || 0)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Estimasi Selesai *</label>
            <Input
              type="datetime-local"
              error={errors.estimatedCompletion?.message}
              {...register('estimatedCompletion')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Catatan Tambahan</label>
            <Input placeholder="Pewangi ekstra / Jangan dilipat" error={errors.notes?.message} {...register('notes')} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="ghost" onClick={() => setFormModalOpen(false)}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Simpan Order
          </Button>
        </div>
      </form>
    </Modal>
  );
};
