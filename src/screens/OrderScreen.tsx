import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, Truck, ChevronDown, ChevronUp } from 'lucide-react';
import type { Company, Product } from '@/data/mockData';
import { getProducts, adjustStock, formatVND } from '@/data/api';
import Collapsible from '@/components/Collapsible';
import QuantityStepper from '@/components/QuantityStepper';
import ConfirmSheet from '@/components/ConfirmSheet';
import type { ToastMsg } from '@/components/Toast';
import { buildCsv, buildOrderMessage, downloadCsv, needsOrder, orderQty } from '@/utils/order';

interface Props {
  reloadKey: number;
  onChanged: () => void;
  onToast: (text: string, kind?: ToastMsg['kind'], sub?: string) => void;
  onOpenProduct: (id: number) => void;
}

interface LineState {
  qty: number;
  checked: boolean;
  ordered: boolean;
}

export default function OrderScreen({ reloadKey, onChanged, onToast, onOpenProduct }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [lines, setLines] = useState<Record<number, LineState>>({});
  const [showReceive, setShowReceive] = useState<Product | null>(null);
  const [receiveQty, setReceiveQty] = useState(0);

  useEffect(() => {
    setLoading(true);
    getProducts().then((p) => {
      const need = p.filter(needsOrder);
      setLines((prev) => {
        const next = { ...prev };
        for (const prod of need) {
          if (!next[prod.id]) next[prod.id] = { qty: orderQty(prod), checked: true, ordered: false };
        }
        return next;
      });
      setProducts(p);
      setLoading(false);
    });
  }, [reloadKey]);

  const byCompany = useMemo(() => {
    const map = new Map<Company, Product[]>();
    for (const p of products.filter(needsOrder)) {
      const arr = map.get(p.company) ?? [];
      arr.push(p);
      map.set(p.company, arr);
    }
    return [...map.entries()];
  }, [products]);

  const lineTotal = (p: Product) => (lines[p.id]?.qty ?? 0) * p.unit_cost * p.units_per_carton;

  const setLine = (id: number, patch: Partial<LineState>) =>
    setLines((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const copyMsg = async (company: Company, items: Product[]) => {
    const msg = buildOrderMessage(
      company,
      items.filter((p) => lines[p.id]?.checked).map((p) => ({ product: p, qty: lines[p.id].qty }))
    );
    try {
      await navigator.clipboard.writeText(msg);
      onToast('Đã sao chép tin nhắn', 'success');
    } catch {
      onToast('Không sao chép được, hãy chụp màn hình', 'warning');
    }
  };

  const markOrdered = (items: Product[]) => {
    for (const p of items) setLine(p.id, { ordered: true });
    onToast('Đã đánh dấu đã order, chờ hàng về', 'success');
  };

  const receive = () => {
    if (!showReceive) return;
    adjustStock(showReceive.id, showReceive.stock_cartons + receiveQty);
    setLines((prev) => {
      const next = { ...prev };
      delete next[showReceive.id];
      return next;
    });
    onChanged();
    onToast(`Đã nhập ${receiveQty} carton. Kho còn ${showReceive.stock_cartons + receiveQty} carton`, 'success');
    setShowReceive(null);
    setReceiveQty(0);
  };

  if (loading) {
    return (
      <div className="space-y-3 px-4 pt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (byCompany.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-2 px-8 text-center">
        <Check size={48} className="text-green-600" />
        <h2 className="text-lg font-bold">Không có gì cần order</h2>
        <p className="text-sm text-stone-500">Tất cả sản phẩm đều đủ hàng trong kho.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 px-4 pt-4">
      <h1 className="text-xl font-bold">Cần order</h1>
      {byCompany.map(([company, items]) => {
        const total = items.filter((p) => lines[p.id]?.checked).reduce((s, p) => s + lineTotal(p), 0);
        const allOrdered = items.every((p) => lines[p.id]?.ordered);
        return (
          <Collapsible
            key={company.id}
            defaultOpen
            title={company.name}
            subtitle={`${items.length} sản phẩm • ${formatVND(total)}`}
          >
            <div className="divide-y divide-stone-100">
              {items.map((p) => {
                const st = lines[p.id];
                if (!st) return null;
                return (
                  <div key={p.id} className={`py-3 ${st.ordered ? 'opacity-50' : ''}`}>
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={st.checked}
                        onChange={(e) => setLine(p.id, { checked: e.target.checked })}
                        className="mt-1 h-5 w-5 shrink-0 accent-green-600"
                      />
                      <button onClick={() => onOpenProduct(p.id)} className="min-w-0 flex-1 text-left">
                        <div className="truncate text-sm font-semibold">{p.name}</div>
                        <div className="text-xs text-stone-500">Còn {p.stock_cartons} carton • cần đặt {st.qty} carton</div>
                        <div className="text-xs text-stone-400">Bán ~{Math.max(1, Math.round(p.target_cartons / 4))} carton / tuần</div>
                      </button>
                      <div className="text-right">
                        <div className="text-sm font-bold">{formatVND(lineTotal(p))}</div>
                        <button
                          onClick={() => setLine(p.id, { qty: Math.max(0, st.qty - 1) })}
                          className="mt-1 h-7 w-7 rounded-full bg-stone-100 text-sm font-bold"
                        >
                          −
                        </button>
                        <span className="mx-1 inline-block min-w-6 text-center text-sm font-bold">{st.qty}</span>
                        <button
                          onClick={() => setLine(p.id, { qty: st.qty + 1 })}
                          className="h-7 w-7 rounded-full bg-stone-100 text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => copyMsg(company, items)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-stone-100 text-xs font-bold text-stone-700 active:scale-[0.98]"
              >
                <Copy size={14} /> Sao chép tin nhắn
              </button>
              <button
                onClick={() => {
                  downloadCsv(
                    `order-${company.name.toLowerCase()}.csv`,
                    buildCsv(
                      company,
                      items.filter((p) => lines[p.id]?.checked).map((p) => ({ product: p, qty: lines[p.id].qty }))
                    )
                  );
                  onToast('Đã xuất file Excel', 'success');
                }}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-stone-100 text-xs font-bold text-stone-700 active:scale-[0.98]"
              >
                <FileSpreadsheet size={14} /> Xuất Excel
              </button>
            </div>
            {!allOrdered ? (
              <button
                onClick={() => markOrdered(items)}
                className="mt-2 h-12 w-full rounded-xl bg-green-600 text-sm font-bold text-white active:scale-[0.98]"
              >
                Đánh dấu đã order
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowReceive(items[0]);
                  setReceiveQty(items.reduce((s, p) => s + (lines[p.id]?.qty ?? 0), 0));
                }}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white active:scale-[0.98]"
              >
                <Truck size={16} /> Nhập hàng (hàng đã về)
              </button>
            )}
          </Collapsible>
        );
      })}

      <ConfirmSheet
        open={!!showReceive}
        onClose={() => setShowReceive(null)}
        title="Nhập hàng về"
        footer={
          <button onClick={receive} className="h-12 w-full rounded-2xl bg-blue-600 font-bold text-white active:scale-[0.98]">
            Xác nhận nhập
          </button>
        }
      >
        <p className="mb-3 text-sm text-stone-600">
          Đã nhận đủ hàng của đơn <b>{showReceive?.company.name}</b>? Nhập số carton thực nhận (tổng cả đơn).
        </p>
        <div className="flex justify-center">
          <QuantityStepper value={receiveQty} onChange={setReceiveQty} min={0} max={999} big />
        </div>
      </ConfirmSheet>
    </div>
  );
}
