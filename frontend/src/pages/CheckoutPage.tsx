import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { BackgroundStickers } from '../components/BackgroundStickers';
import { getCart, removeCartItem, updateCartItem } from '../api/cart';
import { placeCheckout } from '../api/checkout';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { publishCartCount } from '../lib/cartEvents';
import { publishDopumBalance } from '../lib/dopumEvents';
import { restoreStashedCartItems } from '../lib/cartStash';
import { useToast, ToastStack } from '../components/Toast';
import { DPMNcoloring } from '../lib/dpmncoloring';
import { buildLoginPath } from '../lib/authRedirect';
import type { CartView } from '../types/cart';
import type { Address } from '../types/address';
import type { OrderView } from '../types/order';
import type { ShipmentView } from '../types/shipment';
import styles from './CheckoutPage.module.css';

const EMPTY_ADDRESS: Address = { line1: '', city: '', state: '', zip: '' };

// A guest who fills out the address form and then gets sent to /login to
// finish checking out would otherwise come back to a blank form — stash it
// here across that redirect and restore it on mount.
const SAVED_ADDRESS_KEY = 'dpmn_checkout_address';

function loadSavedAddress(): Address {
  try {
    const raw = sessionStorage.getItem(SAVED_ADDRESS_KEY);
    sessionStorage.removeItem(SAVED_ADDRESS_KEY);
    return raw ? { ...EMPTY_ADDRESS, ...JSON.parse(raw) } : EMPTY_ADDRESS;
  } catch {
    return EMPTY_ADDRESS;
  }
}

export function CheckoutPage() {
  const { user, isLoading: isLoadingUser } = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, showToast } = useToast();

  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  const [address, setAddress] = useState<Address>(loadSavedAddress);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderView | null>(null);
  const [shipments, setShipments] = useState<ShipmentView[] | null>(null);
  const [pendingScavengerHuntToast, setPendingScavengerHuntToast] = useState<string | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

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

  const handleAddressChange = (field: keyof Address) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setAddress((current) => ({ ...current, [field]: event.target.value }));
  };

  const handlePlaceOrder = async (event: FormEvent) => {
    event.preventDefault();

    if (!user) {
      sessionStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify(address));
      navigate(buildLoginPath(location.pathname, location.search));
      return;
    }

    setOrderError('');
    setIsPlacingOrder(true);

    try {
      const result = await placeCheckout(address);

      if (result.userCompletedChallenge) {
        const productName = result.scavengerHuntProductName ?? 'Unknown product';
        const levelUpSuffix = result.leveledUp ? ` Level up! You're now level ${result.newLevel}.` : '';
        setPendingScavengerHuntToast(`You found today's scavenger hunt item: ${productName}!${levelUpSuffix}`);
        console.log(
          `SUCCESS: Checkout response confirmed the daily scavenger hunt target: ${productName}`,
        );
      }
      
      setPlacedOrder(result.order);
      setShipments(result.shipments);
      publishDopumBalance(result.currencyBalance);
      publishCartCount(0);

      // If this checkout was for a gift, whatever was in the cart before
      // "Add as Gift" cleared it is waiting in the stash — put it back now
      // that the gift itself has been paid for.
      const restoredCart = await restoreStashedCartItems();
      if (restoredCart) {
        publishCartCount(restoredCart.itemCount);
      }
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
        <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
          <Navbar activeItem="Cart" />

          <main className={`${styles.main} dpmn-section`}>
            <div>
              <p className="dpmn-eyebrow dpmn-eyebrow-pink">Order placed</p>
              <h1 className="dpmn-page-title">You're all set!</h1>
              <p className="dpmn-supporting-text">
                Order #{placedOrder?.orderId} — each item ships separately, track any of them below.
              </p>
            </div>
            <div
              className="dpmn-card dpmn-card-padded dpmn-card-orange dpmn-card-interactive"
              onMouseEnter={() => setHoveredCardColor(DPMNcoloring.orange)}
              onMouseLeave={() => setHoveredCardColor(null)}
            >
              <p className="dpmn-eyebrow dpmn-eyebrow-pink">Order Claim</p>
              <p className="dpmn-supporting-text">
                Remember to claim your orders in your <Link to="/profile">profile</Link> within 2 days of
                delivery to earn their XP reward!
              </p>
            </div>
            <div
              className="dpmn-card dpmn-card-padded dpmn-card-blue dpmn-card-interactive"
              onMouseEnter={() => setHoveredCardColor(DPMNcoloring.blue)}
              onMouseLeave={() => setHoveredCardColor(null)}
            >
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
                      <p className={`dpmn-supporting-text ${styles.trackingNumber}`}>
                        Tracking #{shipment.trackingNumber}
                      </p>
                    </div>

                    <Link className={styles.trackLink} to={`/track/${shipment.trackingNumber}`}>
                      Track package
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <ToastStack toasts={toasts} />
      <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
        <Navbar activeItem="Cart" />

        <main className={`${styles.main} dpmn-section`}>
          <div className={styles.headerBlock}>
            <div>
              <p className="dpmn-eyebrow dpmn-eyebrow-pink">Checkout</p>
              <h1 className="dpmn-page-title">Review your order</h1>
              <p className="dpmn-supporting-text">Secure checkout with live totals and a clean summary for your cart.</p>
            </div>
          </div>

          {error && <div className={styles.feedback}>{error}</div>}

          {isLoading ? (
            <p className="dpmn-supporting-text">Loading cart...</p>
          ) : !cart || cart.items.length === 0 ? (
            <section className={styles.emptyState}>
              <h2>Your cart is empty</h2>
              <p className="dpmn-supporting-text">Add something from the home page, then come back to check out.</p>
              <Link className="dpmn-button dpmn-button-primary" to="/">
                Browse products
              </Link>
            </section>
          ) : (
            <div className={styles.contentGrid}>
              <div
                className="dpmn-card dpmn-card-padded dpmn-card-gold dpmn-card-interactive"
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <div className={styles.panelHeader}>
                  <h2>Your cart</h2>
                  <span className="dpmn-badge dpmn-badge-pink">{cart.itemCount} item(s)</span>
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
                        <p className={`dpmn-supporting-text ${styles.itemPrice}`}>{item.price.toFixed(2)} Dopums each</p>
                      </div>

                      <div className={styles.quantityControls}>
                        <button
                          type="button"
                          className={`${styles.qtyButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
                          disabled={isUpdating || item.quantity === 1}
                          onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className={styles.quantity}>{item.quantity}</span>
                        <button
                          type="button"
                          className={`${styles.qtyButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
                          disabled={isUpdating}
                          onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <div className={styles.lineSubtotalWrap}>
                        <span className={styles.lineSubtotal}>{item.lineTotal.toFixed(2)} Dopums</span>
                        <button
                          type="button"
                          className="dpmn-button dpmn-button-outline-pink dpmn-button-small"
                          disabled={isUpdating}
                          onClick={() => handleRemove(item.productId)}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <aside
                className="dpmn-card dpmn-card-padded dpmn-card-pink dpmn-card-interactive"
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <h2 className={styles.summaryHeader}>Order summary</h2>

                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>{cart.subtotal.toFixed(2)} Dopums</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Your balance</span>
                  <span>{(user?.currencyBalance ?? 0).toFixed(2)} Dopums</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Balance after checkout</span>
                  <span>{Math.max(0, (user?.currencyBalance ?? 0) - cart.subtotal).toFixed(2)} Dopums</span>
                </div>

                <form className={styles.addressForm} onSubmit={handlePlaceOrder}>
                  <div className={styles.addressFieldFull}>
                    <label className="dpmn-label" htmlFor="line1">
                      Street address
                    </label>
                    <input
                      id="line1"
                      className="dpmn-input"
                      required
                      value={address.line1}
                      onChange={handleAddressChange('line1')}
                    />
                  </div>

                  <div>
                    <label className="dpmn-label" htmlFor="city">
                      City
                    </label>
                    <input
                      id="city"
                      className="dpmn-input"
                      required
                      value={address.city}
                      onChange={handleAddressChange('city')}
                    />
                  </div>

                  <div>
                    <label className="dpmn-label" htmlFor="state">
                      State
                    </label>
                    <input
                      id="state"
                      className="dpmn-input"
                      required
                      value={address.state}
                      onChange={handleAddressChange('state')}
                    />
                  </div>

                  <div className={styles.addressFieldFull}>
                    <label className="dpmn-label" htmlFor="zip">
                      ZIP code
                    </label>
                    <input
                      id="zip"
                      className="dpmn-input"
                      required
                      value={address.zip}
                      onChange={handleAddressChange('zip')}
                    />
                  </div>

                  {orderError && (
                    <div className={`${styles.feedback} ${styles.addressFieldFull}`}>{orderError}</div>
                  )}

                  <div className={styles.addressFieldFull}>
                    <button
                      className="dpmn-button dpmn-button-primary"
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
                      <p className={`dpmn-supporting-text ${styles.loginHint}`}>
                        You need {(cart.subtotal - user.currencyBalance).toFixed(2)} more Dopum to place this order.
                      </p>
                    )}
                    {!isLoadingUser && !user && (
                      <p className={`dpmn-supporting-text ${styles.loginHint}`}>
                        You'll need an account to complete checkout — your cart will be waiting for you after you{' '}
                        <Link to="/login">log in</Link>.
                      </p>
                    )}
                  </div>
                </form>
              </aside>
            </div>
          )}
        </main>
      </BackgroundStickers>
    </div>
  );
}
