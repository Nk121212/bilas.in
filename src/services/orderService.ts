import { readJson, writeJson } from '@/repositories/storageAdapter';
import { z } from 'zod';
import { 
  OrderSchema, 
  type Order, 
  type OrderStatus, 
  CustomerSchema, 
  IncomeSchema, 
  LogSchema 
} from '@/types/schemas';

export class OrderService {
  /**
   * Mengambil semua daftar order
   */
  static async getOrders(): Promise<Order[]> {
    const orders = await readJson('orders.json', z.array(OrderSchema));
    // Urutkan berdasarkan tanggal terbaru
    return orders.sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());
  }

  /**
   * Membuat order baru beserta otomatisasi sinkronisasi data pelanggan,
   * pencatatan log aktivitas, dan auto-income.
   */
  static async createOrder(orderData: Omit<Order, 'id' | 'invoiceCode' | 'entryDate'>, currentUser: string): Promise<Order> {
    const orders = await readJson('orders.json', z.array(OrderSchema));
    const customers = await readJson('customers.json', z.array(CustomerSchema));
    const logs = await readJson('logs.json', z.array(LogSchema));

    // 1. Pembuatan ID & auto-generated Invoice Code
    const id = `ord_${Date.now()}`;
    const datePrefix = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8);
    const count = orders.length + 1;
    const invoiceCode = `INV-${datePrefix}-${String(count).padStart(3, '0')}`;
    const entryDate = new Date().toISOString();

    const newOrder: Order = {
      id,
      invoiceCode,
      entryDate,
      ...orderData,
    };

    orders.push(newOrder);
    await writeJson('orders.json', orders, z.array(OrderSchema));

    // 2. Auto-sinkronisasi atau pendaftaran Pelanggan Baru
    const existingCustIndex = customers.findIndex(
      (c) => c.name.toLowerCase() === orderData.customerName.toLowerCase() || c.phone === orderData.phone
    );

    if (existingCustIndex >= 0) {
      // Update statistik customer
      customers[existingCustIndex].totalOrders += 1;
      customers[existingCustIndex].totalSpending += orderData.subtotal;
    } else {
      // Buat customer baru
      customers.push({
        id: `cust_${Date.now()}`,
        name: orderData.customerName,
        phone: orderData.phone,
        address: orderData.address || '',
        totalOrders: 1,
        totalSpending: orderData.subtotal,
        joinedDate: entryDate,
      });
    }
    await writeJson('customers.json', customers, z.array(CustomerSchema));

    // 3. Catat Log Aktivitas
    logs.push({
      id: `log_${Date.now()}`,
      action: 'Order Baru',
      details: `Order ${invoiceCode} dibuat untuk ${orderData.customerName} (${orderData.laundryType}, ${orderData.weight}kg).`,
      timestamp: entryDate,
      user: currentUser,
    });
    await writeJson('logs.json', logs, z.array(LogSchema));

    // 4. Auto-sync Income jika langsung selesai/dibayar di muka
    if (orderData.status === 'selesai' || orderData.status === 'diambil') {
      await this.syncIncomeFromOrder(newOrder);
    }

    return newOrder;
  }

  /**
   * Mengubah status order (termasuk pembaruan log aktivitas & auto income jika selesai)
   */
  static async updateOrderStatus(id: string, nextStatus: OrderStatus, currentUser: string): Promise<Order | null> {
    const orders = await readJson('orders.json', z.array(OrderSchema));
    const orderIndex = orders.findIndex((o) => o.id === id);

    if (orderIndex === -1) {
      return null;
    }

    const currentOrder = orders[orderIndex];
    const prevStatus = currentOrder.status;
    currentOrder.status = nextStatus;

    await writeJson('orders.json', orders, z.array(OrderSchema));

    // Catat Log
    const logs = await readJson('logs.json', z.array(LogSchema));
    logs.push({
      id: `log_${Date.now()}`,
      action: `Status: ${nextStatus.toUpperCase()}`,
      details: `Order ${currentOrder.invoiceCode} berubah status dari ${prevStatus} menjadi ${nextStatus}.`,
      timestamp: new Date().toISOString(),
      user: currentUser,
    });
    await writeJson('logs.json', logs, z.array(LogSchema));

    // Auto sync income jika beralih ke 'selesai' atau 'diambil'
    if ((nextStatus === 'selesai' || nextStatus === 'diambil') && prevStatus !== 'selesai' && prevStatus !== 'diambil') {
      await this.syncIncomeFromOrder(currentOrder);
    }

    return currentOrder;
  }

  /**
   * Menghapus order berdasarkan ID
   */
  static async deleteOrder(id: string, currentUser: string): Promise<boolean> {
    const orders = await readJson('orders.json', z.array(OrderSchema));
    const targetOrder = orders.find((o) => o.id === id);
    const filtered = orders.filter((o) => o.id !== id);

    if (!targetOrder || filtered.length === orders.length) {
      return false;
    }

    await writeJson('orders.json', filtered, z.array(OrderSchema));

    // Catat Log
    const logs = await readJson('logs.json', z.array(LogSchema));
    logs.push({
      id: `log_${Date.now()}`,
      action: 'Hapus Order',
      details: `Order ${targetOrder.invoiceCode} dihapus dari sistem.`,
      timestamp: new Date().toISOString(),
      user: currentUser,
    });
    await writeJson('logs.json', logs, z.array(LogSchema));

    return true;
  }

  /**
   * Internal Helper: Sinkronisasi otomatis dari order yang selesai ke pembukuan pemasukan
   */
  private static async syncIncomeFromOrder(order: Order): Promise<void> {
    const incomes = await readJson('income.json', z.array(IncomeSchema));
    
    // Pastikan tidak duplikat sync untuk order yang sama
    const isAlreadySynced = incomes.some((inc) => inc.source.includes(order.invoiceCode));
    if (isAlreadySynced) {
      return;
    }

    incomes.push({
      id: `inc_sync_${Date.now()}`,
      source: `Order ${order.invoiceCode} (${order.customerName})`,
      amount: order.subtotal,
      date: new Date().toISOString(),
      isAutoSync: true,
    });

    await writeJson('income.json', incomes, z.array(IncomeSchema));
  }
}
