import { useMemo, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { BackgroundStickers } from '../components/BackgroundStickers';
import styles from './CheckoutPage.module.css';

type CartItem = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  quantity: number;
};

const starterItems: CartItem[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
    quantity: 1,
  },
  {
    id: '2',
    name: 'Ceramic Travel Mug',
    price: 24.5,
    imageUrl: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=500&q=80',
    quantity: 2,
  },
];

export function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>(starterItems);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const updateQuantity = (id: string, delta: number) => {
    setItems((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter((item) => item.quantity > 0));
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false}>
        <Navbar activeItem="Cart" />

        <main className={styles.main}>
          <section className={styles.heroCard}>
            <div className={styles.headerBlock}>
              <div>
                <p className={styles.eyebrow}>Checkout</p>
                <h1 className={styles.title}>Review your order</h1>
                <p className={styles.subtitle}>Secure checkout with live totals and a clean summary for your cart.</p>
              </div>
              <div className={styles.actionStack}>
                <button className={styles.primaryButton}>Continue to payment</button>
                <button className={styles.secondaryButton}>Create account</button>
                <button className={styles.secondaryButton}>Log in</button>
                <button className={styles.secondaryButton}>Save cart</button>
              </div>
            </div>

            <div className={styles.contentGrid}>
              <div className={styles.cartPanel}>
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>Your cart</h2>
                  <span className={styles.panelBadge}>{items.length} item(s)</span>
                </div>

                <div className={styles.itemList}>
                  {items.map((item) => {
                    const lineSubtotal = item.price * item.quantity;

                    return (
                      <article key={item.id} className={styles.cartItem}>
                        <div className={styles.itemImage}>
                          {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className={styles.image} /> : null}
                        </div>

                        <div className={styles.itemInfo}>
                          <h3 className={styles.itemName}>{item.name}</h3>
                          <p className={styles.itemPrice}>${item.price.toFixed(2)} each</p>
                        </div>

                        <div className={styles.itemActions}>
                          <div className={styles.quantityControls}>
                            <button type="button" className={styles.qtyButton} onClick={() => updateQuantity(item.id, -1)}>-</button>
                            <span className={styles.quantity}>{item.quantity}</span>
                            <button type="button" className={styles.qtyButton} onClick={() => updateQuantity(item.id, 1)}>+</button>
                          </div>
                          <div className={styles.lineSubtotalWrap}>
                            <span className={styles.lineSubtotal}>${lineSubtotal.toFixed(2)}</span>
                            <button type="button" className={styles.removeButton} onClick={() => removeItem(item.id)}>Remove</button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              <aside className={styles.summaryPanel}>
                <div className={styles.summaryHeader}>
                  <h2 className={styles.panelTitle}>Order summary</h2>
                </div>

                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                <div className={styles.summaryCard}>
                  <h3 className={styles.summaryCardTitle}>Delivery</h3>
                  <p className={styles.summaryCardText}>Estimated arrival in 2–4 business days.</p>
                </div>
              </aside>
            </div>
          </section>
        </main>
      </BackgroundStickers>
    </div>
  );
}
