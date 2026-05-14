'use client';

import React from 'react';
import { formatTanggal } from '@/utils/formatters';
import { CheckCircle2, PlusCircle, AlertCircle } from 'lucide-react';

interface RecentActivityProps {
  activities: Array<{ id: string; action: string; details: string; timestamp: string }>;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ activities }) => {
  const getActionIcon = (action: string) => {
    if (action.includes('Selesai') || action.includes('Diambil')) {
      return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    }
    if (action.includes('Baru') || action.includes('Tambah')) {
      return <PlusCircle className="w-4 h-4 text-primary" />;
    }
    return <AlertCircle className="w-4 h-4 text-amber-500" />;
  };

  return (
    <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col h-full">
      <h3 className="text-base font-semibold text-foreground mb-1">Aktivitas Terkini</h3>
      <span className="text-xs text-muted-foreground mb-4">Log aktivitas staf & pembaruan status</span>

      {activities.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground py-8">
          Belum ada aktivitas tercatat.
        </div>
      ) : (
        <div className="space-y-4 flex-1 overflow-y-auto pr-1">
          {activities.map((act) => (
            <div key={act.id} className="flex gap-3 items-start p-2 rounded-xl hover:bg-muted/40 transition-colors">
              <div className="mt-0.5 p-1 rounded-lg bg-background border border-border flex-shrink-0">
                {getActionIcon(act.action)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground leading-tight truncate">
                    {act.action}
                  </span>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">
                    {formatTanggal(act.timestamp, true)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                  {act.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
