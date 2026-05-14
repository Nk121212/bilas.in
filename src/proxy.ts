import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('bilasin_session')?.value;
  const isLoginPage = request.nextUrl.pathname.startsWith('/login');

  // Jika belum login dan tidak berada di halaman login, redirect ke login
  if (!token && !isLoginPage) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Jika sudah login dan mencoba mengakses halaman login, arahkan ke dasbor
  if (token && isLoginPage) {
    const dashboardUrl = new URL('/', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Melindungi seluruh halaman kecuali aset internal Next.js, API eksternal,
     * file gambar statis, dan favicon.
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)',
  ],
};
