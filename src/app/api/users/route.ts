import { NextResponse } from 'next/server';
import { UserService } from '@/services/userService';
import { z } from 'zod';

const CreateUserSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  passwordRaw: z.string().min(4, 'Kata sandi minimal 4 karakter'),
  name: z.string().min(1, 'Nama lengkap wajib diisi'),
  role: z.enum(['owner', 'manager', 'kasir']).default('kasir'),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function GET() {
  try {
    const users = await UserService.getUsers();
    // Hilangkan passwordHash sebelum dikirim ke klien demi standar keamanan SaaS
    const safeUsers = users.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
    }));
    return NextResponse.json({ success: true, data: safeUsers });
  } catch (err) {
    console.error('GET users error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat direktori akun pengguna' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = CreateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { currentUser, ...userData } = result.data;
    const created = await UserService.createUser(userData, currentUser);

    if ('error' in created) {
      return NextResponse.json(
        { success: false, message: created.error },
        { status: 400 }
      );
    }

    // Kembalikan versi aman tanpa passwordHash
    const safeCreated = {
      id: created.id,
      username: created.username,
      name: created.name,
      role: created.role,
      createdAt: created.createdAt,
    };

    return NextResponse.json({ success: true, data: safeCreated }, { status: 201 });
  } catch (err) {
    console.error('POST user error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat mendaftarkan akun staf baru' },
      { status: 500 }
    );
  }
}
