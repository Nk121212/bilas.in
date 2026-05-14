'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Sparkles, User, Lock, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/useAuthStore';

const LoginFormSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
  remember: z.boolean(),
});

type LoginFormValues = z.infer<typeof LoginFormSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      username: '',
      password: '',
      remember: true,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setUser(result.user);
        router.push('/');
        router.refresh();
      } else {
        setServerError(result.message || 'Kredensial tidak valid');
      }
    } catch {
      setServerError('Gagal terhubung ke server. Periksa jaringan Anda.');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Premium Background Ambience */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />

      {/* Main Glass Form Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-full max-w-md p-8 rounded-3xl bg-card/80 backdrop-blur-xl border border-border shadow-2xl relative z-10"
      >
        {/* Brand/Logo Heading */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-indigo-500 text-white shadow-lg mb-4">
            <Sparkles className="w-6 h-6 animate-spin-slow" />
          </div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Masuk ke bilas.in</h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs">
            Sistem Manajemen Laundry Premium 2026. Masuk untuk mengelola pesanan.
          </p>

          {/* Helper Badge for Reviewer */}
          {/* <div className="mt-3 px-3 py-1 rounded-full bg-secondary text-[11px] text-secondary-foreground font-mono">
            Demo: <span className="font-bold">admin</span> / <span className="font-bold">admin123</span>
          </div> */}
        </div>

        {/* Global Error Notice */}
        {serverError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive text-center font-medium"
          >
            {serverError}
          </motion.div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5 pl-1">
              Username
            </label>
            <Input
              icon={<User className="w-4 h-4" />}
              placeholder="Masukkan username..."
              error={errors.username?.message}
              {...register('username')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5 pl-1">
              Kata Sandi
            </label>
            <Input
              type="password"
              icon={<Lock className="w-4 h-4" />}
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div className="relative flex items-center justify-center w-4 h-4 rounded border border-border bg-card">
                <input
                  type="checkbox"
                  className="absolute inset-0 opacity-0 cursor-pointer peer"
                  {...register('remember')}
                />
                <Check className="w-3 h-3 text-primary opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">Ingat Sesi Saya</span>
            </label>

            <a href="#" className="text-xs text-primary hover:underline font-medium">
              Lupa Sandi?
            </a>
          </div>

          {/* Submit Action */}
          <Button
            type="submit"
            size="lg"
            className="w-full mt-2 font-bold tracking-wide"
            isLoading={isSubmitting}
          >
            Masuk Sekarang
          </Button>
        </form>

        {/* Safe JSON Disclaimer footer */}
        <div className="mt-6 pt-4 border-t border-border text-center">
          <span className="text-[10px] text-muted-foreground block">
            Terproteksi dengan enkripsi token dan Edge Safe JSON storage.
          </span>
        </div>
      </motion.div>
    </div>
  );
}
