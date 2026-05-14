import { NextResponse } from 'next/server';
import { SettingsService } from '@/services/settingsService';
import { z } from 'zod';

const UpdateSystemSchema = z.object({
  archiveStartDate: z.string().min(10).optional(),
  storeName: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  currentUser: z.string().optional().default('Owner Laundry'),
});

export async function GET() {
  try {
    const settings = await SettingsService.getSystemSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (err) {
    console.error('GET system settings error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat pengaturan waktu sistem' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const result = UpdateSystemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { currentUser, ...updateData } = result.data;
    const updated = await SettingsService.updateSystemSettings(updateData, currentUser);

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH system settings error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat memutakhirkan waktu jangkar awal' },
      { status: 500 }
    );
  }
}
