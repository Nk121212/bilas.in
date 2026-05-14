import { create } from 'zustand';
import { type Order, type OrderStatus } from '@/types/schemas';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  searchQuery: string;
  statusFilter: string;
  selectedOrderForInvoice: Order | null;
  isFormModalOpen: boolean;
  isInvoiceModalOpen: boolean;
  setOrders: (orders: Order[]) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string) => void;
  setSelectedOrderForInvoice: (order: Order | null) => void;
  setFormModalOpen: (isOpen: boolean) => void;
  setInvoiceModalOpen: (isOpen: boolean) => void;
  optimisticUpdateStatus: (id: string, status: OrderStatus) => void;
  optimisticDeleteOrder: (id: string) => void;
  optimisticAddOrder: (order: Order) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  isLoading: true,
  searchQuery: '',
  statusFilter: 'all',
  selectedOrderForInvoice: null,
  isFormModalOpen: false,
  isInvoiceModalOpen: false,
  setOrders: (orders) => set({ orders, isLoading: false }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setSelectedOrderForInvoice: (selectedOrderForInvoice) =>
    set({ selectedOrderForInvoice, isInvoiceModalOpen: !!selectedOrderForInvoice }),
  setFormModalOpen: (isFormModalOpen) => set({ isFormModalOpen }),
  setInvoiceModalOpen: (isInvoiceModalOpen) => set({ isInvoiceModalOpen }),
  optimisticUpdateStatus: (id, status) =>
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    })),
  optimisticDeleteOrder: (id) =>
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== id),
    })),
  optimisticAddOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders],
    })),
}));
