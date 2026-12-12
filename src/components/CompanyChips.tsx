import type { Company } from '@/data/mockData';

interface Props {
  companies: Company[];
  selected: number | 'all';
  onSelect: (id: number | 'all') => void;
}

export default function CompanyChips({ companies, selected, onSelect }: Props) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <Chip active={selected === 'all'} onClick={() => onSelect('all')}>
        Tất cả
      </Chip>
      {companies.map((c) => (
        <Chip key={c.id} active={selected === c.id} onClick={() => onSelect(c.id)}>
          {c.name}
        </Chip>
      ))}
    </div>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
        active ? 'bg-green-600 text-white shadow-sm' : 'bg-white text-stone-700 shadow-sm'
      }`}
    >
      {children}
    </button>
  );
}
