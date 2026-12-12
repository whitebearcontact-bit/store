export interface Company {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  company: Company;
  barcode: string;
  image_url: string;
  unit_cost: number;
  unit_price: number;
  units_per_carton: number;
  storage_type: 'stock' | 'shelf_only';
  stock_cartons: number;
  min_cartons: number;
  target_cartons: number;
  status: 'ok' | 'low' | 'need_order';
}

export type MovementType = 'fill' | 'import' | 'adjust';

export interface Movement {
  id: number;
  product_id: number;
  type: MovementType;
  cartons: number;
  created_at: string;
  is_undone: boolean;
}

export const companies: Company[] = [
  { id: 1, name: 'Acecook' },
  { id: 2, name: 'Coca-Cola' },
  { id: 3, name: 'Masan' },
  { id: 4, name: 'Vifon' },
];

export const products: Product[] = [
  {
    id: 1,
    name: 'Mì Hảo Hảo tôm chua cay',
    company: { id: 1, name: 'Acecook' },
    barcode: '8934563138164',
    image_url:
      'https://images.pexels.com/photos/28947809/pexels-photo-28947809.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 3200,
    unit_price: 4500,
    units_per_carton: 30,
    storage_type: 'stock',
    stock_cartons: 5,
    min_cartons: 2,
    target_cartons: 8,
    status: 'ok',
  },
  {
    id: 2,
    name: 'Mì Hảo Hảo sa tế hành',
    company: { id: 1, name: 'Acecook' },
    barcode: '8934563138165',
    image_url:
      'https://images.pexels.com/photos/31810760/pexels-photo-31810760.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 3200,
    unit_price: 4500,
    units_per_carton: 30,
    storage_type: 'stock',
    stock_cartons: 1,
    min_cartons: 2,
    target_cartons: 8,
    status: 'need_order',
  },
  {
    id: 3,
    name: 'Phở gòosi bóng',
    company: { id: 4, name: 'Vifon' },
    barcode: '8934563138166',
    image_url:
      'https://images.pexels.com/photos/31810758/pexels-photo-31810758.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 5400,
    unit_price: 7900,
    units_per_carton: 24,
    storage_type: 'stock',
    stock_cartons: 3,
    min_cartons: 2,
    target_cartons: 6,
    status: 'low',
  },
  {
    id: 4,
    name: 'Coca-Cola lon 330ml',
    company: { id: 2, name: 'Coca-Cola' },
    barcode: '8934563138167',
    image_url:
      'https://images.pexels.com/photos/4113625/pexels-photo-4113625.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 6800,
    unit_price: 9500,
    units_per_carton: 24,
    storage_type: 'stock',
    stock_cartons: 2,
    min_cartons: 3,
    target_cartons: 10,
    status: 'need_order',
  },
  {
    id: 5,
    name: 'Coca-Cola chai 1L',
    company: { id: 2, name: 'Coca-Cola' },
    barcode: '8934563138168',
    image_url:
      'https://images.pexels.com/photos/4113621/pexels-photo-4113621.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 11200,
    unit_price: 16000,
    units_per_carton: 12,
    storage_type: 'stock',
    stock_cartons: 4,
    min_cartons: 2,
    target_cartons: 8,
    status: 'ok',
  },
  {
    id: 6,
    name: 'Nước tương Phú Hương',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138169',
    image_url:
      'https://images.pexels.com/photos/40280677/pexels-photo-40280677.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 6200,
    unit_price: 8900,
    units_per_carton: 24,
    storage_type: 'stock',
    stock_cartons: 6,
    min_cartons: 2,
    target_cartons: 10,
    status: 'ok',
  },
  {
    id: 7,
    name: 'Tương ớt Chín Tím',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138170',
    image_url:
      'https://images.pexels.com/photos/6941017/pexels-photo-6941017.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 5800,
    unit_price: 8500,
    units_per_carton: 24,
    storage_type: 'stock',
    stock_cartons: 8,
    min_cartons: 3,
    target_cartons: 10,
    status: 'ok',
  },
  {
    id: 8,
    name: 'Tương ớt kun',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138171',
    image_url:
      'https://images.pexels.com/photos/37271679/pexels-photo-37271679.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 7200,
    unit_price: 10500,
    units_per_carton: 20,
    storage_type: 'stock',
    stock_cartons: 3,
    min_cartons: 3,
    target_cartons: 8,
    status: 'need_order',
  },
  {
    id: 9,
    name: 'Dầu ăn Dương Kim',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138172',
    image_url:
      'https://images.pexels.com/photos/4910159/pexels-photo-4910159.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 28000,
    unit_price: 38000,
    units_per_carton: 12,
    storage_type: 'stock',
    stock_cartons: 3,
    min_cartons: 2,
    target_cartons: 6,
    status: 'ok',
  },
  {
    id: 10,
    name: 'Sữa tấm VinaMilk',
    company: { id: 2, name: 'Coca-Cola' },
    barcode: '8934563138173',
    image_url:
      'https://images.pexels.com/photos/33908168/pexels-photo-33908168.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 4100,
    unit_price: 5600,
    units_per_carton: 48,
    storage_type: 'stock',
    stock_cartons: 2,
    min_cartons: 2,
    target_cartons: 6,
    status: 'low',
  },
  {
    id: 11,
    name: 'Bánh tráng trộn Hảo Vị',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138174',
    image_url:
      'https://images.pexels.com/photos/37331553/pexels-photo-37331553.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 1800,
    unit_price: 3500,
    units_per_carton: 50,
    storage_type: 'stock',
    stock_cartons: 5,
    min_cartons: 2,
    target_cartons: 8,
    status: 'ok',
  },
  {
    id: 12,
    name: 'Bánh loại nhỏ Hảo Vị (kệ)',
    company: { id: 3, name: 'Masan' },
    barcode: '8934563138175',
    image_url:
      'https://images.pexels.com/photos/921715/pexels-photo-921715.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    unit_cost: 0,
    unit_price: 0,
    units_per_carton: 0,
    storage_type: 'shelf_only',
    stock_cartons: 0,
    min_cartons: 0,
    target_cartons: 0,
    status: 'ok',
  },
];

const DAY = 24 * 60 * 60 * 1000;

function daysAgo(n: number, hour = 9): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString().slice(0, 19);
}

function buildHistory(): Movement[] {
  const out: Movement[] = [];
  let id = 100;
  // High sellers
  const hot: Array<[number, number]> = [
    [1, 45],
    [4, 38],
    [6, 30],
    [7, 22],
  ];
  // Medium sellers
  const med: Array<[number, number]> = [
    [2, 14],
    [10, 10],
    [3, 8],
    [9, 6],
  ];
  for (const [pid, count] of hot) {
    for (let i = 0; i < count; i++) {
      const daysBack = Math.floor((i / count) * 88 + Math.random() * 3);
      out.push({
        id: ++id,
        product_id: pid,
        type: 'fill',
        cartons: Math.random() > 0.8 ? 2 : 1,
        created_at: daysAgo(Math.min(daysBack, 89), 8 + (i % 8)),
        is_undone: false,
      });
    }
  }
  for (const [pid, count] of med) {
    for (let i = 0; i < count; i++) {
      const daysBack = Math.floor((i / count) * 88 + Math.random() * 5);
      out.push({
        id: ++id,
        product_id: pid,
        type: 'fill',
        cartons: 1,
        created_at: daysAgo(Math.min(daysBack, 89), 9 + (i % 6)),
        is_undone: false,
      });
    }
  }
  // Product 11: a few sales only long ago (slow)
  out.push({ id: ++id, product_id: 11, type: 'fill', cartons: 1, created_at: daysAgo(70), is_undone: false });
  out.push({ id: ++id, product_id: 11, type: 'fill', cartons: 1, created_at: daysAgo(55), is_undone: false });
  out.push({ id: ++id, product_id: 11, type: 'fill', cartons: 1, created_at: daysAgo(48), is_undone: false });
  // Products 5 & 8: never filled in 45 days
  out.push({ id: ++id, product_id: 5, type: 'fill', cartons: 1, created_at: daysAgo(72), is_undone: false });
  out.push({ id: ++id, product_id: 8, type: 'fill', cartons: 1, created_at: daysAgo(65), is_undone: false });
  // Some imports
  out.push({ id: ++id, product_id: 1, type: 'import', cartons: 10, created_at: daysAgo(20), is_undone: false });
  out.push({ id: ++id, product_id: 4, type: 'import', cartons: 8, created_at: daysAgo(15), is_undone: false });
  out.push({ id: ++id, product_id: 7, type: 'import', cartons: 5, created_at: daysAgo(8), is_undone: false });
  return out;
}

export const movements: Movement[] = buildHistory();

export const settings = {
  slowDays: 30,
};
