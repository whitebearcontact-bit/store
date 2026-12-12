import type { Company, Product } from '@/data/mockData';
import { formatVND } from '@/data/api';

export function orderQty(p: Product): number {
  return Math.max(0, p.target_cartons - p.stock_cartons);
}

export function needsOrder(p: Product): boolean {
  return p.storage_type === 'stock' && p.stock_cartons < p.min_cartons;
}

export function buildOrderMessage(company: Company, items: Array<{ product: Product; qty: number }>): string {
  const lines = items.map(
    ({ product: p, qty }) =>
      `- ${p.name} (còn ${p.stock_cartons} carton): đặt ${qty} carton = ${formatVND(qty * p.unit_cost * p.units_per_carton)}`
  );
  const total = items.reduce((s, i) => s + i.qty * i.product.unit_cost * i.product.units_per_carton, 0);
  return `ĐƠN HÀNG ${company.name.toUpperCase()}\n${lines.join('\n')}\nTổng: ${formatVND(total)}`;
}

export function buildCsv(company: Company, items: Array<{ product: Product; qty: number }>): string {
  const head = 'San pham;Con lai (carton);Can dat (carton);Don gia nhap carton;Thanh tien';
  const rows = items.map(
    ({ product: p, qty }) =>
      [p.name, p.stock_cartons, qty, p.unit_cost * p.units_per_carton, qty * p.unit_cost * p.units_per_carton]
        .map((v) => (typeof v === 'string' ? `"${v}"` : v))
        .join(';')
  );
  const total = items.reduce((s, i) => s + i.qty * i.product.unit_cost * i.product.units_per_carton, 0);
  rows.push(`"TONG ${company.name}";;;;${total}`);
  return [head, ...rows].join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
