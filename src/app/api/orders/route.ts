import { NextResponse } from 'next/server';
import { OrderService } from '@/services/orderService';
import { OrderSchema } from '@/types/schemas';

export async function GET() {
  try {
    const orders = await OrderService.getOrders();
    return NextResponse.json({ success: true, data: orders });
  } catch (err) {
    console.error('GET orders error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat daftar order' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validasi data masukan dari klien
    const baseOrderSchema = OrderSchema.omit({ id: true, invoiceCode: true, entryDate: true });
    const result = baseOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Ambil nama pengguna/admin dari session atau header/body jika disertakan, fallback ke standar demo
    const currentUser = body.currentUser || 'Admin Laundry';
    const newOrder = await OrderService.createOrder(result.data, currentUser);

    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (err) {
    console.error('POST order error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat membuat order baru' },
      { status: 500 }
    );
  }
}
