import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

export interface ToastMsg {
  id: number;
  text: string;
  sub?: string;
  kind?: 'success' | 'warning' | 'danger' | 'info';
}

const KIND_CLS = {
  success: 'bg-green-600 text-white',
  warning: 'bg-amber-500 text-white',
  danger: 'bg-red-600 text-white',
  info: 'bg-stone-800 text-white',
};

const KIND_ICON = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
};

export default function Toast({ toast, onDone }: { toast: ToastMsg | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [toast, onDone]);

  if (!toast) return null;
  const Icon = KIND_ICON[toast.kind ?? 'success'];
  return (
    <div className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 pointer-events-none">
      <div
        className={`animate-toast-in flex items-center gap-2.5 rounded-2xl px-4 py-3 shadow-lg max-w-[440px] w-full ${
          KIND_CLS[toast.kind ?? 'success']
        }`}
      >
        <Icon size={22} className="shrink-0" />
        <div className="min-w-0">
          <div className="font-semibold text-sm">{toast.text}</div>
          {toast.sub && <div className="text-xs opacity-90">{toast.sub}</div>}
        </div>
      </div>
    </div>
  );
}
