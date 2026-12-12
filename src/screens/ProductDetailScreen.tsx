import { useEffect, useState } from 'react';
import { ArrowLeft, Pencil, PackageCheck, RotateCcw } from 'lucide-react';
import type { Product } from '@/data/mockData';
import { adjustStock, getMovements, updateProduct, getProduct, getProductDetailStats, formatDateTime, formatVND } from '@/data/api';
import StatusBadge from '@/components/StatusBadge';
import QuantityStepper from '@/components/QuantityStepper';
import ConfirmSheet from '@/components/ConfirmSheet';

interface Props {
  productId: number;
  onBack: () => void;
  onChanged: () => void;
  onToast: (text: string, kind?: 'success' | 'warning' | 'danger' | 'info', sub?: string) => void;
}

function Row({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className={bold ? 'font-bold' : 'font-medium'}>{value}</span>
    </div>
  );
}

export default function ProductDetailScreen({ productId, onBack, onChanged, onToast }: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getProductDetailStats> | null>(null);
  const [editing, setEditing] = useState(false);
  const [showCount, setShowCount] = useState(false);
  const [countValue, setCountValue] = useState(0);
  const [form, setForm] = useState({ unit_cost: 0, unit_price: 0, min_cartons: 0, target_cartons: 0 });

  useEffect(() => {
    const p = getProduct(productId);
    if (p) {
      setProduct({ ...p });
      setStats(getProductDetailStats(productId));
      setForm({ unit_cost: p.unit_cost, unit_price: p.unit_price, min_cartons: p.min_cartons, target_cartons: p.target_cartons });
      setCountValue(p.stock_cartons);
    }
  }, [productId]);

  if (!product) return null;

  const margin = product.unit_price - product.unit_cost;
  const marginPct = product.unit_price > 0 ? (margin / product.unit_price) * 100 : 0;
  const cartonCost = product.unit_cost * product.units_per_carton;
  const maxWeek = Math.max(...(stats?.weekly ?? [0]), 1);
  const isShelf = product.storage_type === 'shelf_only';

  const saveEdit = () => {
    updateProduct(product.id, form);
    setProduct({ ...product, ...form });
    setEditing(false);
    onChanged();
    onToast('Đã lưu thay đổi', 'success');
  };

  const saveCount = () => {
    adjustStock(product.id, countValue);
    const fresh = getProduct(product.id);
    if (fresh) setProduct({ ...fresh });
    setStats(getProductDetailStats(product.id));
    setShowCount(false);
    onChanged();
    onToast(`Đã cập nhật kho: ${countValue} carton`, 'success');
  };

  const weekLabels = ['Tuần 4', 'Tuần 3', 'Tuần 2', 'Tuần này'];

  return (
    <div className="pb-24">
      <div className="sticky top-0 z-10 flex items-center gap-3 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
        <button onClick={onBack} className="rounded-full p-1.5 active:bg-stone-100">
          <ArrowLeft size={22} />
        </button>
        <h1 className="truncate font-bold">{product.name}</h1>
      </div>

      <img src={product.image_url} alt={product.name} className="h-56 w-full bg-stone-200 object-cover" />

      <div className="space-y-4 px-4 pt-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold text-[17px] leading-tight">{product.name}</div>
              <div className="text-xs text-stone-500">{product.company.name}</div>
            </div>
            <StatusBadge status={isShelf ? 'shelf_only' : product.status} />
          </div>
          <div className="mt-3 space-y-0.5 border-t border-stone-100 pt-3">
            <Row label="Mã vạch" value={product.barcode} />
            <Row label="Quy cách" value={`${product.units_per_carton} đơn vị / carton`} />
          </div>
        </div>

        {!isShelf && (
          <>
            <section className="rounded-2xl bg-white p-4 shadow-sm">
              <h3 className="mb-2 font-bold text-[15px]">Giá</h3>
              <Row label="Giá nhập (đơn vị)" value={formatVND(product.unit_cost)} />
              <Row label="Giá bán (đơn vị)" value={formatVND(product.unit_price)} />
              <Row
                label="Lãi mỗi đơn vị"
                value={
                  <span className="text-green-700">
                    {formatVND(margin)} ({marginPct.toFixed(0)}%)
                  </span>
                }
              />
              <Row label="Giá nhập cả carton" value={<span className="text-red-700">{formatVND(cartonCost)}</span>} />
            </section>

            <section className="rounded-2xl bg-white p-4 shadow-sm">
              <h3 className="mb-2 font-bold text-[15px]">Kho</h3>
              <Row label="Số carton trong kho" value={<span className="text-2xl font-bold">{product.stock_cartons}</span>} />
              <Row label="Mức tối thiểu" value={`${product.min_cartons} carton`} />
              <Row label="Mức đặt đủ" value={`${product.target_cartons} carton`} />
            </section>

            {stats && (
              <section className="rounded-2xl bg-white p-4 shadow-sm">
                <h3 className="font-bold text-[15px]">Bán 30 ngày qua (ước tính) ⓘ</h3>
                <p className="mt-0.5 text-xs text-stone-400">Tính từ các lần fill, mỗi lần fill = hàng bán ra</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-xl bg-stone-50 p-3">
                    <div className="text-xs text-stone-500">Carton đã fill</div>
                    <div className="text-lg font-bold">{stats.cartons_filled}</div>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-3">
                    <div className="text-xs text-stone-500">Doanh thu</div>
                    <div className="text-lg font-bold">{formatVND(stats.revenue)}</div>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-3">
                    <div className="text-xs text-stone-500">Lợi nhuận</div>
                    <div className="text-lg font-bold text-green-700">{formatVND(stats.profit)}</div>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-3">
                    <div className="text-xs text-stone-500">Tốc độ bán</div>
                    <div className="text-sm font-bold">~{stats.avg_cartons_per_week} carton / tuần</div>
                  </div>
                </div>
                {stats.days_of_stock_left !== null && (
                  <p className="mt-3 text-sm font-semibold text-blue-700">
                    Đủ bán khoảng {Math.round(stats.days_of_stock_left)} ngày
                  </p>
                )}
                <div className="mt-3 flex items-end gap-2">
                  {stats.weekly.map((v, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1">
                      <div className="text-[10px] font-semibold text-stone-600">{v}</div>
                      <div
                        className="w-full rounded-t-md bg-green-500"
                        style={{ height: `${Math.max(4, (v / maxWeek) * 60)}px` }}
                      />
                      <div className="text-[9px] text-stone-400">{weekLabels[i]}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {isShelf && (
          <div className="rounded-2xl bg-white p-4 text-sm text-stone-600 shadow-sm">
            Sản phẩm này loại <b>chỉ để kệ</b>, không theo dõi kho và không tính vào thống kê.
          </div>
        )}

        {!isShelf && (
          <div className="flex gap-3">
            <button
              onClick={() => setEditing(true)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold shadow-sm active:scale-[0.98]"
            >
              <Pencil size={16} /> Sửa
            </button>
            <button
              onClick={() => setShowCount(true)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-stone-800 text-sm font-bold text-white shadow-sm active:scale-[0.98]"
            >
              <PackageCheck size={16} /> Kiểm kho
            </button>
          </div>
        )}

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="mb-2 font-bold text-[15px]">Lịch sử gần đây</h3>
          <HistoryList productId={product.id} />
        </section>
      </div>

      <ConfirmSheet
        open={showCount}
        onClose={() => setShowCount(false)}
        title="Kiểm kho"
        footer={
          <button onClick={saveCount} className="h-12 w-full rounded-2xl bg-green-600 font-bold text-white active:scale-[0.98]">
            Lưu số đếm được
          </button>
        }
      >
        <p className="mb-3 text-sm text-stone-600">Nhập lại số carton bạn đã đếm thật trong kho.</p>
        <div className="flex justify-center">
          <QuantityStepper value={countValue} onChange={setCountValue} min={0} max={999} />
        </div>
      </ConfirmSheet>

      <ConfirmSheet
        open={editing}
        onClose={() => setEditing(false)}
        title="Sửa sản phẩm"
        footer={
          <button onClick={saveEdit} className="h-12 w-full rounded-2xl bg-green-600 font-bold text-white active:scale-[0.98]">
            Lưu
          </button>
        }
      >
        <div className="space-y-3">
          {(
            [
              ['unit_cost', 'Giá nhập (đơn vị)'],
              ['unit_price', 'Giá bán (đơn vị)'],
              ['min_cartons', 'Mức tối thiểu (carton)'],
              ['target_cartons', 'Mức đặt đủ (carton)'],
            ] as Array<[keyof typeof form, string]>
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="text-xs font-medium text-stone-500">{label}</span>
              <input
                type="number"
                inputMode="numeric"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-[15px] font-semibold outline-none focus:ring-2 focus:ring-green-500"
              />
            </label>
          ))}
          <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
            Lãi mỗi đơn vị: <b>{formatVND(form.unit_price - form.unit_cost)}</b> (
            {form.unit_price > 0 ? (((form.unit_price - form.unit_cost) / form.unit_price) * 100).toFixed(0) : 0}%)
          </p>
        </div>
      </ConfirmSheet>
    </div>
  );
}

function HistoryList({ productId }: { productId: number }) {
  const movs = getMovements(productId).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 20);
  if (movs.length === 0) return <p className="py-3 text-center text-sm text-stone-400">Chưa có lịch sử</p>;
  return (
    <div className="divide-y divide-stone-100">
      {movs.map((m) => (
        <div key={m.id} className={`flex items-center justify-between py-2.5 text-sm ${m.is_undone ? 'opacity-40' : ''}`}>
          <div className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                m.type === 'fill' ? 'bg-red-50 text-red-600' : m.type === 'import' ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-600'
              }`}
            >
              {m.type === 'fill' ? <PackageCheck size={14} /> : m.type === 'import' ? <ArrowLeft size={14} className="rotate-180" /> : <RotateCcw size={14} />}
            </span>
            <span>
              {m.type === 'fill' ? 'Fill' : m.type === 'import' ? 'Nhập hàng' : 'Kiểm kho'}
              {m.is_undone && <span className="ml-1 text-xs">(đã hoàn tác)</span>}
            </span>
          </div>
          <div className="text-right">
            <div className={`font-bold ${m.cartons < 0 ? 'text-red-600' : ''}`}>
              {m.cartons > 0 && m.type !== 'fill' ? '+' : ''}
              {m.type === 'fill' ? '-' : m.cartons > 0 ? '+' : ''}
              {Math.abs(m.cartons)} carton
            </div>
            <div className="text-xs text-stone-400">{formatDateTime(m.created_at)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
