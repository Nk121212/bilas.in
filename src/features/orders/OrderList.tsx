'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  getPaginationRowModel, 
  getFilteredRowModel,
  flexRender, 
  type ColumnDef 
} from '@tanstack/react-table';
import { type Order, type OrderStatus } from '@/types/schemas';
import { useOrderStore } from '@/stores/useOrderStore';
import { formatRupiah, formatTanggal } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { Search, Printer, Trash2, ChevronLeft, ChevronRight, RefreshCw, Shirt } from 'lucide-react';

export const OrderList: React.FC = () => {
  const {
    orders,
    isLoading,
    searchQuery,
    statusFilter,
    setOrders,
    setSearchQuery,
    setStatusFilter,
    setSelectedOrderForInvoice,
    setFormModalOpen,
    optimisticUpdateStatus,
    optimisticDeleteOrder,
  } = useOrderStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fungsi muat data dari server
  const fetchOrders = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/orders');
      const result = await res.json();
      if (res.ok && result.success) {
        setOrders(result.data as Order[]);
      }
    } catch {
      console.error('Gagal mengambil daftar order dari server.');
    } finally {
      setIsRefreshing(false);
    }
  }, [setOrders]);

  // Muat pertama kali
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Simulasi Debounced Search
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 300);
    return () => clearTimeout(handler);
  }, [localSearch, setSearchQuery]);

  // Mutator Perubahan Status
  const handleStatusChange = async (id: string, nextStatus: OrderStatus) => {
    optimisticUpdateStatus(id, nextStatus);
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, currentUser: 'Admin Laundry' }),
      });
    } catch {
      // Jika server gagal, fetch ulang untuk sinkronisasi state
      fetchOrders();
    }
  };

  // Mutator Hapus Order
  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus order ini secara permanen?')) return;

    optimisticDeleteOrder(id);
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUser: 'Admin Laundry' }),
      });
    } catch {
      fetchOrders();
    }
  };

  // Pilihan warna lencana status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'diterima':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'dicuci':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'dikeringkan':
      case 'disetrika':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'selesai':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'diambil':
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      default:
        return 'bg-muted text-muted-foreground border-transparent';
    }
  };

  // Filter Data Gabungan (Pencarian teks & status)
  const filteredData = useMemo(() => {
    return orders.filter((o) => {
      const matchQuery =
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.invoiceCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.laundryType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = statusFilter === 'all' || o.status === statusFilter;

      return matchQuery && matchStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  // Definisi Kolom TanStack Table
  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        accessorKey: 'invoiceCode',
        header: 'Nomor Faktur',
        cell: ({ row }) => (
          <span className="font-mono font-bold text-xs text-foreground">
            {row.original.invoiceCode}
          </span>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Pelanggan',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">{row.original.customerName}</span>
            <span className="text-[10px] text-muted-foreground">{row.original.phone}</span>
          </div>
        ),
      },
      {
        accessorKey: 'laundryType',
        header: 'Layanan',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="text-xs font-medium">{row.original.laundryType}</span>
            <span className="text-[10px] text-muted-foreground">
              {row.original.weight} Kg x {formatRupiah(row.original.pricePerKg)}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'subtotal',
        header: 'Total Biaya',
        cell: ({ row }) => (
          <span className="text-xs font-bold text-primary">
            {formatRupiah(row.original.subtotal)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status Operasional',
        cell: ({ row }) => {
          const order = row.original;
          return (
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
              className={`text-[11px] font-semibold px-2 py-1 rounded-lg border bg-background cursor-pointer outline-none transition-all ${getStatusBadge(
                order.status
              )}`}
            >
              <option value="diterima">Diterima</option>
              <option value="dicuci">Dicuci</option>
              <option value="dikeringkan">Dikeringkan</option>
              <option value="disetrika">Disetrika</option>
              <option value="selesai">Selesai</option>
              <option value="diambil">Diambil</option>
            </select>
          );
        },
      },
      {
        accessorKey: 'entryDate',
        header: 'Tanggal Masuk',
        cell: ({ row }) => (
          <span className="text-[11px] text-muted-foreground">
            {formatTanggal(row.original.entryDate, true)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
              onClick={() => setSelectedOrderForInvoice(row.original)}
              title="Cetak Struk Thermal"
            >
              <Printer className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              onClick={() => handleDelete(row.original.id)}
              title="Hapus Order"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-deps
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 5,
      },
    },
  });

  return (
    <div className="space-y-4">
      {/* Search, Filter, and Action Control Panel */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-card border border-border">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-xl">
          {/* Input pencarian */}
          <div className="w-full sm:w-72">
            <Input
              icon={<Search className="w-4 h-4" />}
              placeholder="Cari nama, faktur..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>

          {/* Filter Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border bg-background text-xs font-medium text-foreground outline-none cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="diterima">Diterima</option>
            <option value="dicuci">Dicuci</option>
            <option value="dikeringkan">Dikeringkan</option>
            <option value="disetrika">Disetrika</option>
            <option value="selesai">Selesai</option>
            <option value="diambil">Diambil</option>
          </select>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchOrders}
            disabled={isRefreshing}
            className="h-10"
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>

          <Button size="sm" className="h-10 gap-2 font-semibold" onClick={() => setFormModalOpen(true)}>
            Buat Order
          </Button>
        </div>
      </div>

      {/* Main Responsive Table Content */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={4} />
          </div>
        ) : filteredData.length === 0 ? (
          <EmptyState
            icon={Shirt}
            title="Tidak Ada Order Ditemukan"
            description="Belum ada pesanan yang cocok dengan kriteria filter pencarian Anda saat ini."
            actionLabel="Reset Pencarian"
            onAction={() => {
              setLocalSearch('');
              setStatusFilter('all');
            }}
          />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id} className="border-b border-border bg-muted/40">
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-muted/30 transition-colors group"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginasi TanStack Table */}
        {!isLoading && filteredData.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3.5 border-t border-border bg-muted/20 text-xs text-muted-foreground">
            <div>
              Halaman <span className="font-semibold text-foreground">{table.getState().pagination.pageIndex + 1}</span> dari{' '}
              <span className="font-semibold text-foreground">{table.getPageCount()}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Selanjutnya
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
