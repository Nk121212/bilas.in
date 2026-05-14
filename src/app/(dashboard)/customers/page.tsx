import React from 'react';
import { CustomerService } from '@/services/customerService';
import { CustomerList } from '@/features/customers/CustomerList';

export const dynamic = 'force-dynamic';

export default async function CustomersPage() {
  const customers = await CustomerService.getCustomers();
  const analytics = await CustomerService.getCustomerAnalytics();

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Manajemen Pelanggan</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Daftar direktori kontak klien, volume frekuensi pesanan, dan peringkat loyalitas pelanggan.
        </p>
      </div>

      <CustomerList initialCustomers={customers} analytics={analytics} />
    </div>
  );
}
