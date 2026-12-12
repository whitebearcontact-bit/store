import { useEffect, useState } from 'react';
import { Camera, Loader2, ChevronRight, Building2, Settings2, Trash2 } from 'lucide-react';
import type { Product } from '@/data/mockData';
import { addCompany, addProduct, getCompanies, getSlowDays, setSlowDays } from '@/data/api';
import QuantityStepper from '@/components/QuantityStepper';
import ConfirmSheet from '@/components/ConfirmSheet';
import type { ToastMsg } from '@/components/Toast';

interface Props {
  onChanged: () => void;
  onToast: (text: string, kind?: ToastMsg['kind'], sub?: string) => void;
}

type Phase = 'capture' | 'form';

export default function AddProductScreen({ onChanged, onToast }: Props) {
  const [phase, setPhase] = useState<Phase>('capture');
  const [scanning, setScanning] = useState(false);
  const [companies, setCompanies] = useState(getCompanies());
  const [name, setName] = useState('');
  const [companyId, setCompanyId] = useState<number>(companies[0]?.id ?? 1);
  const [newCompany, setNewCompany] = useState('');
  const [spec, setSpec] = useState('');
  const [barcode, setBarcode] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [unitsPerCarton, setUnitsPerCarton] = useState('');
  const [storageType, setStorageType] = useState<'stock' | 'shelf_only'>('stock');
  const [stockCartons, setStockCartons] = useState(0);
  const [minCartons, setMinCartons] = useState(2);
  const [targetCartons, setTargetCartons] = useState(8);
  const [showCompanies, setShowCompanies] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [slowDays, setSlowDaysLocal] = useState(getSlowDays());

  useEffect(() => {
    setCompanies(getCompanies());
  }, [showCompanies]);

  const aiPreset = () => {
    setName('Nước mắm Nam Ngư 500ml');
    setSpec('Chai 500ml, thùng 24 chai');
    setBarcode('8934563' + Math.floor(1000000 + Math.random() * 8999999));
    setUnitCost('12500');
    setUnitPrice('18000');
    setUnitsPerCarton('24');
  };

  const startScan = () => {
    setScanning(true);
    setTimeout(() => {
      aiPreset();
      setScanning(false);
      setPhase('form');
      onToast('AI đã điền sẵn thông tin, bạn kiểm tra và sửa lại', 'success');
    }, 1500);
  };

  const cost = Number(unitCost) || 0;
  const price = Number(unitPrice) || 0;
  const margin = price - cost;
  const marginPct = price > 0 ? (margin / price) * 100 : 0;

  const save = () => {
    if (!name.trim() || price <= 0 || storageType === 'stock' && (!unitsPerCarton || Number(unitsPerCarton) <= 0)) {
      onToast('Vui lòng điền tên, giá bán và số đơn vị mỗi carton', 'warning');
      return;
    }
    let cid = companyId;
    if (newCompany.trim()) {
      cid = addCompany(newCompany).id;
    }
    const p = addProduct({
      name: name.trim(),
      company: companies.find((c) => c.id === cid) ?? { id: cid, name: newCompany.trim() || 'Khác' },
      barcode: barcode || '-',
      image_url: 'https://images.pexels.com/photos/29021368/pexels-photo-29021368.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      unit_cost: cost,
      unit_price: price,
      units_per_carton: Number(unitsPerCarton) || 0,
      storage_type: storageType,
      stock_cartons: storageType === 'shelf_only' ? 0 : stockCartons,
      min_cartons: storageType === 'shelf_only' ? 0 : minCartons,
      target_cartons: storageType === 'shelf_only' ? 0 : targetCartons,
    } as never);
    void p;
    onChanged();
    onToast(`Đã lưu sản phẩm: ${name.trim()}`, 'success');
    setPhase('capture');
    setName('');
    setNewCompany('');
    setUnitCost('');
    setUnitPrice('');
    setUnitsPerCarton('');
    setBarcode('');
    setSpec('');
    setStockCartons(0);
  };

  if (scanning) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <Loader2 size={44} className="animate-spin text-green-600" />
        </div>
        <h2 className="text-lg font-bold">Đang nhận diện nhãn...</h2>
      </div>
    );
  }

  if (phase === 'capture') {
    return (
      <div className="space-y-6 px-4 pt-6">
        <h1 className="text-xl font-bold">Thêm sản phẩm mới</h1>
        <button
          onClick={startScan}
          className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-green-300 bg-green-50 text-green-700 active:scale-[0.98]"
        >
          <Camera size={40} />
          <span className="font-bold">Chụp ảnh nhãn / mô tả sản phẩm</span>
          <span className="text-xs opacity-70">AI sẽ tự điền thông tin giúp bạn</span>
        </button>

        <button
          onClick={() => setPhase('form')}
          className="w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-stone-600 shadow-sm active:scale-[0.98]"
        >
          Nhập tay (bỏ qua chụp ảnh)
        </button>

        <div className="space-y-2 pt-4">
          <button
            onClick={() => setShowCompanies(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm active:scale-[0.98]"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Building2 size={20} className="text-green-600" /> Quản lý công ty
            </span>
            <ChevronRight size={20} className="text-stone-400" />
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm active:scale-[0.98]"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Settings2 size={20} className="text-green-600" /> Cài đặt thống kê
            </span>
            <ChevronRight size={20} className="text-stone-400" />
          </button>
        </div>

        <ConfirmSheet open={showCompanies} onClose={() => setShowCompanies(false)} title="Quản lý công ty">
          <div className="divide-y divide-stone-100">
            {companies.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <span className="font-semibold">{c.name}</span>
                <Trash2 size={16} className="text-stone-300" />
              </div>
            ))}
          </div>
          <AddCompanyInline
            onAdd={(n) => {
              addCompany(n);
              setCompanies(getCompanies());
              onToast(`Đã thêm công ty: ${n}`, 'success');
            }}
          />
        </ConfirmSheet>

        <ConfirmSheet open={showSettings} onClose={() => setShowSettings(false)} title="Cài đặt thống kê">
          <p className="mb-3 text-sm text-stone-600">
            Sản phẩm không có lần fill nào trong bao nhiêu ngày thì coi là <b>bán chậm</b>?
          </p>
          <div className="flex flex-wrap gap-2">
            {[14, 30, 60, 90].map((d) => (
              <button
                key={d}
                onClick={() => {
                  setSlowDaysLocal(d);
                  setSlowDays(d);
                }}
                className={`rounded-full px-4 py-2.5 text-sm font-bold ${
                  slowDays === d ? 'bg-green-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                {d} ngày
              </button>
            ))}
          </div>
        </ConfirmSheet>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 pt-4 pb-8">
      <h1 className="text-xl font-bold">Thông tin sản phẩm</h1>
      <div className="rounded-2xl bg-green-50 p-3 text-xs text-green-800">
        AI đã điền sẵn từ ảnh, bạn kiểm tra và sửa lại các ô bên dưới.
      </div>

      <Field label="Tên sản phẩm" value={name} onChange={setName} />
      <div>
        <span className="text-xs font-medium text-stone-500">Công ty</span>
        <div className="no-scrollbar mt-1 flex gap-2 overflow-x-auto pb-1">
          {companies.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCompanyId(c.id);
                setNewCompany('');
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                companyId === c.id && !newCompany ? 'bg-green-600 text-white' : 'bg-white text-stone-700 shadow-sm'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <input
          value={newCompany}
          onChange={(e) => setNewCompany(e.target.value)}
          placeholder="...hoặc thêm công ty mới"
          className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>
      <Field label="Quy cách" value={spec} onChange={setSpec} placeholder="VD: Thùng 30 gói" />
      <Field label="Mã vạch" value={barcode} onChange={setBarcode} />

      <div className="grid grid-cols-2 gap-3">
        <Field label="Giá nhập (đơn vị)" value={unitCost} onChange={setUnitCost} type="number" />
        <Field label="Giá bán (đơn vị)" value={unitPrice} onChange={setUnitPrice} type="number" />
      </div>
      {(price > 0 || cost > 0) && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
          Lãi mỗi đơn vị: <b>{margin.toLocaleString('vi-VN')}đ</b> ({marginPct.toFixed(0)}%)
        </p>
      )}

      <Field label="Số đơn vị mỗi carton" value={unitsPerCarton} onChange={setUnitsPerCarton} type="number" />

      <div>
        <span className="text-xs font-medium text-stone-500">Loại</span>
        <div className="mt-1 flex gap-2">
          {(
            [
              ['stock', 'Có kho'],
              ['shelf_only', 'Chỉ để kệ'],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              onClick={() => setStorageType(v)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-bold ${
                storageType === v ? 'bg-green-600 text-white' : 'bg-white text-stone-700 shadow-sm'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {storageType === 'stock' && (
        <div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm">
          <div>
            <p className="mb-2 text-xs font-medium text-stone-500">Số carton hiện có</p>
            <div className="flex justify-center">
              <QuantityStepper value={stockCartons} onChange={setStockCartons} min={0} max={999} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-stone-500">Mức tối thiểu (carton)</p>
            <div className="flex justify-center">
              <QuantityStepper value={minCartons} onChange={setMinCartons} min={0} max={99} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-stone-500">Mức đặt đủ (carton)</p>
            <div className="flex justify-center">
              <QuantityStepper value={targetCartons} onChange={setTargetCartons} min={0} max={999} />
            </div>
          </div>
        </div>
      )}

      <button onClick={save} className="h-14 w-full rounded-2xl bg-green-600 text-lg font-bold text-white shadow-lg shadow-green-600/25 active:scale-[0.98]">
        Lưu sản phẩm
      </button>
      <button onClick={() => setPhase('capture')} className="w-full rounded-2xl py-3 text-sm font-semibold text-stone-500">
        Quay lại
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-500">{label}</span>
      <input
        type={type}
        inputMode={type === 'number' ? 'numeric' : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-[15px] font-semibold outline-none focus:ring-2 focus:ring-green-500"
      />
    </label>
  );
}

function AddCompanyInline({ onAdd }: { onAdd: (name: string) => void }) {
  const [v, setV] = useState('');
  return (
    <div className="mt-3 flex gap-2">
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="Thêm công ty mới..."
        className="flex-1 rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
      />
      <button
        onClick={() => {
          if (v.trim()) {
            onAdd(v.trim());
            setV('');
          }
        }}
        className="rounded-xl bg-green-600 px-4 text-sm font-bold text-white"
      >
        Thêm
      </button>
    </div>
  );
}
