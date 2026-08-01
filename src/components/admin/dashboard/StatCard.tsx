'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import clsx from 'clsx';

import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: number; // percentage change
  delay?: number;
  colorClass?: string;
}

export default function StatCard({ title, value, icon, trend, delay = 0, colorClass = "text-kaseda-accent bg-kaseda-accent/10" }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="bg-white/5 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 transition-all duration-500 group-hover:bg-white/10" />
      
      <div className="flex justify-between items-start mb-6">
        <div className={clsx("p-3 rounded-xl", colorClass)}>
          {icon}
        </div>
        {trend !== undefined && (
          <div className={clsx(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trend >= 0 ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"
          )}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div>
        <p className="text-white/50 text-xs font-medium tracking-widest uppercase mb-1">{title}</p>
        <h3 className="font-[var(--font-outfit)] text-3xl font-medium text-white tracking-wide">{value}</h3>
      </div>
    </motion.div>
  );
}
