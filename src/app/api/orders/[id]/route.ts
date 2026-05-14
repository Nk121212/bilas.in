import { NextResponse } from 'next/server';
import { OrderService } from '@/services/orderService';
import { OrderStatusEnum } from '@/types/schemas';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const statusResult = OrderStatusEnum.safeParse(body.status);

    if (!statusResult.success) {
      return NextResponse.json(
        { success: false, message: 'Status order tidak valid' },
        { status: 400 }
      );
    }

    const currentUser = body.currentUser || 'Admin Laundry';
    const updated = await OrderService.updateOrderStatus(resolvedParams.id, statusResult.data, currentUser);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Order tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH order error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui status order' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    // Coba baca body untuk currentUser jika dikirim via payload/header
    let currentUser = 'Admin Laundry';
    try {
      const body = await request.json();
      if (body?.currentUser) currentUser = body.currentUser;
    } catch {
      // Body kosong pada DELETE adalah hal biasa
    }

    const success = await OrderService.deleteOrder(resolvedParams.id, currentUser);

    if (!success) {
      return NextResponse.json(
        { success: false, message: 'Order tidak ditemukan atau gagal dihapus' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Order berhasil dihapus' });
  } catch (err) {
    console.error('DELETE order error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
