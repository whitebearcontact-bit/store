import type { ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  big?: boolean;
}

export default function QuantityStepper({ value, onChange, min = 0, max = 999, big = false }: Props) {
  const btn =
    'flex items-center justify-center rounded-full bg-stone-100 text-stone-700 active:bg-stone-200 disabled:opacity-30 transition';
  const sz = big ? 'h-14 w-14' : 'h-10 w-10';
  return (
    <div className="flex items-center gap-4">
      <button type="button" className={`${btn} ${sz}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus size={big ? 24 : 18} />
      </button>
      <span className={`${big ? 'text-4xl min-w-[72px]' : 'text-xl min-w-[48px]'} text-center font-bold tabular-nums`}>
        {value}
      </span>
      <button type="button" className={`${btn} ${sz}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={big ? 24 : 18} />
      </button>
    </div>
  );
}
