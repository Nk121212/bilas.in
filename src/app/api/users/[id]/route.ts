import { NextResponse } from 'next/server';
import { UserService } from '@/services/userService';
import { z } from 'zod';

const UpdateUserSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(['owner', 'manager', 'kasir']).optional(),
  passwordRaw: z.string().min(4).optional(),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const result = UpdateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { currentUser, ...updateData } = result.data;
    const updated = await UserService.updateUser(resolvedParams.id, updateData, currentUser);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Akun staf tidak ditemukan' },
        { status: 404 }
      );
    }

    const safeUpdated = {
      id: updated.id,
      username: updated.username,
      name: updated.name,
      role: updated.role,
      createdAt: updated.createdAt,
    };

    return NextResponse.json({ success: true, data: safeUpdated });
  } catch (err) {
    console.error('PATCH user error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui data akun staf' },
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

    const success = await UserService.deleteUser(resolvedParams.id, currentUser);

    if (!success) {
      return NextResponse.json(
        { success: false, message: 'Akun staf utama (Owner) tidak dapat dihapus atau akun tidak ditemukan' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: 'Akun staf berhasil dihapus' });
  } catch (err) {
    console.error('DELETE user error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
