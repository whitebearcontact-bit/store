interface Props {
  label: string;
  percent: number;
  sub?: string;
}

export default function ShareBar({ label, percent, sub }: Props) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold truncate">{label}</span>
        <span className="text-stone-500 text-xs shrink-0">{percent.toFixed(1)}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-green-500 transition-all duration-500"
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
      {sub && <div className="mt-1 text-xs text-stone-500">{sub}</div>}
    </div>
  );
}
