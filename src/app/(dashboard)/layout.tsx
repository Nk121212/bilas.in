import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { FloatingActionButton } from '@/components/layout/FloatingActionButton';
import { ClientSystemProvider } from '@/components/layout/ClientSystemProvider';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClientSystemProvider>
      <div className="flex min-h-screen w-full bg-background">
        {/* Premium Collapsible Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
            {children}
          </main>
        </div>

        {/* Responsive Floating Action Button */}
        <FloatingActionButton />
      </div>
    </ClientSystemProvider>
  );
}
