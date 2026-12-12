import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Company, Product } from '@/data/mockData';
import { getProducts, getSlowProducts } from '@/data/api';
import ProductCard from '@/components/ProductCard';
import { Chip } from '@/components/CompanyChips';

interface Props {
  onOpenProduct: (id: number) => void;
  reloadKey: number;
}

type StatusFilter = 'all' | 'need_order' | 'low' | 'slow';

export default function InventoryScreen({ onOpenProduct, reloadKey }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [slowIds, setSlowIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    setLoading(true);
    Promise.all([getProducts(), getSlowProducts()]).then(([p, s]) => {
      const map = new Map(p.map((x) => [x.id, x.company]));
      const cs: Company[] = [];
      for (const x of p) if (!cs.some((c) => c.id === x.company.id)) cs.push(x.company);
      setCompanies(cs);
      setSlowIds(new Set(s.map((x) => x.product_id)));
      setProducts(p);
      setLoading(false);
    });
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (company !== 'all' && p.company.id !== company) return false;
      if (statusFilter === 'need_order' && !(p.status === 'need_order')) return false;
      if (statusFilter === 'low' && p.status !== 'low') return false;
      if (statusFilter === 'slow' && !slowIds.has(p.id)) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.barcode.includes(q)) return false;
      return true;
    });
  }, [products, query, company, statusFilter, slowIds]);

  return (
    <div className="space-y-3 px-4 pt-4">
      <h1 className="text-xl font-bold">Kho hàng</h1>
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên hoặc mã vạch..."
          className="w-full rounded-2xl border-0 bg-white py-3 pl-11 pr-4 text-[15px] shadow-sm outline-none placeholder:text-stone-400 focus:ring-2 focus:ring-green-500"
        />
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Chip active={company === 'all'} onClick={() => setCompany('all')}>
          Tất cả
        </Chip>
        {companies.map((c) => (
          <Chip key={c.id} active={company === c.id} onClick={() => setCompany(c.id)}>
            {c.name}
          </Chip>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(
          [
            ['all', 'Tất cả SP'],
            ['need_order', 'Cần order'],
            ['low', 'Sắp hết'],
            ['slow', 'Bán chậm'],
          ] as Array<[StatusFilter, string]>
        ).map(([key, label]) => (
          <Chip key={key} active={statusFilter === key} onClick={() => setStatusFilter(key)}>
            {label}
          </Chip>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-[72px] rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-stone-400">Không có sản phẩm nào phù hợp</div>
      ) : (
        <div className="space-y-3 pb-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onClick={() => onOpenProduct(p.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
