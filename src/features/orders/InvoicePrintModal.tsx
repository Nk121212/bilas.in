'use client';

import React, { useRef } from 'react';
import { type Order } from '@/types/schemas';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useOrderStore } from '@/stores/useOrderStore';
import { formatRupiah, formatTanggal } from '@/utils/formatters';
import { Printer } from 'lucide-react';

export const InvoicePrintModal: React.FC = () => {
  const { isInvoiceModalOpen, selectedOrderForInvoice, setInvoiceModalOpen } = useOrderStore();
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!selectedOrderForInvoice) {
    return null;
  }

  const order = selectedOrderForInvoice;

  const handlePrint = () => {
    // Simulasi mode cetak dengan membuka jendela pop-up/memicu print browser
    const printContent = receiptRef.current?.innerHTML;
    if (!printContent) return;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Struk Thermal - ${order.invoiceCode}</title>
          <style>
            @media print {
              @page { margin: 0; }
              body { margin: 0.5cm; }
            }
            body {
              font-family: 'Courier New', Courier, monospace;
              width: 58mm; /* Ukuran printer thermal standar */
              font-size: 12px;
              line-height: 1.2;
              color: #000;
              margin: 0 auto;
            }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .font-bold { font-weight: bold; }
            .border-b { border-bottom: 1px dashed #000; padding-bottom: 4px; margin-bottom: 4px; }
            .flex-between { display: flex; justify-content: space-between; }
            .mt-2 { margin-top: 8px; }
            .text-xs { font-size: 10px; }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Modal
      isOpen={isInvoiceModalOpen}
      onClose={() => setInvoiceModalOpen(false)}
      title="Pratinjau Struk Thermal (58mm)"
      maxWidth="sm"
    >
      <div className="flex flex-col items-center">
        {/* Render area terisolasi khusus simulasi struk thermal */}
        <div
          ref={receiptRef}
          className="w-[58mm] bg-white text-black p-3 border border-gray-300 shadow-sm font-mono text-xs select-text mx-auto"
        >
          <div className="text-center font-bold text-sm border-b">
            BILAS.IN LAUNDRY
          </div>
          <div className="text-center text-[10px] border-b">
            Jl. Sudirman No. 88, Jaksel<br />
            Telp: 081234567890
          </div>

          <div className="mt-2">
            <div>No   : {order.invoiceCode}</div>
            <div>Cust : {order.customerName}</div>
            <div>Tgl  : {formatTanggal(order.entryDate)}</div>
          </div>

          <div className="border-b mt-2"></div>

          <div className="mt-1">
            <div className="font-bold">{order.laundryType}</div>
            <div className="flex-between text-[11px]">
              <span>{order.weight} Kg x {order.pricePerKg}</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
          </div>

          <div className="border-b mt-2"></div>

          <div className="flex-between font-bold text-xs mt-1">
            <span>TOTAL</span>
            <span>{formatRupiah(order.subtotal)}</span>
          </div>

          <div className="mt-2 text-[10px]">
            <div>Status: <span className="uppercase font-bold">{order.status}</span></div>
            <div>Selesai: {formatTanggal(order.estimatedCompletion)}</div>
            {order.notes && <div>Catatan: {order.notes}</div>}
          </div>

          <div className="border-b mt-2"></div>

          <div className="text-center text-[9px] mt-2">
            Terima kasih atas kunjungan Anda.<br />
            Struk dicetak otomatis oleh bilas.in
          </div>
        </div>

        {/* Tombol Kontrol */}
        <div className="w-full flex items-center justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="ghost" size="sm" onClick={() => setInvoiceModalOpen(false)}>
            Tutup
          </Button>
          <Button size="sm" className="gap-2" onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            Cetak Thermal
          </Button>
        </div>
      </div>
    </Modal>
  );
};
