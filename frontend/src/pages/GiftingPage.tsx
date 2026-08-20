import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart, removeCartItem, updateCartItem } from "../api/cart";
import { ApiError } from "../api/client";
import { listFriends } from "../api/friends";
import { createGift } from "../api/gift";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { Navbar } from "../components/Navbar";
import { ClockIcon, EnvelopeIcon, GiftIcon, UsersIcon } from "../components/icons";
import {
  combineDateAndTime,
  formatTimeZoneAbbreviation,
  getDeviceTimeZone,
  toDateInputValue,
  toTimeInputValue,
} from "../lib/format";
import { publishCartCount } from "../lib/cartEvents";
import { DPMNcoloring } from "../lib/dpmncoloring";
import type { CartView } from "../types/cart";
import type { FriendView } from "../types/friend";
import styles from "./GiftingPage.module.css";

const MESSAGE_MAX_LENGTH = 300;

type RecipientMode = "friend" | "code";
type DeliveryMode = "now" | "schedule";

export function GiftingPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [removingProductId, setRemovingProductId] = useState<string | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  // A ref, not state: guards against double-submitting an overlapping
  // request without disabling the buttons, since toggling `disabled` on
  // every click flickered the cursor between pointer and not-allowed for
  // the (usually sub-second) duration of the request.
  const isUpdatingQuantityRef = useRef(false);

  const [friends, setFriends] = useState<FriendView[]>([]);
  const [recipientMode, setRecipientMode] = useState<RecipientMode>("friend");
  const [selectedFriendId, setSelectedFriendId] = useState("");
  const [friendCodeInput, setFriendCodeInput] = useState("");

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("now");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");

  const [isSubmittingGift, setIsSubmittingGift] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const deviceTimeZone = useMemo(() => getDeviceTimeZone(), []);
  const todayValue = useMemo(() => toDateInputValue(new Date()), []);
  const scheduledFor = useMemo(
    () => combineDateAndTime(deliveryDate, deliveryTime),
    [deliveryDate, deliveryTime],
  );
  const deliveryError =
    deliveryMode === "schedule" && scheduledFor && scheduledFor.getTime() <= Date.now()
      ? "Pick a date and time in the future."
      : "";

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

  // Gifting is limited to a single product at a time (quantity is still
  // adjustable) — handleAddAsGift on the product page guarantees the cart
  // holds exactly this one item, so only the first entry is ever used here.
  const item = cart?.items[0] ?? null;

  async function handleRemoveItem(productId: string): Promise<void> {
    setRemovingProductId(productId);

    try {
      const result = await removeCartItem(productId);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not remove this item.");
    } finally {
      setRemovingProductId(null);
    }
  }

  async function handleQuantityChange(productId: string, nextQuantity: number): Promise<void> {
    if (nextQuantity < 1 || isUpdatingQuantityRef.current) return;

    isUpdatingQuantityRef.current = true;

    try {
      const result = await updateCartItem(productId, nextQuantity);
      setCart(result.cart);
      publishCartCount(result.cart.itemCount);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not update quantity.");
    } finally {
      isUpdatingQuantityRef.current = false;
    }
  }

  const hasRecipient =
    recipientMode === "friend" ? selectedFriendId !== "" : friendCodeInput.trim().length === 8;
  const hasValidDelivery = deliveryMode === "now" || (scheduledFor !== null && !deliveryError);
  const canSubmitGift = item !== null && hasRecipient && hasValidDelivery;

  async function handleContinueToPayment(): Promise<void> {
    if (!canSubmitGift || !item || isSubmittingGift) return;

    setIsSubmittingGift(true);
    setSubmitError("");

    try {
      await createGift({
        items: [{ productId: item.productId, quantity: item.quantity }],
        recipient:
          recipientMode === "friend"
            ? { mode: "friend", friendId: selectedFriendId }
            : { mode: "code", friendCode: friendCodeInput.trim() },
        message: giftMessage.trim() || undefined,
        delivery:
          deliveryMode === "now"
            ? { mode: "now" }
            : { mode: "schedule", scheduledFor: scheduledFor!.toISOString(), timeZone: deviceTimeZone },
      });

      // The gift record (recipient, message, delivery schedule) is persisted
      // independently of the order — checkout below is the same, untouched
      // flow every other purchase goes through.
      navigate("/checkout");
    } catch (requestError) {
      setSubmitError(
        requestError instanceof ApiError ? requestError.message : "Could not send this gift. Please try again.",
      );
    } finally {
      setIsSubmittingGift(false);
    }
  }

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
        <Navbar activeItem="Cart" />

        <main className={styles.main}>
          <h1 className="dpmn-page-title">Send a Gift</h1>
          <p className={`${styles.subtitle} dpmn-supporting-text`}>Set the quantity, choose who it's for, and add a note.</p>

          {isLoading ? (
            <div className={`${styles.centeredMessage} dpmn-card dpmn-card-multicolor`}>Loading your gift items…</div>
          ) : requiresLogin ? (
            <div className={`${styles.accessMessage} dpmn-card dpmn-card-multicolor`}>
              <h2>Log in to send a gift</h2>
              <p>Your cart and gift details are connected to your account.</p>
              <Link to="/login" className="dpmn-button dpmn-button-violet dpmn-button-pill">Log in</Link>
            </div>
          ) : !item ? (
            <div className={`${styles.accessMessage} dpmn-card dpmn-card-multicolor`}>
              <h2>No item selected yet</h2>
              <p>Pick a product, then choose "Add as Gift" to send it here.</p>
              <Link to="/products" className="dpmn-button dpmn-button-violet dpmn-button-pill">Browse products</Link>
            </div>
          ) : (
            <>
              {error && <div className={styles.feedback}>{error}</div>}

              <section className={`${styles.panel} dpmn-card dpmn-card-interactive dpmn-card-blue`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.blue)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <header className={styles.panelHeader}>
                  <h2 className="dpmn-eyebrow dpmn-eyebrow-blue">
                    <GiftIcon color="var(--dpmn-blue)" size={14} /> Gift item
                  </h2>
                </header>

                <ul className={styles.itemList}>
                  <li className={styles.itemRow}>
                    <div className={styles.itemImage}>
                      {item.listingImageURL ? (
                        <img src={item.listingImageURL} alt={item.name} />
                      ) : (
                        <span>{item.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>

                    <div className={styles.itemInfo}>
                      <strong>{item.name}</strong>
                      <span>${item.price.toFixed(2)} each</span>
                    </div>

                    <div className={styles.itemGiftActions}>
                      <div className={styles.itemQuantity}>
                        <button
                          type="button"
                          className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
                          onClick={() => void handleQuantityChange(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className={styles.quantityValue}>{item.quantity}</span>
                        <button
                          type="button"
                          className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
                          onClick={() => void handleQuantityChange(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className={`${styles.removeGiftButton} dpmn-button dpmn-button-outline-pink dpmn-button-small`}
                        onClick={() => void handleRemoveItem(item.productId)}
                        disabled={removingProductId === item.productId}
                      >
                        {removingProductId === item.productId ? "Removing…" : "− Remove gift"}
                      </button>
                    </div>
                  </li>
                </ul>
              </section>

              <section className={`${styles.panel} dpmn-card dpmn-card-interactive dpmn-card-violet`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <header className={styles.panelHeader}>
                  <h2 className="dpmn-eyebrow dpmn-eyebrow-violet">
                    <UsersIcon color="var(--dpmn-violet)" size={14} /> Recipient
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
                      className={`${styles.recipientSelect} dpmn-input`}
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
                      className={`${styles.recipientCodeInput} dpmn-input`}
                      value={friendCodeInput}
                      onChange={(event) => setFriendCodeInput(event.target.value)}
                      placeholder="Enter 8-digit friend code"
                      aria-label="Friend code"
                      maxLength={8}
                      inputMode="numeric"
                      pattern="[0-9]{8}"
                    />
                  )}
                </div>
              </section>

              <section className={`${styles.panel} dpmn-card dpmn-card-interactive dpmn-card-orange`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.orange)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <header className={styles.panelHeader}>
                  <h2 className="dpmn-eyebrow dpmn-eyebrow-orange">
                    <EnvelopeIcon color="var(--dpmn-orange)" size={14} /> Gift message
                  </h2>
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

              <section className={`${styles.panel} dpmn-card dpmn-card-interactive dpmn-card-gold`}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <header className={styles.panelHeader}>
                  <h2 className="dpmn-eyebrow dpmn-eyebrow-gold">
                    <ClockIcon color="var(--dpmn-gold)" /> Delivery
                  </h2>
                </header>
                <div className={styles.deliveryBody}>
                  <div className={styles.recipientTabs}>
                    <button
                      type="button"
                      className={`${styles.recipientTab} ${deliveryMode === "now" ? styles.recipientTabActive : ""}`}
                      onClick={() => setDeliveryMode("now")}
                    >
                      Send now
                    </button>
                    <button
                      type="button"
                      className={`${styles.recipientTab} ${deliveryMode === "schedule" ? styles.recipientTabActive : ""}`}
                      onClick={() => {
                        setDeliveryMode("schedule");
                        setDeliveryDate((current) => current || todayValue);
                        setDeliveryTime((current) => current || toTimeInputValue(new Date(Date.now() + 60 * 60 * 1000)));
                      }}
                    >
                      Schedule
                    </button>
                  </div>

                  {deliveryMode === "now" ? (
                    <p className={styles.recipientHint}>This gift will be sent as soon as the order is placed.</p>
                  ) : (
                    <>
                      <div className={styles.deliveryFields}>
                        <input
                          type="date"
                          className={`${styles.deliveryDateInput} dpmn-input`}
                          value={deliveryDate}
                          min={todayValue}
                          onChange={(event) => setDeliveryDate(event.target.value)}
                          aria-label="Delivery date"
                        />
                        <input
                          type="time"
                          className={`${styles.deliveryTimeInput} dpmn-input`}
                          value={deliveryTime}
                          onChange={(event) => setDeliveryTime(event.target.value)}
                          aria-label="Delivery time"
                        />
                      </div>
                      {deliveryError ? (
                        <p className={styles.deliveryError}>{deliveryError}</p>
                      ) : (
                        <p className={styles.recipientHint}>
                          Arrives in your local time zone ({deviceTimeZone}
                          {scheduledFor ? `, ${formatTimeZoneAbbreviation(scheduledFor)}` : ""}).
                        </p>
                      )}
                    </>
                  )}
                </div>
              </section>

              <div className={styles.continueBar}>
                {submitError && <div className={styles.feedback}>{submitError}</div>}
                <button
                  type="button"
                  className={`${styles.continueButton} dpmn-button dpmn-button-lime dpmn-button-pill dpmn-button-large`}
                  disabled={!canSubmitGift || isSubmittingGift}
                  onClick={() => void handleContinueToPayment()}
                >
                  {isSubmittingGift ? "Sending…" : "Continue to payment"}
                </button>
              </div>
            </>
          )}
        </main>
      </BackgroundStickers>
    </div>
  );
}
