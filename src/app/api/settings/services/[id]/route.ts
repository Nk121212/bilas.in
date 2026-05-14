import { NextResponse } from 'next/server';
import { SettingsService } from '@/services/settingsService';
import { z } from 'zod';

const UpdateServiceSchema = z.object({
  name: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  unit: z.enum(['kg', 'pc']).optional(),
  isActive: z.boolean().optional(),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const result = UpdateServiceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { currentUser, ...updateData } = result.data;
    const updated = await SettingsService.updateService(resolvedParams.id, updateData, currentUser);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Paket layanan tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH service error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui paket layanan' },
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
    let currentUser = 'Admin Laundry';
    try {
      const body = await request.json();
      if (body?.currentUser) currentUser = body.currentUser;
    } catch {
      // Body kosong
    }

    const success = await SettingsService.deleteService(resolvedParams.id, currentUser);

    if (!success) {
      return NextResponse.json(
        { success: false, message: 'Paket layanan tidak ditemukan atau gagal dihapus' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Paket layanan berhasil dihapus' });
  } catch (err) {
    console.error('DELETE service error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
