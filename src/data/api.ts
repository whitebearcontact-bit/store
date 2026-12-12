import type { Company, Movement, Product } from './mockData';
import { companies as seedCompanies, movements as seedMovements, products as seedProducts, settings as seedSettings } from './mockData';

export interface StatsQuery {
  from: string;
  to: string;
}

export interface StatsSummary {
  revenue: number;
  profit: number;
  profit_percent: number;
  cartons_sold: number;
  products_sold: number;
  revenue_change_percent: number;
  profit_change_percent: number;
}

export interface DailyPoint {
  date: string;
  revenue: number;
  profit: number;
}

export interface TopProduct {
  product_id: number;
  cartons: number;
  revenue: number;
  profit: number;
}

export interface SlowProduct {
  product_id: number;
  stock_cartons: number;
  last_fill_at: string | null;
  days_since_fill: number | null;
  tied_capital: number;
}

export interface CompanyStat {
  company_id: number;
  revenue: number;
  profit: number;
  share_percent: number;
}

export interface Stats {
  period: StatsQuery;
  summary: StatsSummary;
  daily: DailyPoint[];
  top_products: TopProduct[];
  slow_products: SlowProduct[];
  by_company: CompanyStat[];
}

export interface ProductDetailStats {
  cartons_filled: number;
  revenue: number;
  profit: number;
  weekly: number[];
  avg_cartons_per_week: number;
  days_of_stock_left: number | null;
}

let _products: Product[] = [...seedProducts];
let _movements: Movement[] = [...seedMovements];
let _companies: Company[] = [...seedCompanies];
let _slowDays: number = seedSettings.slowDays;

const DAY = 24 * 60 * 60 * 1000;

export function getProducts(): Promise<Product[]> {
  return new Promise((res) => setTimeout(() => res([..._products]), 250));
}

export function getProduct(id: number): Product | undefined {
  return _products.find((p) => p.id === id);
}

export function getCompanies(): Company[] {
  return [..._companies];
}

export function addCompany(name: string): Company {
  const trimmed = name.trim();
  const found = _companies.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  if (found) return found;
  const c = { id: Math.max(0, ..._companies.map((x) => x.id)) + 1, name: trimmed };
  _companies.push(c);
  return c;
}

export function getMovements(productId?: number): Movement[] {
  return productId ? _movements.filter((m) => m.product_id === productId) : [..._movements];
}

export function fillProduct(productId: number, cartons: number): Movement {
  const p = getProduct(productId);
  if (!p) throw new Error('Không tìm thấy sản phẩm');
  const m: Movement = {
    id: Math.max(0, ..._movements.map((x) => x.id)) + 1,
    product_id: productId,
    type: 'fill',
    cartons,
    created_at: new Date().toISOString().slice(0, 19),
    is_undone: false,
  };
  _movements.push(m);
  p.stock_cartons = Math.max(0, p.stock_cartons - cartons);
  if (p.stock_cartons <= p.min_cartons * 0.5 && p.stock_cartons < p.min_cartons) p.status = 'need_order';
  else if (p.stock_cartons < p.min_cartons) p.status = 'low';
  return m;
}

export function undoMovement(movementId: number): void {
  const m = _movements.find((x) => x.id === movementId);
  if (!m || m.is_undone) return;
  const p = _products.find((x) => x.id === m.product_id);
  if (p && m.type === 'fill') p.stock_cartons += m.cartons;
  m.is_undone = true;
}

export function adjustStock(productId: number, cartons: number): void {
  const p = getProduct(productId);
  if (!p) return;
  const diff = cartons - p.stock_cartons;
  _movements.push({
    id: Math.max(0, ..._movements.map((x) => x.id)) + 1,
    product_id: productId,
    type: 'adjust',
    cartons: diff,
    created_at: new Date().toISOString().slice(0, 19),
    is_undone: false,
  });
  p.stock_cartons = cartons;
  if (p.stock_cartons < p.min_cartons * 0.5) p.status = 'need_order';
  else if (p.stock_cartons < p.min_cartons) p.status = 'low';
  else p.status = 'ok';
}

export function updateProduct(productId: number, patch: Partial<Product>): void {
  const p = getProduct(productId);
  if (!p) return;
  Object.assign(p, patch);
}

export function addProduct(input: Omit<Product, 'id' | 'status' | 'company'> & { company: Company }): Product {
  const p: Product = {
    ...input,
    id: Math.max(0, ..._products.map((x) => x.id)) + 1,
    status: input.storage_type === 'shelf_only' ? 'ok' : input.stock_cartons < input.min_cartons ? 'low' : 'ok',
  };
  _products.push(p);
  if (input.stock_cartons > 0) {
    _movements.push({
      id: Math.max(0, ..._movements.map((x) => x.id)) + 1,
      product_id: p.id,
      type: 'import',
      cartons: input.stock_cartons,
      created_at: new Date().toISOString().slice(0, 19),
      is_undone: false,
    });
  }
  return p;
}

export function getSlowProducts(): SlowProduct[] {
  return _computeSlow(_slowDays);
}

export function getSlowDays(): number {
  return _slowDays;
}

export function setSlowDays(days: number): void {
  _slowDays = days;
}

function _computeSlow(days: number): SlowProduct[] {
  const now = Date.now();
  const out: SlowProduct[] = [];
  for (const p of _products) {
    if (p.storage_type === 'shelf_only' || p.stock_cartons <= 0) continue;
    const fills = _movements.filter((m) => m.product_id === p.id && m.type === 'fill' && !m.is_undone);
    const last = fills.reduce<Date | null>((acc, m) => {
      const t = new Date(m.created_at).getTime();
      return !acc || t > acc.getTime() ? new Date(m.created_at) : acc;
    }, null);
    const daysSince = last ? Math.floor((now - last.getTime()) / DAY) : null;
    if (daysSince === null || daysSince >= days) {
      out.push({
        product_id: p.id,
        stock_cartons: p.stock_cartons,
        last_fill_at: last ? last.toISOString().slice(0, 10) : null,
        days_since_fill: daysSince,
        tied_capital: p.stock_cartons * p.unit_cost * p.units_per_carton,
      });
    }
  }
  return out.sort((a, b) => b.tied_capital - a.tied_capital);
}

function _profitOf(p: Product): number {
  return (p.unit_price - p.unit_cost) * p.units_per_carton;
}

function _revenueOf(p: Product): number {
  return p.unit_price * p.units_per_carton;
}

export function getStats(from: string, to: string): Promise<Stats> {
  return new Promise((res) => {
    setTimeout(() => {
      const fromT = new Date(from + 'T00:00:00').getTime();
      const toT = new Date(to + 'T23:59:59').getTime();
      const span = toT - fromT;
      const prevFrom = fromT - span - DAY;
      const prevTo = fromT - DAY;

      const fills = _movements.filter(
        (m) => m.type === 'fill' && !m.is_undone && new Date(m.created_at).getTime() >= fromT && new Date(m.created_at).getTime() <= toT
      );

      let revenue = 0;
      let profit = 0;
      let cartons = 0;
      const perProduct = new Map<number, { cartons: number; revenue: number; profit: number }>();
      const perCompany = new Map<number, { revenue: number; profit: number }>();
      const dayMap = new Map<string, { revenue: number; profit: number }>();

      for (const m of fills) {
        const p = _products.find((x) => x.id === m.product_id);
        if (!p || p.storage_type === 'shelf_only') continue;
        const rev = m.cartons * _revenueOf(p);
        const pro = m.cartons * _profitOf(p);
        revenue += rev;
        profit += pro;
        cartons += m.cartons;
        const cur = perProduct.get(p.id) ?? { cartons: 0, revenue: 0, profit: 0 };
        cur.cartons += m.cartons;
        cur.revenue += rev;
        cur.profit += pro;
        perProduct.set(p.id, cur);
        const c = perCompany.get(p.company.id) ?? { revenue: 0, profit: 0 };
        c.revenue += rev;
        c.profit += pro;
        perCompany.set(p.company.id, c);
        const d = m.created_at.slice(0, 10);
        const dd = dayMap.get(d) ?? { revenue: 0, profit: 0 };
        dd.revenue += rev;
        dd.profit += pro;
        dayMap.set(d, dd);
      }

      const prevFills = _movements.filter(
        (m) => m.type === 'fill' && !m.is_undone && new Date(m.created_at).getTime() >= prevFrom && new Date(m.created_at).getTime() <= prevTo
      );
      let prevRevenue = 0;
      let prevProfit = 0;
      for (const m of prevFills) {
        const p = _products.find((x) => x.id === m.product_id);
        if (!p || p.storage_type === 'shelf_only') continue;
        prevRevenue += m.cartons * _revenueOf(p);
        prevProfit += m.cartons * _profitOf(p);
      }

      const daily: DailyPoint[] = [];
      for (let t = fromT; t <= toT; t += DAY) {
        const d = new Date(t).toISOString().slice(0, 10);
        const v = dayMap.get(d) ?? { revenue: 0, profit: 0 };
        daily.push({ date: d, revenue: v.revenue, profit: v.profit });
      }

      const top_products: TopProduct[] = [...perProduct.entries()]
        .map(([pid, v]) => ({ product_id: pid, ...v }))
        .sort((a, b) => b.cartons - a.cartons);

      const by_company: CompanyStat[] = [...perCompany.entries()]
        .map(([cid, v]) => ({
          company_id: cid,
          revenue: v.revenue,
          profit: v.profit,
          share_percent: revenue > 0 ? (v.revenue / revenue) * 100 : 0,
        }))
        .sort((a, b) => b.revenue - a.revenue);

      res({
        period: { from, to },
        summary: {
          revenue,
          profit,
          profit_percent: revenue > 0 ? (profit / revenue) * 100 : 0,
          cartons_sold: cartons,
          products_sold: perProduct.size,
          revenue_change_percent: prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : revenue > 0 ? 100 : 0,
          profit_change_percent: prevProfit > 0 ? ((profit - prevProfit) / prevProfit) * 100 : profit > 0 ? 100 : 0,
        },
        daily,
        top_products,
        slow_products: _computeSlow(_slowDays).filter((s) => {
          const p = _products.find((x) => x.id === s.product_id);
          if (!p) return false;
          const hasFill = perProduct.has(s.product_id);
          return !hasFill;
        }),
        by_company,
      });
    }, 350);
  });
}

export function getProductDetailStats(productId: number): ProductDetailStats {
  const p = getProduct(productId);
  if (!p) throw new Error('Không tìm thấy sản phẩm');
  const cutoff = Date.now() - 30 * DAY;
  const fills = _movements.filter(
    (m) => m.product_id === productId && m.type === 'fill' && !m.is_undone && new Date(m.created_at).getTime() >= cutoff
  );
  let cartons = 0;
  let revenue = 0;
  let profit = 0;
  const weekMap = new Map<number, number>();
  for (const m of fills) {
    cartons += m.cartons;
    revenue += m.cartons * _revenueOf(p);
    profit += m.cartons * _profitOf(p);
    const age = (Date.now() - new Date(m.created_at).getTime()) / DAY;
    const weekIdx = Math.min(3, Math.floor(age / 7));
    weekMap.set(weekIdx, (weekMap.get(weekIdx) ?? 0) + m.cartons);
  }
  const weekly = [3, 2, 1, 0].map((w) => weekMap.get(w) ?? 0);
  const daysOfStock = cartons > 0 ? Math.round(((p.stock_cartons * 30) / cartons) * 10) / 10 : null;
  return {
    cartons_filled: cartons,
    revenue,
    profit,
    weekly,
    avg_cartons_per_week: Math.round((cartons / (30 / 7)) * 10) / 10,
    days_of_stock_left: daysOfStock,
  };
}

export function simulateRecognition(): Promise<Product[]> {
  return new Promise((res) => {
    setTimeout(() => {
      const shuffled = [..._products.filter((p) => p.storage_type === 'stock')].sort(() => Math.random() - 0.5);
      res(shuffled.slice(0, 3));
    }, 1500);
  });
}

export function formatVND(n: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ';
}

export function formatVNDCshort(n: number): string {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1).replace('.', ',') + ' tỷ';
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.', ',') + ' triệu';
  if (Math.abs(n) >= 1_000) return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ';
  return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + 'đ';
}

export function formatDate(d: string): string {
  const t = new Date(d);
  return t.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

export function formatDateTime(d: string): string {
  const t = new Date(d);
  return (
    t.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) +
    ' ' +
    t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );
}
