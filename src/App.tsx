import { useCallback, useState } from 'react';
import BottomTabBar, { type TabKey } from '@/components/BottomTabBar';
import Toast, { type ToastMsg } from '@/components/Toast';
import InventoryScreen from '@/screens/InventoryScreen';
import ProductDetailScreen from '@/screens/ProductDetailScreen';
import FillScreen from '@/screens/FillScreen';
import OrderScreen from '@/screens/OrderScreen';
import StatsScreen from '@/screens/StatsScreen';
import AddProductScreen from '@/screens/AddProductScreen';
import { getProducts } from '@/data/api';
import type { Product } from '@/data/mockData';

export default function App() {
  const [tab, setTab] = useState<TabKey>('inventory');
  const [openProductId, setOpenProductId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [orderCount, setOrderCount] = useState(0);

  const showToast = useCallback((text: string, kind: ToastMsg['kind'] = 'success', sub?: string) => {
    setToast({ id: Date.now(), text, kind, sub });
  }, []);

  const refreshCounts = useCallback(() => {
    getProducts().then((ps: Product[]) => {
      setOrderCount(ps.filter((p) => p.storage_type === 'stock' && p.stock_cartons < p.min_cartons).length);
    });
  }, []);

  const onChanged = useCallback(() => {
    setReloadKey((k) => k + 1);
    refreshCounts();
  }, [refreshCounts]);

  const openProduct = useCallback((id: number) => {
    setOpenProductId(id);
    window.scrollTo(0, 0);
  }, []);

  const goTab = useCallback((t: TabKey) => {
    setOpenProductId(null);
    setTab(t);
    window.scrollTo(0, 0);
  }, []);

  const detailOpen = openProductId !== null;

  return (
    <div className="mx-auto min-h-screen max-w-[480px] bg-stone-100 pb-24">
      <main className="px-0">
        {detailOpen ? (
          <ProductDetailScreen
            key={openProductId}
            productId={openProductId}
            onBack={() => setOpenProductId(null)}
            onChanged={onChanged}
            onToast={showToast}
          />
        ) : tab === 'inventory' ? (
          <InventoryScreen onOpenProduct={openProduct} reloadKey={reloadKey} />
        ) : tab === 'fill' ? (
          <FillScreen
            onOpenProduct={openProduct}
            onGoAdd={() => goTab('more')}
            onChanged={onChanged}
            onToast={showToast}
          />
        ) : tab === 'order' ? (
          <OrderScreen reloadKey={reloadKey} onChanged={onChanged} onToast={showToast} onOpenProduct={openProduct} />
        ) : tab === 'stats' ? (
          <StatsScreen onOpenProduct={openProduct} onGoFill={() => goTab('fill')} reloadKey={reloadKey} />
        ) : (
          <AddProductScreen onChanged={onChanged} onToast={showToast} />
        )}
      </main>
      <Toast toast={toast} onDone={() => setToast(null)} />
      <BottomTabBar active={detailOpen ? 'inventory' : tab} onChange={goTab} orderCount={orderCount} />
    </div>
  );
}
