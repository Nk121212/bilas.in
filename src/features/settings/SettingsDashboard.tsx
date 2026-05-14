'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, ShieldCheck, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type ServicePackage, type RolePermission } from '@/types/schemas';
import { ServicesConfigTab } from './ServicesConfigTab';
import { RolesConfigTab } from './RolesConfigTab';
import { UsersConfigTab } from './UsersConfigTab';

interface SafeUser {
  id: string;
  username: string;
  name: string;
  role: string;
  createdAt: string;
}

interface SettingsDashboardProps {
  initialServices: ServicePackage[];
  initialRoles: RolePermission[];
  initialUsers: SafeUser[];
}

export const SettingsDashboard: React.FC<SettingsDashboardProps> = ({
  initialServices,
  initialRoles,
  initialUsers,
}) => {
  const [activeTab, setActiveTab] = useState<'services' | 'roles' | 'users'>('services');

  const tabs = [
    { id: 'services', label: 'Tarif & Layanan', icon: Tag },
    { id: 'roles', label: 'Hak Akses (RBAC)', icon: ShieldCheck },
    { id: 'users', label: 'Akun Staf', icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Premium Tab Bar Container */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-card border border-border w-full max-w-xl shadow-sm">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'services' | 'roles' | 'users')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all relative select-none',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="settingsTabBubble"
                  className="absolute inset-0 bg-primary/10 border border-primary/20 rounded-xl"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                />
              )}
              <Icon className={cn("w-4 h-4 relative z-10", isActive && "text-primary")} />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="relative min-h-[400px]">
        <AnimatePresence mode="wait">
          {activeTab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ServicesConfigTab initialServices={initialServices} />
            </motion.div>
          )}

          {activeTab === 'roles' && (
            <motion.div
              key="roles"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <RolesConfigTab initialRoles={initialRoles} />
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <UsersConfigTab initialUsers={initialUsers} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
