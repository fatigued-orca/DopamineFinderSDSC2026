import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCart } from "../api/cart";
import { ApiError } from "../api/client";
import { listFriends } from "../api/friends";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { Navbar } from "../components/Navbar";
import { ClockIcon, UsersIcon } from "../components/icons";
import type { CartView } from "../types/cart";
import type { FriendView } from "../types/friend";
import styles from "./GiftingPage.module.css";

const MESSAGE_MAX_LENGTH = 300;

type RecipientMode = "friend" | "code";

export function GiftingPage() {
  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  const [friends, setFriends] = useState<FriendView[]>([]);
  const [recipientMode, setRecipientMode] = useState<RecipientMode>("friend");
  const [selectedFriendId, setSelectedFriendId] = useState("");
  const [friendCodeInput, setFriendCodeInput] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      setIsLoading(true);

      try {
        const cartView = await getCart();
        if (cancelled) return;
        setCart(cartView);
        setError("");
        setRequiresLogin(false);
      } catch (requestError) {
        if (cancelled) return;
        console.error("Failed to load cart for gifting.");
        console.error(requestError);
        const unauthorized = requestError instanceof ApiError && requestError.status === 401;
        setRequiresLogin(unauthorized);
        setError(unauthorized ? "Please log in to send a gift." : "Could not load your gift items.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadCart();
    return () => {
      cancelled = true;
    };
  }, []);

  // Recipient picker itself is real — the friends list backs the dropdown —
  // but nothing downstream consumes the selection yet, that's the teammate's part.
  useEffect(() => {
    let cancelled = false;

    listFriends()
      .then((result) => {
        if (!cancelled) setFriends(result);
      })
      .catch(() => {
        if (!cancelled) setFriends([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const items = cart?.items ?? [];

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false}>
        <Navbar />

        <main className={styles.main}>
          <h1 className={styles.title}>Send a Gift</h1>
          <p className={styles.subtitle}>Pick items, choose who it's for, and add a note — all in one place.</p>

          {isLoading ? (
            <div className={styles.centeredMessage}>Loading your gift items…</div>
          ) : requiresLogin ? (
            <div className={styles.accessMessage}>
              <h2>Log in to send a gift</h2>
              <p>Your cart and gift details are connected to your account.</p>
              <Link to="/login" className={styles.loginLink}>Log in</Link>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.accessMessage}>
              <h2>No items to gift yet</h2>
              <p>Add something to your cart, then come back here to send it as a gift.</p>
              <Link to="/products" className={styles.loginLink}>Browse products</Link>
            </div>
          ) : (
            <>
              {error && <div className={styles.feedback}>{error}</div>}

              <section className={`${styles.panel} ${styles.itemsPanel}`}>
                <header className={styles.panelHeader}>
                  <h2 className={styles.eyebrow}>
                    <span aria-hidden="true">🎁</span> Gift items
                  </h2>
                  <span className={styles.panelHint}>From your cart</span>
                </header>

                <ul className={styles.itemList}>
                  {items.map((item) => (
                    <li key={item.productId} className={styles.itemRow}>
                      <div className={styles.itemImage}>
                        {item.listingImageURL ? (
                          <img src={item.listingImageURL} alt={item.name} />
                        ) : (
                          <span>{item.name.charAt(0).toUpperCase()}</span>
                        )}
                      </div>

                      <div className={styles.itemInfo}>
                        <strong>{item.name}</strong>
                        <span>
                          ${item.price.toFixed(2)} · qty {item.quantity}
                        </span>
                      </div>

                      {/* Placeholder controls — teammate is wiring the real gift-item picker. */}
                      <div className={styles.itemGiftActions}>
                        <button type="button" className={styles.ghostButton} disabled title="Coming soon">
                          + Add gift
                        </button>
                        <button type="button" className={styles.ghostButton} disabled title="Coming soon">
                          − Remove gift
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={`${styles.panel} ${styles.recipientPanel}`}>
                <header className={styles.panelHeader}>
                  <h2 className={styles.eyebrow}>
                    <UsersIcon color="#a236ff" size={14} /> Recipient
                  </h2>
                </header>
                <div className={styles.recipientBody}>
                  <div className={styles.recipientTabs}>
                    <button
                      type="button"
                      className={`${styles.recipientTab} ${recipientMode === "friend" ? styles.recipientTabActive : ""}`}
                      onClick={() => setRecipientMode("friend")}
                    >
                      From friends
                    </button>
                    <button
                      type="button"
                      className={`${styles.recipientTab} ${recipientMode === "code" ? styles.recipientTabActive : ""}`}
                      onClick={() => setRecipientMode("code")}
                    >
                      Friend code
                    </button>
                  </div>

                  {recipientMode === "friend" ? (
                    <select
                      className={styles.recipientSelect}
                      value={selectedFriendId}
                      onChange={(event) => setSelectedFriendId(event.target.value)}
                      aria-label="Choose a friend"
                    >
                      <option value="">{friends.length === 0 ? "No friends yet" : "Choose a friend…"}</option>
                      {friends.map((friend) => (
                        <option key={friend.id} value={friend.id}>
                          {friend.name ?? "DPMN Friend"}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={styles.recipientCodeInput}
                      value={friendCodeInput}
                      onChange={(event) => setFriendCodeInput(event.target.value)}
                      placeholder="Enter 8-digit friend code"
                      aria-label="Friend code"
                      maxLength={8}
                      inputMode="numeric"
                      pattern="[0-9]{8}"
                    />
                  )}

                  <p className={styles.recipientHint}>
                    Recipient selection isn't wired up to sending yet — this just picks who it's for.
                  </p>
                </div>
              </section>

              <section className={`${styles.panel} ${styles.messagePanel}`}>
                <header className={styles.panelHeader}>
                  <h2 className={styles.eyebrow}>Gift message</h2>
                  <span className={styles.panelHint}>
                    {giftMessage.length}/{MESSAGE_MAX_LENGTH}
                  </span>
                </header>
                <textarea
                  className={styles.messageInput}
                  value={giftMessage}
                  maxLength={MESSAGE_MAX_LENGTH}
                  onChange={(event) => setGiftMessage(event.target.value)}
                  placeholder="Write a note to go with this gift…"
                  rows={4}
                />
              </section>

              <section className={`${styles.panel} ${styles.deliveryPanel}`}>
                <header className={styles.panelHeader}>
                  <h2 className={styles.eyebrow}>
                    <ClockIcon color="#13b9ee" /> Delivery
                  </h2>
                  <span className={styles.badgeSoon}>Coming soon</span>
                </header>
                <div className={styles.placeholderBody}>
                  <p>Pick a date to have this gift arrive.</p>
                  <button type="button" className={styles.secondaryButton} disabled title="Coming soon">
                    Schedule delivery
                  </button>
                </div>
              </section>

              <div className={styles.continueBar}>
                <button type="button" className={styles.continueButton} disabled title="Coming soon">
                  Continue to payment
                </button>
              </div>
            </>
          )}
        </main>
      </BackgroundStickers>
    </div>
  );
}
