import { NextResponse } from 'next/server';
import { SettingsService } from '@/services/settingsService';
import { z } from 'zod';

const CreateServiceSchema = z.object({
  name: z.string().min(1, 'Nama paket wajib diisi'),
  price: z.number().positive('Harga harus di atas 0'),
  unit: z.enum(['kg', 'pc']).default('kg'),
  isActive: z.boolean().default(true),
  currentUser: z.string().optional().default('Admin Laundry'),
});

export async function GET() {
  try {
    const services = await SettingsService.getServices();
    return NextResponse.json({ success: true, data: services });
  } catch (err) {
    console.error('GET services error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat daftar paket layanan' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = CreateServiceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { currentUser, ...serviceData } = result.data;
    const newService = await SettingsService.createService(serviceData, currentUser);

    return NextResponse.json({ success: true, data: newService }, { status: 201 });
  } catch (err) {
    console.error('POST service error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat menambahkan paket layanan' },
      { status: 500 }
    );
  }
}
