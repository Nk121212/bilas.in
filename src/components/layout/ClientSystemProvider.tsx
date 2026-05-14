'use client';

import React, { useEffect } from 'react';
import { useOrderStore } from '@/stores/useOrderStore';
import { useRouter } from 'next/navigation';

export const ClientSystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setFormModalOpen } = useOrderStore();
  const router = useRouter();

  // 1. Keyboard Shortcuts (Ctrl+K untuk buka form tambah order kilat)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFormModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setFormModalOpen]);

  // 2. Realtime-like Refresh Polling (Refresh rute Next secara diam-diam tiap 60 detik)
  useEffect(() => {
    const interval = setInterval(() => {
      // Refresh router di latar belakang untuk mendapatkan state edge json terkini tanpa reload halaman
      router.refresh();
    }, 60000);

    return () => clearInterval(interval);
  }, [router]);

  return <>{children}</>;
};
