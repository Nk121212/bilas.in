import { NextResponse } from 'next/server';
import { SettingsService } from '@/services/settingsService';
import { z } from 'zod';

const UpdateRoleMenuSchema = z.object({
  code: z.string().min(1, 'Kode role wajib disertakan'),
  menus: z.array(z.string()),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function GET() {
  try {
    const roles = await SettingsService.getRoles();
    return NextResponse.json({ success: true, data: roles });
  } catch (err) {
    console.error('GET roles error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat konfigurasi hak akses menu' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const result = UpdateRoleMenuSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { code, menus, currentUser } = result.data;
    const updated = await SettingsService.updateRoleMenus(code, menus, currentUser);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Peran (Role) tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH role menus error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat memutakhirkan akses menu' },
      { status: 500 }
    );
  }
}
