import { useCallback, useEffect, useState } from 'react';
import { useIAP } from 'expo-iap';
import { loadProCache, saveProCache } from '../lib/storage';
import { PRO_SKU } from '../lib/theme';

/** One-time, non-consumable "Pro" unlock through the App Store. */
export function usePro() {
  const [isPro, setIsPro] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const unlock = useCallback(() => {
    setIsPro(true);
    saveProCache(true);
  }, []);

  const { connected, products, availablePurchases, fetchProducts, requestPurchase, finishTransaction, restorePurchases } =
    useIAP({
      onPurchaseSuccess: async (purchase) => {
        if (purchase.productId === PRO_SKU) {
          unlock();
          setMessage('Pro unlocked. Thank you!');
        }
        await finishTransaction({ purchase, isConsumable: false });
        setBusy(false);
      },
      onPurchaseError: (e) => {
        setBusy(false);
        if (e.code !== 'user-cancelled') setMessage(e.message || 'Purchase failed. Please try again.');
      },
      onError: () => setBusy(false),
    });

  useEffect(() => {
    loadProCache().then((on) => on && setIsPro(true));
  }, []);

  useEffect(() => {
    if (connected) fetchProducts({ skus: [PRO_SKU], type: 'in-app' });
  }, [connected, fetchProducts]);

  useEffect(() => {
    if (availablePurchases.some((p) => p.productId === PRO_SKU)) unlock();
  }, [availablePurchases, unlock]);

  const product = products.find((p) => p.id === PRO_SKU);

  const buy = useCallback(async () => {
    setMessage(null);
    if (!connected) {
      setMessage('The App Store is not reachable right now.');
      return;
    }
    setBusy(true);
    try {
      await requestPurchase({ request: { apple: { sku: PRO_SKU }, google: { skus: [PRO_SKU] } }, type: 'in-app' });
    } catch {
      setBusy(false);
    }
  }, [connected, requestPurchase]);

  const restore = useCallback(async () => {
    setMessage(null);
    setBusy(true);
    try {
      await restorePurchases();
      setMessage('Purchases restored.');
    } catch {
      setMessage('Nothing to restore, or the App Store is unreachable.');
    } finally {
      setBusy(false);
    }
  }, [restorePurchases]);

  return { isPro, busy, message, price: product?.displayPrice ?? '$4.99', buy, restore };
}
