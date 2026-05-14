import { NextResponse } from 'next/server';
import { CustomerService } from '@/services/customerService';

export async function GET() {
  try {
    const customers = await CustomerService.getCustomers();
    return NextResponse.json({ success: true, data: customers });
  } catch (err) {
    console.error('GET customers error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat daftar pelanggan' },
      { status: 500 }
    );
  }
}
