import { NextResponse } from 'next/server';
import { SettingsService } from '@/services/settingsService';

export async function POST(request: Request) {
  try {
    let currentUser = 'Owner Laundry';
    try {
      const body = await request.json();
      if (body?.currentUser) currentUser = body.currentUser;
    } catch {
      // Body kosong diizinkan
    }

    const res = await SettingsService.archiveAndResetTransactions(currentUser);

    // Kembalikan 200 baik berhasil reset maupun hanya murni backup (tergantung status success)
    return NextResponse.json(res);
  } catch (err) {
    console.error('POST archive transactions error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengeksekusi siklus arsip dan pembersihan data' },
      { status: 500 }
    );
  }
}
