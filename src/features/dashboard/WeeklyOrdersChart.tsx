'use client';

import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface WeeklyOrdersChartProps {
  data: Array<{ day: string; orders: number }>;
}

export const WeeklyOrdersChart: React.FC<WeeklyOrdersChartProps> = ({ data }) => {
  return (
    <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col h-[350px] w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">Volume Order</h3>
          <span className="text-xs text-muted-foreground">Distribusi pesanan harian</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-indigo-400" />
          <span className="text-xs font-medium text-muted-foreground">Jumlah Order</span>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.4} />
            <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="p-3 rounded-xl bg-popover text-popover-foreground border border-border shadow-md">
                      <p className="text-xs font-semibold">{label}</p>
                      <p className="text-sm font-bold text-indigo-500">
                        {payload[0].value} Pesanan
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="orders" fill="#6366f1" radius={[8, 8, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
