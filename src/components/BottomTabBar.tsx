import { Grid3x3, Camera, ClipboardList, BarChart3, Plus } from 'lucide-react';

export type TabKey = 'inventory' | 'fill' | 'order' | 'stats' | 'more';

interface Props {
  active: TabKey;
  onChange: (t: TabKey) => void;
  orderCount?: number;
}

const tabs: Array<{ key: TabKey; label: string; icon: typeof Grid3x3 }> = [
  { key: 'inventory', label: 'Kho', icon: Grid3x3 },
  { key: 'fill', label: 'Fill', icon: Camera },
  { key: 'order', label: 'Order', icon: ClipboardList },
  { key: 'stats', label: 'Thống kê', icon: BarChart3 },
  { key: 'more', label: 'Thêm', icon: Plus },
];

export default function BottomTabBar({ active, onChange, orderCount = 0 }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-stone-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5 items-end px-1 pt-1 pb-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          if (t.key === 'fill') {
            return (
              <button key={t.key} onClick={() => onChange(t.key)} className="flex flex-col items-center justify-center gap-0.5 px-1 -mt-4">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg transition active:scale-95 ${
                    isActive ? 'bg-green-700 shadow-green-700/30' : 'bg-green-600 shadow-green-600/30'
                  }`}
                >
                  <Icon size={26} className="text-white" strokeWidth={2.2} />
                </span>
                <span className={`text-[11px] font-bold ${isActive ? 'text-green-700' : 'text-green-600'}`}>{t.label}</span>
              </button>
            );
          }
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 relative transition ${
                isActive ? 'text-green-700' : 'text-stone-400'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.4 : 2} />
              <span className={`text-[11px] ${isActive ? 'font-bold' : 'font-medium'}`}>{t.label}</span>
              {t.key === 'order' && orderCount > 0 && (
                <span className="absolute top-0.5 right-4 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {orderCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
