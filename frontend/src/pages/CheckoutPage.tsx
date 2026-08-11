import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BackgroundStickers } from '../components/BackgroundStickers';
import { addCartItem, getCart, removeCartItem, updateCartItem } from '../api/cart';
import { placeCheckout } from '../api/checkout';
import { listProducts } from '../api/products';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { publishCartCount } from '../lib/cartEvents';
import { useToast, ToastStack } from '../components/Toast';
import type { CartView } from '../types/cart';
import type { Address } from '../types/address';
import type { OrderView } from '../types/order';
import type { ShipmentView } from '../types/shipment';
import styles from './CheckoutPage.module.css';
import { publishDopumBalance } from '../lib/dopumEvents';

const EMPTY_ADDRESS: Address = { line1: '', city: '', state: '', zip: '' };

// A guest who fills out the address form and then gets sent to /login to
// finish checking out would otherwise come back to a blank form — stash it
// here across that redirect and restore it on mount.
const SAVED_ADDRESS_KEY = 'dpmn_checkout_address';

function loadSavedAddress(): Address {
  try {
    const raw = sessionStorage.getItem(SAVED_ADDRESS_KEY);
    return raw ? { ...EMPTY_ADDRESS, ...JSON.parse(raw) } : EMPTY_ADDRESS;
  } catch {
    return EMPTY_ADDRESS;
  }
}

export function CheckoutPage() {
  const { user, isLoading: isLoadingUser } = useCurrentUser();
  const navigate = useNavigate();
  const { toasts, showToast } = useToast();

  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  const [isSeedingTestProducts, setIsSeedingTestProducts] = useState(false);

  const [address, setAddress] = useState<Address>(loadSavedAddress);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderView | null>(null);
  const [shipments, setShipments] = useState<ShipmentView[] | null>(null);
  const [pendingScavengerHuntToast, setPendingScavengerHuntToast] = useState<string | null>(null);

  async function loadCart() {
    setIsLoading(true);

    try {
      const cartView = await getCart();
      setCart(cartView);
      publishCartCount(cartView.itemCount);
      setError('');
    } catch (requestError) {
      console.error('Failed to load cart.');
      console.error(requestError);
      setError('Could not load cart.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  useEffect(() => {
    if (!shipments || !pendingScavengerHuntToast) {
      return;
    }

    showToast(pendingScavengerHuntToast);
    setPendingScavengerHuntToast(null);
  }, [pendingScavengerHuntToast, shipments, showToast]);

  const handleQuantityChange = async (productId: string, quantity: number) => {
    setIsUpdating(true);

    try {
      const result = await updateCartItem(productId, quantity);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
    } catch (requestError) {
      console.error('Failed to update cart item.');
      console.error(requestError);
      setError('Could not update cart item.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async (productId: string) => {
    setIsUpdating(true);

    try {
      const result = await removeCartItem(productId);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
    } catch (requestError) {
      console.error('Failed to remove cart item.');
      console.error(requestError);
      setError('Could not remove cart item.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Dev-only test helper — ProductViewPage's "Add to Cart" isn't wired to the
  // cart API yet, so this is a quick way to get real products into the cart
  // to exercise checkout. Pulls from GET /api/products, not fabricated ids.
  const handleAddTestProducts = async () => {
    setIsSeedingTestProducts(true);
    setError('');

    try {
      const { data: products } = await listProducts({ page: 1, limit: 3 });

      if (products.length === 0) {
        setError('No products found to add — seed some products first.');
        return;
      }

      for (const product of products) {
        await addCartItem(product.id, 1);
      }

      await loadCart();
    } catch (requestError) {
      console.error('Failed to add test products.');
      console.error(requestError);
      setError('Could not add test products.');
    } finally {
      setIsSeedingTestProducts(false);
    }
  };

  const handleAddressChange = (field: keyof Address) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setAddress((current) => ({ ...current, [field]: event.target.value }));
  };

  const handlePlaceOrder = async (event: FormEvent) => {
    event.preventDefault();

    if (!user) {
      sessionStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify(address));
      navigate('/login?redirect=/checkout');
      return;
    }

    setOrderError('');
    setIsPlacingOrder(true);

    try {
      const result = await placeCheckout(address);

      if (result.userCompletedChallenge) {
        const productName = result.scavengerHuntProductName ?? 'Unknown product';
        setPendingScavengerHuntToast(`You found today's scavenger hunt item: ${productName}!`);
        console.log(
          `SUCCESS: Checkout response confirmed the daily scavenger hunt target: ${productName}`,
        );    
      }
      
      setPlacedOrder(result.order);
      setShipments(result.shipments);
      publishDopumBalance(result.currencyBalance);
      publishCartCount(0);
    } catch (requestError) {
      console.error('Failed to place order.');
      console.error(requestError);
      setOrderError(requestError instanceof Error ? requestError.message : 'Could not place order.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (shipments) {
    return (
      <div className={styles.page}>
        <ToastStack toasts={toasts} />
        <BackgroundStickers isDark={false}>
          <Navbar activeItem="Cart" />

          <main className={styles.main}>
            <section className={styles.heroCard}>
              <div className={styles.headerBlock}>
                <div>
                  <p className={styles.eyebrow}>Order placed</p>
                  <h1 className={styles.title}>You're all set</h1>
                  <p className={styles.subtitle}>
                    Order #{placedOrder?.orderId} — each item ships separately, track any of them below.
                  </p>
                </div>
              </div>

              <div className={styles.confirmationList}>
                {shipments.map((shipment) => (
                  <article key={shipment.id} className={styles.confirmationItem}>
                    <div className={styles.confirmationImage}>
                      {shipment.productImageURL ? (
                        <img src={shipment.productImageURL} alt={shipment.productName} className={styles.image} />
                      ) : null}
                    </div>

                    <div className={styles.itemInfo}>
                      <h3 className={styles.itemName}>{shipment.productName ?? 'Item'}</h3>
                      <p className={styles.trackingNumber}>Tracking #{shipment.trackingNumber}</p>
                    </div>

                    <Link className={styles.trackLink} to={`/track/${shipment.trackingNumber}`}>
                      Track package
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <ToastStack toasts={toasts} />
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
              {import.meta.env.DEV && (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  disabled={isSeedingTestProducts}
                  onClick={handleAddTestProducts}
                >
                  {isSeedingTestProducts ? 'Adding...' : 'Add sample products (dev)'}
                </button>
              )}
            </div>

            {error && <div className={`${styles.feedback} ${styles.feedbackError}`}>{error}</div>}

            {isLoading ? (
              <section className={styles.emptyState}>Loading cart...</section>
            ) : !cart || cart.items.length === 0 ? (
              <section className={styles.emptyState}>
                <h2>Your cart is empty</h2>
                <p>Add something from the home page, then come back to check out.</p>
                <Link className={styles.primaryButton} to="/">
                  Browse products
                </Link>
              </section>
            ) : (
              <div className={styles.contentGrid}>
                <div className={styles.cartPanel}>
                  <div className={styles.panelHeader}>
                    <h2 className={styles.panelTitle}>Your cart</h2>
                    <span className={styles.panelBadge}>{cart.itemCount} item(s)</span>
                  </div>

                  <div className={styles.itemList}>
                    {cart.items.map((item) => (
                      <article key={item.productId} className={styles.cartItem}>
                        <div className={styles.itemImage}>
                          {item.listingImageURL ? (
                            <img src={item.listingImageURL} alt={item.name} className={styles.image} />
                          ) : null}
                        </div>

                        <div className={styles.itemInfo}>
                          <h3 className={styles.itemName}>{item.name}</h3>
                          <p className={styles.itemPrice}>{item.price.toFixed(2)} Dopum each</p>
                        </div>

                        <div className={styles.itemActions}>
                          <div className={styles.quantityControls}>
                            <button
                              type="button"
                              className={styles.qtyButton}
                              disabled={isUpdating || item.quantity === 1}
                              onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                            >
                              -
                            </button>
                            <span className={styles.quantity}>{item.quantity}</span>
                            <button
                              type="button"
                              className={styles.qtyButton}
                              disabled={isUpdating}
                              onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <div className={styles.lineSubtotalWrap}>
                            <span className={styles.lineSubtotal}>{item.lineTotal.toFixed(2)} Dopum</span>
                            <button
                              type="button"
                              className={styles.removeButton}
                              disabled={isUpdating}
                              onClick={() => handleRemove(item.productId)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <aside className={styles.summaryPanel}>
                  <div className={styles.summaryHeader}>
                    <h2 className={styles.panelTitle}>Order summary</h2>
                  </div>

                  <div className={styles.summaryRow}>
                    <span>Subtotal</span>
                    <span>{cart.subtotal.toFixed(2)} Dopum</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Your balance</span>
                    <span>{(user?.currencyBalance ?? 0).toFixed(2)} Dopum</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Balance after checkout</span>
                    <span>{Math.max(0, (user?.currencyBalance ?? 0) - cart.subtotal).toFixed(2)} Dopum</span>
                  </div>

                  <form className={styles.addressForm} onSubmit={handlePlaceOrder}>
                    <div className={styles.addressFieldFull}>
                      <label className={styles.formLabel} htmlFor="line1">
                        Street address
                      </label>
                      <input
                        id="line1"
                        className={styles.formInput}
                        required
                        value={address.line1}
                        onChange={handleAddressChange('line1')}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel} htmlFor="city">
                        City
                      </label>
                      <input
                        id="city"
                        className={styles.formInput}
                        required
                        value={address.city}
                        onChange={handleAddressChange('city')}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel} htmlFor="state">
                        State
                      </label>
                      <input
                        id="state"
                        className={styles.formInput}
                        required
                        value={address.state}
                        onChange={handleAddressChange('state')}
                      />
                    </div>

                    <div className={styles.addressFieldFull}>
                      <label className={styles.formLabel} htmlFor="zip">
                        ZIP code
                      </label>
                      <input
                        id="zip"
                        className={styles.formInput}
                        required
                        value={address.zip}
                        onChange={handleAddressChange('zip')}
                      />
                    </div>

                    {orderError && (
                      <div className={`${styles.feedback} ${styles.feedbackError} ${styles.addressFieldFull}`}>
                        {orderError}
                      </div>
                    )}

                    <div className={styles.addressFieldFull}>
                      <button
                        className={styles.primaryButton}
                        type="submit"
                        disabled={isPlacingOrder || isLoadingUser || (!!user && user.currencyBalance < cart.subtotal)}
                      >
                        {isPlacingOrder
                          ? 'Placing order...'
                          : user && user.currencyBalance < cart.subtotal
                            ? 'Not enough Dopum'
                            : user
                              ? 'Place order'
                              : 'Log in to place order'}
                      </button>
                      {user && user.currencyBalance < cart.subtotal && (
                        <p className={styles.loginHint}>
                          You need {(cart.subtotal - user.currencyBalance).toFixed(2)} more Dopum to place this order.
                        </p>
                      )}
                      {!isLoadingUser && !user && (
                        <p className={styles.loginHint}>
                          You'll need an account to complete checkout — your cart will be waiting for you after you{' '}
                          <Link to="/login">log in</Link>.
                        </p>
                      )}
                    </div>
                  </form>
                </aside>
              </div>
            )}
          </section>
        </main>
      </BackgroundStickers>
    </div>
  );
}
