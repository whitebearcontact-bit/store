import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, PlusCircle, Loader2, ScanLine } from 'lucide-react';
import type { Product } from '@/data/mockData';
import { fillProduct, getProducts, getProduct, simulateRecognition, undoMovement, formatVND } from '@/data/api';
import QuantityStepper from '@/components/QuantityStepper';
import StatusBadge from '@/components/StatusBadge';
import type { ToastMsg } from '@/components/Toast';

interface Props {
  onOpenProduct: (id: number) => void;
  onGoAdd: () => void;
  onChanged: () => void;
  onToast: (text: string, kind?: ToastMsg['kind'], sub?: string) => void;
}

type Phase = 'idle' | 'scanning' | 'picking' | 'confirming';

export default function FillScreen({ onOpenProduct, onGoAdd, onChanged, onToast }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [candidates, setCandidates] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartons, setCartons] = useState(1);
  const [lastFill, setLastFill] = useState<{ movementId: number; product: Product; cartons: number } | null>(null);
  const [showUndo, setShowUndo] = useState(false);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getProducts();
  }, []);

  const startScan = () => {
    setPhase('scanning');
    simulateRecognition().then((res) => {
      setCandidates(res);
      setPhase('picking');
    });
  };

  const pick = (p: Product) => {
    setSelected(p);
    setCartons(1);
    setPhase('confirming');
  };

  const confirm = () => {
    if (!selected) return;
    const before = selected.stock_cartons;
    const m = fillProduct(selected.id, cartons);
    const after = getProduct(selected.id)?.stock_cartons ?? 0;
    setLastFill({ movementId: m.id, product: { ...selected, stock_cartons: after }, cartons });
    const hitThreshold = before > selected.min_cartons && after <= selected.min_cartons;
    onChanged();
    onToast(
      `Đã trừ ${cartons} carton. Còn ${after} carton`,
      hitThreshold ? 'warning' : 'success',
      hitThreshold ? 'Sản phẩm này cần order' : undefined
    );
    setPhase('idle');
    setSelected(null);
    setShowUndo(true);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setShowUndo(false), 5000);
  };

  const undo = () => {
    if (!lastFill) return;
    undoMovement(lastFill.movementId);
    onChanged();
    onToast('Đã hoàn tác lần fill', 'info');
    setShowUndo(false);
    setLastFill(null);
  };

  if (phase === 'scanning') {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <Loader2 size={44} className="animate-spin text-green-600" />
        </div>
        <h2 className="text-lg font-bold">Đang nhận diện...</h2>
        <p className="text-sm text-stone-500">Đưa nhãn sản phẩm vào khung hình và giữ yên</p>
        <div className="mt-4 w-full max-w-xs overflow-hidden rounded-3xl border-4 border-stone-800 bg-stone-900 aspect-square relative">
          <ScanLine size={64} className="absolute inset-x-0 mx-auto text-green-400 animate-pulse top-1/2 -translate-y-1/2" />
        </div>
      </div>
    );
  }

  if (phase === 'picking') {
    return (
      <div className="px-4 pt-4">
        <h2 className="mb-1 text-lg font-bold">Bạn đang fill sản phẩm nào?</h2>
        <p className="mb-4 text-sm text-stone-500">Chọn đúng sản phẩm từ kết quả nhận diện</p>
        <div className="space-y-3">
          {candidates.map((p, i) => (
            <button
              key={p.id}
              onClick={() => pick(p)}
              style={{ animationDelay: `${i * 80}ms` }}
              className="animate-pop-in flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm active:scale-[0.98] transition min-h-[76px]"
            >
              <img src={p.image_url} alt={p.name} className="h-14 w-14 shrink-0 rounded-xl bg-stone-200 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{p.name}</div>
                <div className="text-xs text-stone-500">{p.company.name}</div>
                <div className="mt-1 text-xs font-medium text-stone-600">Còn {p.stock_cartons} carton</div>
              </div>
              <StatusBadge status={p.status} />
            </button>
          ))}
        </div>
        <button onClick={onGoAdd} className="mt-5 w-full rounded-2xl bg-white py-3 text-sm font-semibold text-stone-600 shadow-sm active:scale-[0.98]">
          Không thấy sản phẩm? Thêm mới
        </button>
        <button onClick={() => setPhase('idle')} className="mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-stone-500">
          Quay lại
        </button>
      </div>
    );
  }

  if (phase === 'confirming' && selected) {
    const margin = (selected.unit_price - selected.unit_cost) * selected.units_per_carton;
    return (
      <div className="flex min-h-[80vh] flex-col px-4 pt-4">
        <h2 className="mb-4 text-lg font-bold">Xác nhận fill</h2>
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
          <img src={selected.image_url} alt={selected.name} className="h-16 w-16 rounded-xl bg-stone-200 object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold">{selected.name}</div>
            <div className="text-xs text-stone-500">{selected.company.name}</div>
            <div className="mt-1 text-xs font-medium text-stone-600">Hiện còn {selected.stock_cartons} carton</div>
          </div>
        </div>
        <div className="mt-6 text-center">
          <p className="text-sm text-stone-500">Số carton fill</p>
          <div className="mt-3 flex justify-center">
            <QuantityStepper value={cartons} onChange={setCartons} min={1} max={50} big />
          </div>
          <p className="mt-4 text-sm text-stone-500">
            Sau khi fill còn <b className="text-stone-800">{Math.max(0, selected.stock_cartons - cartons)} carton</b>
          </p>
          <p className="mt-1 text-xs text-stone-400">Ước tính lãi: {formatVND(margin * cartons)}</p>
        </div>
        <div className="mt-auto space-y-2 pb-4">
          <button
            onClick={confirm}
            className="h-14 w-full rounded-2xl bg-green-600 text-lg font-bold text-white shadow-lg shadow-green-600/25 active:scale-[0.98]"
          >
            Xác nhận fill
          </button>
          <button onClick={() => setPhase('picking')} className="h-11 w-full rounded-2xl text-sm font-semibold text-stone-500">
            Chọn lại sản phẩm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="mb-1 text-xl font-bold">Fill hàng</h1>
      <p className="mb-8 text-sm text-stone-500">Chụp ảnh sản phẩm, app tự trừ kho</p>
      <button
        onClick={startScan}
        className="group flex h-56 w-56 flex-col items-center justify-center gap-3 rounded-[3rem] bg-green-600 text-white shadow-xl shadow-green-600/30 transition active:scale-95"
      >
        <Camera size={56} strokeWidth={1.8} />
        <span className="text-base font-bold">Chụp ảnh sản phẩm</span>
      </button>
      <button onClick={onGoAdd} className="mt-8 flex items-center gap-1.5 text-sm font-semibold text-stone-500 active:text-green-700">
        <PlusCircle size={16} /> Không thấy sản phẩm? Thêm mới
      </button>
      {showUndo && lastFill && (
        <button
          onClick={undo}
          className="animate-toast-in mt-6 flex items-center gap-2 rounded-full bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white shadow-lg active:scale-95"
        >
          <RotateCcw size={16} /> Hoàn tác: {lastFill.product.name} (-{lastFill.cartons} carton)
        </button>
      )}
    </div>
  );
}
