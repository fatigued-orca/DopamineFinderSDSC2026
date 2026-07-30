import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clearCart, getCart, removeCartItem, updateCartItem } from "../api/cart";
import { ApiError } from "../api/client";
import { Navbar } from "../components/Navbar";
import { publishCartCount } from "../lib/cartEvents";
import type { CartView } from "../types/cart";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);

  async function loadCart() {
    setIsLoading(true);

    try {
      const cartView = await getCart();
      setCart(cartView);
      publishCartCount(cartView.itemCount);
      setError("");
      setRequiresLogin(false);
    } catch (requestError) {
      console.error("Failed to load cart.");
      console.error(requestError);
      const unauthorized = requestError instanceof ApiError && requestError.status === 401;
      setRequiresLogin(unauthorized);
      setError(unauthorized ? "Please log in to view your cart." : "Could not load cart.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  const handleQuantityChange = async (productId: string, quantity: number) => {
    setIsUpdating(true);
    setMessage("");
    setError("");

    try {
      const result = await updateCartItem(productId, quantity);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      setMessage(result.message);
    } catch (requestError) {
      console.error("Failed to update cart item.");
      console.error(requestError);
      setError("Could not update cart item.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async (productId: string) => {
    setIsUpdating(true);
    setMessage("");
    setError("");

    try {
      const result = await removeCartItem(productId);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      setMessage(result.message);
    } catch (requestError) {
      console.error("Failed to remove cart item.");
      console.error(requestError);
      setError("Could not remove cart item.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClear = async () => {
    setIsUpdating(true);
    setMessage("");
    setError("");

    try {
      const result = await clearCart();
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
      setMessage(result.message);
    } catch (requestError) {
      console.error("Failed to clear cart.");
      console.error(requestError);
      setError("Could not clear cart.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.contentWrapper}>
        <Navbar activeItem="Cart" />

        <main className={styles.main}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Cart</h1>
              <p className={styles.subtitle}>Review your selected items before checkout.</p>
            </div>

            {cart && cart.items.length > 0 && (
              <button className={styles.secondaryButton} type="button" onClick={handleClear} disabled={isUpdating}>
                Clear cart
              </button>
            )}
          </header>

          {(message || error) && (
            <div className={`${styles.feedback} ${error ? styles.feedbackError : ""}`}>{error || message}</div>
          )}

          {isLoading ? (
            <section className={styles.emptyState}>Loading cart...</section>
          ) : !cart || cart.items.length === 0 ? (
            <section className={styles.emptyState}>
              {error ? (
                <>
                  <h2>Cart unavailable</h2>
                  <p>{requiresLogin ? "Your cart is connected to your account." : "Make sure the backend is running, then try again."}</p>
                  {requiresLogin ? (
                    <Link className={styles.primaryLink} to="/login">Log in</Link>
                  ) : (
                    <button className={styles.primaryLink} type="button" onClick={loadCart}>Try again</button>
                  )}
                </>
              ) : (
                <>
                  <h2>Your cart is empty</h2>
                  <p>Add something from the home page and it will show up here.</p>
                  <Link className={styles.primaryLink} to="/">
                    Browse products
                  </Link>
                </>
              )}
            </section>
          ) : (
            <section className={styles.cartLayout}>
              <div className={styles.items}>
                {cart.items.map((item) => (
                  <article className={styles.cartItem} key={item.productId}>
                    <div className={styles.itemImage}>
                      {item.listingImageURL ? (
                        <img src={item.listingImageURL} alt={item.name} />
                      ) : (
                        <span>{item.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>

                    <div className={styles.itemInfo}>
                      <h2>{item.name}</h2>
                      <p>${item.price.toFixed(2)} each</p>
                    </div>

                    <div className={styles.quantityControls}>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.productId, Math.max(1, item.quantity - 1))}
                        disabled={isUpdating || item.quantity === 1}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                        disabled={isUpdating}
                      >
                        +
                      </button>
                    </div>

                    <div className={styles.lineTotal}>${item.lineTotal.toFixed(2)}</div>

                    <button
                      className={styles.removeButton}
                      type="button"
                      onClick={() => handleRemove(item.productId)}
                      disabled={isUpdating}
                    >
                      Remove
                    </button>
                  </article>
                ))}
              </div>

              <aside className={styles.summary}>
                <h2>Summary</h2>
                <div className={styles.summaryRow}>
                  <span>Items</span>
                  <strong>{cart.itemCount}</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <strong>${cart.subtotal.toFixed(2)}</strong>
                </div>
                <button className={styles.checkoutButton} type="button" disabled>
                  Checkout soon
                </button>
              </aside>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
