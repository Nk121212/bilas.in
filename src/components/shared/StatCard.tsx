'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  subtitle?: string;
  index?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  index = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="relative p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between overflow-hidden group"
    >
      {/* Decorative subtle background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-5 text-primary pointer-events-none group-hover:scale-110 transition-transform duration-500">
        <Icon className="w-32 h-32" />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1">
        <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{value}</div>
        
        {trend ? (
          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                trend.isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'
              }`}
            >
              {trend.isPositive ? '+' : '-'}{trend.value}
            </span>
            {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
          </div>
        ) : subtitle ? (
          <span className="text-xs text-muted-foreground mt-1">{subtitle}</span>
        ) : null}
      </div>
    </motion.div>
  );
};
