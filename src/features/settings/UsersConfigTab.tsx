'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Plus, Trash2, User, KeyRound, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

interface SafeUser {
  id: string;
  username: string;
  name: string;
  role: string;
  createdAt: string;
}

export const UsersConfigTab: React.FC<{ initialUsers: SafeUser[] }> = ({ initialUsers }) => {
  const [users, setUsers] = useState<SafeUser[]>(initialUsers);
  const [username, setUsername] = useState('');
  const [passwordRaw, setPasswordRaw] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'owner' | 'manager' | 'kasir'>('kasir');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthStore();

  const roleOptions = [
    { label: 'Staf Kasir (Akses Order & Customer)', value: 'kasir' },
    { label: 'Manajer Operasional (Akses Laporan & Finance)', value: 'manager' },
    { label: 'Pemilik Kendali Penuh (Owner)', value: 'owner' },
  ];

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || username.length < 3) {
      alert('Username minimal 3 karakter.');
      return;
    }
    if (!passwordRaw || passwordRaw.length < 4) {
      alert('Kata sandi minimal 4 karakter.');
      return;
    }
    if (!name) {
      alert('Nama lengkap staf wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          passwordRaw,
          name,
          role,
          currentUser: user?.name || 'Owner',
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setUsers((prev) => [...prev, result.data as SafeUser]);
        setUsername('');
        setPasswordRaw('');
        setName('');
        setRole('kasir');
        alert('Akun staf baru berhasil didaftarkan.');
      } else {
        alert(result.message || 'Gagal mendaftarkan akun.');
      }
    } catch {
      alert('Koneksi terputus saat mencoba menyimpan akun staf.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (id: string, targetName: string) => {
    if (id === 'usr_1') {
      alert('Akun utama Owner (usr_1) tidak dapat dihapus demi keamanan sistem.');
      return;
    }

    if (!confirm(`Hapus hak akses akun staf "${targetName}" secara permanen?`)) return;

    const original = [...users];
    setUsers((prev) => prev.filter((u) => u.id !== id));

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUser: user?.name || 'Owner' }),
      });

      const result = await res.json();
      if (!res.ok) {
        setUsers(original);
        alert(result.message || 'Gagal menghapus akun.');
      }
    } catch {
      setUsers(original);
      alert('Terjadi kesalahan jaringan.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri: Form Registrasi Staf Baru */}
      <div className="p-6 rounded-3xl bg-card border border-border shadow-sm h-fit">
        <h3 className="text-sm font-bold text-foreground mb-4">Daftarkan Akun Staf</h3>
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Nama Lengkap *</label>
            <Input
              placeholder="Contoh: Rina Melati"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Username Login *</label>
            <Input
              icon={<User className="w-4 h-4" />}
              placeholder="rinamelati"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Kata Sandi Akses *</label>
            <Input
              type="password"
              icon={<KeyRound className="w-4 h-4" />}
              placeholder="Minimal 4 karakter"
              value={passwordRaw}
              onChange={(e) => setPasswordRaw(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1 pl-1">Peran (Role) Akses *</label>
            <Select
              icon={<Shield className="w-4 h-4" />}
              options={roleOptions}
              value={role}
              onChange={(e) => setRole(e.target.value as 'owner' | 'manager' | 'kasir')}
            />
          </div>

          <Button type="submit" className="w-full mt-2 font-bold" isLoading={isLoading}>
            <Plus className="w-4 h-4 mr-1.5" /> Daftarkan Akses
          </Button>
        </form>
      </div>

      {/* Kolom Kanan: Direktori Staf Terdaftar */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="text-sm font-bold text-foreground px-1">Direktori Akses Akun Sistem</h3>
        <div className="grid grid-cols-1 gap-3">
          {users.map((usr) => {
            const isRootOwner = usr.id === 'usr_1';

            return (
              <div
                key={usr.id}
                className="p-4 rounded-2xl bg-card border border-border shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 ${
                      usr.role === 'owner'
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : usr.role === 'manager'
                        ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                        : 'bg-primary/10 text-primary border border-primary/20'
                    }`}
                  >
                    {usr.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h5 className="text-xs font-bold text-foreground truncate">{usr.name}</h5>
                      {isRootOwner && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20">
                          Root
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-mono text-muted-foreground">@{usr.username}</span>
                      <span className="text-muted-foreground text-[10px]">•</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {usr.role}
                      </span>
                    </div>
                  </div>
                </div>

                {!isRootOwner && (
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(usr.id, usr.name)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0"
                    title="Hapus Akun Staf"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
