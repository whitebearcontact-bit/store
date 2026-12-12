import type { Product } from '@/data/mockData';
import StatusBadge from './StatusBadge';

interface Props {
  product: Product;
  onClick?: () => void;
}

export default function ProductCard({ product: p, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm active:scale-[0.98] transition min-h-[72px]"
    >
      <img
        src={p.image_url}
        alt={p.name}
        className="h-14 w-14 shrink-0 rounded-xl bg-stone-200 object-cover"
        onError={(e) => ((e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80?text=SP')}
      />
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-[15px] leading-tight">{p.name}</div>
        <div className="text-xs text-stone-500 mt-0.5">{p.company.name}</div>
        <div className="mt-1.5">
          <StatusBadge status={p.storage_type === 'shelf_only' ? 'shelf_only' : p.status} />
        </div>
      </div>
      {p.storage_type !== 'shelf_only' && (
        <div className="shrink-0 text-right">
          <div className="text-2xl font-bold leading-none text-stone-900">{p.stock_cartons}</div>
          <div className="text-[11px] text-stone-500 mt-1">carton</div>
        </div>
      )}
    </button>
  );
}
