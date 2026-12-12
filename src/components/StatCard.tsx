import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { formatVND } from '@/data/api';
import { ArrowDown, ArrowUp, TrendingDown, TrendingUp, X } from 'lucide-react';

interface Props {
  title: string;
  value: string;
  changePercent?: number | null;
  changeLabel?: string;
  accent?: 'green' | 'blue' | 'neutral';
  onClick?: () => void;
}

export default function StatCard({ title, value, changePercent, changeLabel, accent = 'blue', onClick }: Props) {
  const accentCls = accent === 'green' ? 'text-green-700' : accent === 'blue' ? 'text-blue-700' : 'text-stone-800';
  const up = (changePercent ?? 0) >= 0;
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl bg-white p-4 text-left shadow-sm active:scale-[0.98] transition"
    >
      <div className="text-xs font-medium text-stone-500">{title}</div>
      <div className={`mt-1 text-xl font-bold leading-tight ${accentCls}`}>{value}</div>
      {changePercent !== null && changePercent !== undefined && (
        <div className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${up ? 'text-green-600' : 'text-red-600'}`}>
          {up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
          {Math.abs(changePercent).toFixed(0)}%{changeLabel && <span className="text-stone-400 font-normal"> {changeLabel}</span>}
        </div>
      )}
    </button>
  );
}

export function MiniTrendLabel({ percent, label }: { percent: number; label: string }) {
  const up = percent >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? 'text-green-600' : 'text-red-600'}`}>
      {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
      {up ? '▲' : '▼'} {Math.abs(percent).toFixed(0)}% {label}
    </span>
  );
}

export function InfoSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [_, force] = useState(0);
  useEffect(() => {
    force((n) => n + 1);
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 animate-fade-in" onClick={onClose}>
      <div
        className="animate-slide-up w-full max-w-[480px] rounded-t-3xl bg-white p-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-stone-100">
            <X size={20} />
          </button>
        </div>
        <div className="text-sm text-stone-700 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function MoneyValue({ v }: { v: number }) {
  return <span>{formatVND(v)}</span>;
}
