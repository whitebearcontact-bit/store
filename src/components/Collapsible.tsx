import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

export default function Collapsible({ title, subtitle, defaultOpen = false, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left active:bg-stone-50"
      >
        <div className="min-w-0">
          <div className="font-bold text-[15px]">{title}</div>
          {subtitle && <div className="text-xs text-stone-500 mt-0.5">{subtitle}</div>}
        </div>
        {open ? <ChevronUp size={20} className="shrink-0 text-stone-400" /> : <ChevronDown size={20} className="shrink-0 text-stone-400" />}
      </button>
      {open && <div className="border-t border-stone-100 px-4 py-3">{children}</div>}
    </div>
  );
}
