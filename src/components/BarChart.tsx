import { useState } from 'react';
import { formatVNDCshort } from '@/data/api';

interface Props {
  data: Array<{ label: string; revenue: number; profit: number }>;
  mode: 'revenue' | 'profit';
  onModeChange: (m: 'revenue' | 'profit') => void;
}

export default function BarChart({ data, mode, onModeChange }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => (mode === 'revenue' ? d.revenue : d.profit)), 1);
  const isShortRange = data.length <= 7;

  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-full bg-stone-100 p-1 text-xs font-semibold w-fit">
        {(['revenue', 'profit'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              onModeChange(m);
              setSelected(null);
            }}
            className={`rounded-full px-3 py-1.5 transition ${
              mode === m ? 'bg-white shadow text-stone-900' : 'text-stone-500'
            }`}
          >
            {m === 'revenue' ? 'Doanh thu' : 'Lợi nhuận'}
          </button>
        ))}
      </div>
      <div className="relative">
        {selected !== null && (
          <div className="mb-2 rounded-xl bg-stone-900 px-3 py-2 text-center text-white text-sm font-semibold">
            {data[selected].label}: {formatVNDCshort(mode === 'revenue' ? data[selected].revenue : data[selected].profit)}
          </div>
        )}
        <div className="flex items-end gap-1 h-36">
          {data.map((d, i) => {
            const v = mode === 'revenue' ? d.revenue : d.profit;
            const h = (v / max) * 100;
            return (
              <button
                key={d.label}
                onClick={() => setSelected(selected === i ? null : i)}
                className="group flex flex-1 flex-col items-center justify-end h-full gap-1"
              >
                <div
                  className={`w-full max-w-[36px] rounded-t-md transition-all ${
                    selected === i ? 'bg-green-700' : 'bg-green-500 group-active:bg-green-600'
                  }`}
                  style={{ height: `${Math.max(v > 0 ? 4 : 1, h)}%` }}
                />
                <span className="text-[9px] text-stone-500 whitespace-nowrap">{d.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {!isShortRange && <div className="mt-1 text-center text-[10px] text-stone-400">Bấm vào cột để xem số tiền</div>}
    </div>
  );
}
