import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'bilas.in | Modern SaaS Laundry Management',
  description: 'Aplikasi manajemen laundry premium dan cepat berstandar produksi tahun 2026. Solusi tepat untuk usaha laundry kecil hingga menengah.',
  keywords: 'laundry management, saas laundry, aplikasi kasir laundry, pos laundry modern',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
