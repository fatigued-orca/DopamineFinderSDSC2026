import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clearCart, getCart, removeCartItem, updateCartItem } from "../api/cart";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { Navbar } from "../components/Navbar";
import { ToastStack, useToast } from "../components/Toast";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { publishCartCount } from "../lib/cartEvents";
import { restoreStashedCartItems } from "../lib/cartStash";
import { DPMNcoloring } from "../lib/dpmncoloring";
import type { CartView } from "../types/cart";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { user, isLoading: isUserLoading } = useCurrentUser();
  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  const { toasts, showToast } = useToast();

  const loadCart = useCallback(async () => {
    setIsLoading(true);

    try {
      const cartView = await getCart();
      setCart(cartView);
      publishCartCount(cartView.itemCount);
      setError("");
    } catch (requestError) {
      console.error("Failed to load cart.");
      console.error(requestError);
      setError("Could not load cart.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isUserLoading) return;
    void loadCart();
  }, [isUserLoading, user, loadCart]);

  // Safety net for an abandoned gift flow: if "Add as Gift" stashed the
  // user's real cart and they never made it back through checkout to
  // restore it, put it back the next time they land on their actual cart.
  useEffect(() => {
    if (isUserLoading || !user) return;

    restoreStashedCartItems().then((restoredCart) => {
      if (restoredCart) {
        setCart(restoredCart);
        publishCartCount(restoredCart.itemCount);
      }
    });
  }, [isUserLoading, user]);

  const handleQuantityChange = async (productId: string, quantity: number) => {
    setIsUpdating(true);
    setError("");

    try {
      const result = await updateCartItem(productId, quantity);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      showToast(result.message);
    } catch (requestError) {
      console.error("Failed to update cart item.");
      console.error(requestError);
      showToast("Could not update cart item.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async (productId: string) => {
    setIsUpdating(true);
    setError("");

    try {
      const result = await removeCartItem(productId);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      showToast(result.message);
    } catch (requestError) {
      console.error("Failed to remove cart item.");
      console.error(requestError);
      showToast("Could not remove cart item.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClear = async () => {
    setIsUpdating(true);
    setError("");

    try {
      const result = await clearCart();
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      showToast(result.message);
    } catch (requestError) {
      console.error("Failed to clear cart.");
      console.error(requestError);
      showToast("Could not clear cart.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <ToastStack toasts={toasts} />
      <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
        <div className={styles.contentWrapper}>
          <Navbar activeItem="Cart" />

          <main className={styles.main}>
          <header className={styles.header}>
            <div>
              <h1 className={`${styles.title} dpmn-page-title`}>Cart</h1>
              <p className={`${styles.subtitle} dpmn-supporting-text`}>Review your selected items before checkout.</p>
            </div>

            {cart && cart.items.length > 0 && (
              <button
                className={`${styles.secondaryButton} dpmn-button dpmn-button-outline-pink dpmn-button-small`}
                type="button"
                onClick={handleClear}
                disabled={isUpdating}
              >
                Clear cart
              </button>
            )}
          </header>

          {isUserLoading || isLoading ? (
            <section className={styles.emptyState}>Loading cart...</section>
          ) : !cart || cart.items.length === 0 ? (
            <section className={`${styles.emptyState} dpmn-card dpmn-card-multicolor`}>
              {error ? (
                <>
                  <h2>Cart unavailable</h2>
                  <p>Make sure the backend is running, then try again.</p>
                  <button
                    className={`${styles.primaryLink} dpmn-button dpmn-button-lime`}
                    type="button"
                    onClick={loadCart}
                  >
                    Try again
                  </button>
                </>
              ) : (
                <>
                  <h2>Your cart is empty</h2>
                  <p>Add something from the home page and it will show up here.</p>
                  <Link className={`${styles.primaryLink} dpmn-button dpmn-button-lime`} to="/">
                    Browse products
                  </Link>
                </>
              )}
            </section>
          ) : (
            <section className={styles.cartLayout}>
              <div className={styles.items}>
                {cart.items.map((item) => (
                  <article
                    className={`${styles.cartItem} dpmn-card dpmn-card-interactive dpmn-card-gold`}
                    key={item.productId}
                    onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
                    onMouseLeave={() => setHoveredCardColor(null)}
                  >
                    <div className={styles.itemImage}>
                      {item.listingImageURL ? (
                        <img src={item.listingImageURL} alt={item.name} />
                      ) : (
                        <span>{item.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>

                    <div className={styles.itemInfo}>
                      <h2>{item.name}</h2>
                      <p>{item.price.toFixed(2)} Dopums each</p>
                    </div>

                    <div className={styles.quantityControls}>
                      <button
                        type="button"
                        className="dpmn-button dpmn-button-secondary dpmn-button-pill"
                        onClick={() => handleQuantityChange(item.productId, Math.max(1, item.quantity - 1))}
                        disabled={isUpdating || item.quantity === 1}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="dpmn-button dpmn-button-secondary dpmn-button-pill"
                        onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                        disabled={isUpdating}
                      >
                        +
                      </button>
                    </div>

                    <div className={styles.priceRow}>
                      <div className={styles.lineTotal}>{item.lineTotal.toFixed(2)} Dopums</div>

                      <button
                        className={`${styles.removeButton} dpmn-button dpmn-button-outline-pink dpmn-button-small`}
                        type="button"
                        onClick={() => handleRemove(item.productId)}
                        disabled={isUpdating}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <aside
                className={`${styles.summary} dpmn-card dpmn-card-interactive dpmn-card-lime`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.lime)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <h2>Summary</h2>
                <div className={styles.summaryRow}>
                  <span>Items</span>
                  <strong>{cart.itemCount}</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <strong>{cart.subtotal.toFixed(2)} Dopums</strong>
                </div>
                {user ? (
                  <Link className={`${styles.checkoutButton} dpmn-button dpmn-button-lime`} to="/checkout">
                  Checkout
                </Link>
                ) : (
                  <>
                    <button className={`${styles.checkoutButton} dpmn-button dpmn-button-lime`} type="button" disabled>
                      Checkout
                    </button>
                    <p className={styles.checkoutPrompt}>
                      <Link to="/login?redirect=/cart">Log in</Link> to continue to checkout.
                    </p>
                  </>
                )}
              </aside>
            </section>
          )}
          </main>
        </div>
      </BackgroundStickers>
    </div>
  );
}
