import { TrendingDown, TrendingUp } from 'lucide-react';

interface Props {
  title: string;
  icon?: 'up' | 'down';
  total?: string;
  empty?: string;
  children: React.ReactNode;
}

export default function RankedList({ title, icon, total, empty, children }: Props) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 font-bold text-[15px]">
          {title}
          {icon === 'up' && <TrendingUp size={16} className="text-green-600" />}
          {icon === 'down' && <TrendingDown size={16} className="text-red-600" />}
        </h3>
        {total && <span className="text-xs font-semibold text-red-600">{total}</span>}
      </div>
      {empty ? <p className="py-4 text-center text-sm text-stone-400">{empty}</p> : <div className="space-y-2.5">{children}</div>}
    </section>
  );
}
