const CART_COUNT_CHANGED_EVENT = "dpmn:cart-count-changed";

export function publishCartCount(itemCount: number): void {
  window.dispatchEvent(
    new CustomEvent<number>(CART_COUNT_CHANGED_EVENT, {
      detail: itemCount,
    }),
  );
}

export function subscribeToCartCount(listener: (itemCount: number) => void): () => void {
  const handleCartCountChanged = (event: Event) => {
    listener((event as CustomEvent<number>).detail);
  };

  window.addEventListener(CART_COUNT_CHANGED_EVENT, handleCartCountChanged);
  return () => window.removeEventListener(CART_COUNT_CHANGED_EVENT, handleCartCountChanged);
}
