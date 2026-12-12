import { useEffect, useMemo, useState } from 'react';
import { Info, RefreshCw, Camera } from 'lucide-react';
import type { Product } from '@/data/mockData';
import { getProducts, getStats, type Stats } from '@/data/api';
import StatCard, { InfoSheet } from '@/components/StatCard';
import BarChart from '@/components/BarChart';
import RankedList from '@/components/RankedList';
import ShareBar from '@/components/ShareBar';
import { Chip } from '@/components/CompanyChips';
import { formatVND, formatVNDCshort } from '@/data/api';

interface Props {
  onOpenProduct: (id: number) => void;
  onGoFill: () => void;
  reloadKey: number;
}

type PeriodKey = 'today' | '7d' | '30d' | 'month' | 'custom';

function periodRange(key: PeriodKey): { from: string; to: string } {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const d = new Date(now);
  if (key === 'today') return { from: to, to };
  if (key === '7d') {
    d.setDate(d.getDate() - 6);
    return { from: d.toISOString().slice(0, 10), to };
  }
  if (key === '30d') {
    d.setDate(d.getDate() - 29);
    return { from: d.toISOString().slice(0, 10), to };
  }
  if (key === 'month') return { from: to.slice(0, 8) + '01', to };
  d.setMonth(d.getMonth() - 3);
  return { from: d.toISOString().slice(0, 10), to };
}

export default function StatsScreen({ onOpenProduct, onGoFill, reloadKey }: Props) {
  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [chartMode, setChartMode] = useState<'revenue' | 'profit'>('revenue');
  const [topMode, setTopMode] = useState<'cartons' | 'revenue' | 'profit'>('cartons');
  const [showInfo, setShowInfo] = useState(false);

  const range = useMemo(() => periodRange(period), [period]);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(false);
    getStats(range.from, range.to)
      .then((s) => {
        setStats(s);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [range.from, range.to, reloadKey]);

  const productMap = new Map(products.map((p) => [p.id, p]));

  const dailyData =
    stats?.daily.map((d) => ({
      label: d.date.slice(8) + '/' + d.date.slice(5, 7),
      revenue: d.revenue,
      profit: d.profit,
    })) ?? [];

  const hasData = stats && stats.summary.cartons_sold > 0;

  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Thống kê</h1>
        <button onClick={() => setShowInfo(true)} className="flex items-center gap-1 text-xs text-stone-500">
          <Info size={14} /> Số liệu ước tính từ các lần fill
        </button>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(
          [
            ['today', 'Hôm nay'],
            ['7d', '7 ngày'],
            ['30d', '30 ngày'],
            ['month', 'Tháng này'],
            ['custom', '3 tháng'],
          ] as Array<[PeriodKey, string]>
        ).map(([key, label]) => (
          <Chip key={key} active={period === key} onClick={() => setPeriod(key)}>
            {label}
          </Chip>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-stone-600">Không tải được thống kê</p>
          <button
            onClick={() => {
              setError(false);
              setLoading(true);
              getStats(range.from, range.to).then((s) => {
                setStats(s);
                setLoading(false);
              });
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-2 text-sm font-bold text-white"
          >
            <RefreshCw size={14} /> Thử lại
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
          <div className="skeleton h-56 rounded-2xl" />
        </div>
      )}

      {!loading && !error && stats && !hasData && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-stone-500">Chưa có dữ liệu bán trong khoảng này</p>
          <button
            onClick={onGoFill}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 text-sm font-bold text-white"
          >
            <Camera size={16} /> Đi tới Fill
          </button>
        </div>
      )}

      {!loading && !error && stats && hasData && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatCard title="Doanh thu (ước tính)" value={formatVNDCshort(stats.summary.revenue)} changePercent={stats.summary.revenue_change_percent} changeLabel="so với kỳ trước" />
            <StatCard title="Lợi nhuận (ước tính)" value={formatVNDCshort(stats.summary.profit)} changePercent={stats.summary.profit_change_percent} changeLabel="so với kỳ trước" accent="green" />
            <StatCard title="Carton đã bán" value={String(stats.summary.cartons_sold)} accent="neutral" />
            <StatCard title="Mặt hàng đã bán" value={String(stats.summary.products_sold)} accent="neutral" />
          </div>
          <p className="text-center text-xs text-stone-400">Tỷ suất lãi: {stats.summary.profit_percent.toFixed(1)}% doanh thu</p>

          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-bold text-[15px]">Biểu đồ theo ngày (ước tính)</h3>
            <BarChart data={dailyData} mode={chartMode} onModeChange={setChartMode} />
          </section>

          <RankedList title="Bán chạy nhất" icon="up" empty={undefined}>
            <div className="no-scrollbar -mx-1 mb-2 flex gap-1.5 px-1">
              {(
                [
                  ['cartons', 'Số lượng'],
                  ['revenue', 'Doanh thu'],
                  ['profit', 'Lợi nhuận'],
                ] as Array<[typeof topMode, string]>
              ).map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setTopMode(k)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    topMode === k ? 'bg-green-600 text-white' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            {stats.top_products
              .slice()
              .sort((a, b) => (topMode === 'cartons' ? b.cartons - a.cartons : topMode === 'revenue' ? b.revenue - a.revenue : b.profit - a.profit))
              .slice(0, 5)
              .map((t, i) => {
                const p = productMap.get(t.product_id);
                if (!p) return null;
                return (
                  <button key={t.product_id} onClick={() => onOpenProduct(p.id)} className="flex w-full items-center gap-3 text-left active:bg-stone-50 rounded-xl p-1">
                    <span className="w-5 text-center text-sm font-bold text-stone-400">{i + 1}</span>
                    <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg bg-stone-200 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{p.name}</div>
                      <div className="text-xs text-stone-500">{t.cartons} carton • {formatVNDCshort(t.revenue)}</div>
                    </div>
                    <span className="text-sm font-bold text-green-700">{formatVNDCshort(t.profit)}</span>
                  </button>
                );
              })}
          </RankedList>

          {stats.slow_products.length > 0 && (
            <RankedList
              title="Bán chậm / Không bán được"
              icon="down"
              total={`${stats.slow_products.length} SP • ${formatVNDCshort(stats.slow_products.reduce((s, x) => s + x.tied_capital, 0))}`}
            >
              {stats.slow_products.slice(0, 5).map((s) => {
                const p = productMap.get(s.product_id);
                if (!p) return null;
                return (
                  <button key={s.product_id} onClick={() => onOpenProduct(p.id)} className="flex w-full items-center gap-3 rounded-xl p-1 text-left active:bg-stone-50">
                    <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg bg-stone-200 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{p.name}</div>
                      <div className="text-xs text-stone-500">
                        Còn {s.stock_cartons} carton • {s.days_since_fill === null ? 'Chưa từng fill' : `Lần fill cuối: ${s.days_since_fill} ngày trước`}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-red-600">{formatVND(s.tied_capital)}</span>
                  </button>
                );
              })}
            </RankedList>
          )}

          <RankedList title="Theo công ty" empty={undefined}>
            {stats.by_company.map((c) => {
              const comp = products.find((p) => p.company.id === c.company_id)?.company;
              return (
                <ShareBar
                  key={c.company_id}
                  label={comp?.name ?? '—'}
                  percent={c.share_percent}
                  sub={`Doanh thu ${formatVNDCshort(c.revenue)} • Lãi ${formatVNDCshort(c.profit)}`}
                />
              );
            })}
          </RankedList>

          <RankedList title="Lãi cao nhất" icon="up" empty={undefined}>
            {stats.top_products
              .slice()
              .sort((a, b) => b.profit - a.profit)
              .slice(0, 5)
              .map((t, i) => {
                const p = productMap.get(t.product_id);
                if (!p) return null;
                const pct = t.revenue > 0 ? (t.profit / t.revenue) * 100 : 0;
                return (
                  <button key={t.product_id} onClick={() => onOpenProduct(p.id)} className="flex w-full items-center gap-3 rounded-xl p-1 text-left active:bg-stone-50">
                    <span className="w-5 text-center text-sm font-bold text-stone-400">{i + 1}</span>
                    <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg bg-stone-200 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{p.name}</div>
                      <div className="text-xs text-stone-500">Lãi {pct.toFixed(0)}% doanh thu</div>
                    </div>
                    <span className="text-sm font-bold text-green-700">{formatVNDCshort(t.profit)}</span>
                  </button>
                );
              })}
          </RankedList>
        </>
      )}

      <InfoSheet open={showInfo} onClose={() => setShowInfo(false)} title="Cách tính số liệu">
        <p>
          App không kết nối máy tính tiền, nên mọi số liệu doanh thu / lợi nhuận là <b>ước tính</b> dựa trên quy ước:
          mỗi lần fill = hàng đã bán ra.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Số đơn vị bán = số carton fill × số đơn vị mỗi carton</li>
          <li>Doanh thu = số đơn vị bán × giá bán</li>
          <li>Lợi nhuận = số đơn vị bán × (giá bán − giá nhập)</li>
          <li>Lần Hoàn tác fill và Kiểm kho không được tính vào doanh thu</li>
        </ul>
      </InfoSheet>
    </div>
  );
}
