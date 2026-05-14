import { NextResponse } from 'next/server';
import { AuthService } from '@/services/authService';
import { z } from 'zod';

const LoginRequestSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
  remember: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = LoginRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { username, password, remember } = result.data;
    const user = await AuthService.verifyCredentials(username, password);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Username atau password tidak valid' },
        { status: 401 }
      );
    }

    const token = AuthService.createSessionToken(user);
    const response = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username, name: user.name, role: user.role },
    });

    // Set HTTP-only Cookie
    const maxAge = remember ? 7 * 24 * 60 * 60 : 24 * 60 * 60; // 7 hari atau 1 hari
    response.cookies.set({
      name: 'bilasin_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
