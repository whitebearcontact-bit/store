import type { Product } from '@/data/mockData';

const MAP: Record<string, { label: string; cls: string }> = {
  ok: { label: 'Đủ hàng', cls: 'bg-green-100 text-green-800' },
  low: { label: 'Sắp hết', cls: 'bg-amber-100 text-amber-800' },
  need_order: { label: 'Cần order', cls: 'bg-red-100 text-red-800' },
  shelf_only: { label: 'Chỉ kệ', cls: 'bg-stone-200 text-stone-700' },
};

export default function StatusBadge({ status }: { status: Product['status'] | 'shelf_only' }) {
  const cfg = MAP[status] ?? MAP.ok;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
