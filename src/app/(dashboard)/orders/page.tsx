import React from 'react';
import { OrderList } from '@/features/orders/OrderList';
import { OrderModalForm } from '@/features/orders/OrderModalForm';
import { InvoicePrintModal } from '@/features/orders/InvoicePrintModal';

export const dynamic = 'force-dynamic';

export default function OrdersPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* Title / Description */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Manajemen Pesanan</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Kelola alur kerja operasional dari penerimaan hingga penjemputan cucian.
        </p>
      </div>

      {/* Main Order List Table UI */}
      <OrderList />

      {/* Hidden/Pop-up Form & Cetak Modals */}
      <OrderModalForm />
      <InvoicePrintModal />
    </div>
  );
}
