import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import type { OrderSummaryResponse, PurchaseHistoryOrder } from "../../types/purchaseHistory";
import receiptIcon from "../../assets/receipt_icon.svg";
import { DPMNcoloring } from "../../lib/dpmncoloring";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { LoginRequiredCard } from "../../components/LoginRequiredCard";
import "./PurchaseHistoryPage.css";

const PURCHASE_HISTORY_API_BASE_URL = import.meta.env.VITE_API_URL + "/api/purchase-history";

export default function OrderSummaryPage() {
  const { user: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<PurchaseHistoryOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  useEffect(() => {
    if (isUserLoading) {
      return;
    }

    if (!currentUser) {
      setOrder(null);
      setIsLoading(false);
      setError(null);
      return;
    }
    async function fetchOrderSummary() {
      if (!orderId) {
        setError("The order ID is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${PURCHASE_HISTORY_API_BASE_URL}/orders/${orderId}`, {method: "GET", credentials: "include"});
        const result = (await response.json()) as | OrderSummaryResponse | { message?: string };

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("Please log in to view this order.");
          }

          if (response.status === 404) {
            throw new Error("message" in result && result.message ? result.message : "This order could not be found.");
          }

          throw new Error(
            "message" in result && result.message ? result.message : "Failed to load order summary.");
        }

        setOrder((result as OrderSummaryResponse).order);
      } catch (error: unknown) {
        console.error("Order summary fetch failed:", error);

        setError(error instanceof Error ? error.message : "An unexpected error occurred." );

      } finally {
        setIsLoading(false);
      }
    }

    void fetchOrderSummary();
  }, [orderId, isUserLoading, currentUser]);

  if (isUserLoading) {
    return (
      <OrderSummaryPageFrame>
        <div className="purchase-access-message">
          Checking your purchase history...
        </div>
      </OrderSummaryPageFrame>
    );
  }

  if (!currentUser) {
    return (
      <OrderSummaryPageFrame>
        <LoginRequiredCard
          title="Log in to view Order Summary"
          description="Your order information, shipment statuses, and payment summary are connected to your account."
        />
      </OrderSummaryPageFrame>
    );
  }

  if (isLoading) {
    // return (
    //   <OrderSummaryPageFrame hoverColor={hoveredCardColor}>
    //     <section className="purchase-page-message dpmn-card dpmn-card-multicolor">
    //       <span className="purchase-message-icon" aria-hidden="true">
    //         ✦
    //       </span>

    //       <h1 className="dpmn-page-title">Loading order summary</h1>

    //       <p className="dpmn-supporting-text">
    //         Gathering the items in this order...
    //       </p>
    //     </section>
    //   </OrderSummaryPageFrame>
    // );
    return (
      <OrderSummaryPageFrame>
          <div className="purchase-access-message">
              Gathering your order...
          </div>
      </OrderSummaryPageFrame>
    );
  }

  if (error || !order) {
    return (
      <OrderSummaryPageFrame hoverColor={hoveredCardColor}>
        <section className="purchase-page-message dpmn-card dpmn-card-pink">
          <span className="purchase-message-icon purchase-message-icon-error" aria-hidden="true">
            !
          </span>

          <h1 className="dpmn-page-title">Order unavailable</h1>

          <p className="dpmn-supporting-text">
            {error ?? "Order information is unavailable."}
          </p>
        </section>
      </OrderSummaryPageFrame>
    );
  }

  const itemsTotal = order.items.reduce(
    (sum, item) => sum + item.priceAtPurchase * item.quantity,
    0,
  );

  const shippingTotal = 0;
  const finalTotal = itemsTotal + shippingTotal;

  return (
    <OrderSummaryPageFrame hoverColor={hoveredCardColor}>
      <button
        type="button"
        className="history-back-link"
        onClick={() => navigate("/profile/purchase-history")}
      >
        <span aria-hidden="true">←</span>
        Back to purchase history
      </button>

      <header className="order-summary-header">
        <div>
          <span className="dpmn-eyebrow dpmn-eyebrow-pink">
            Order details
          </span>

          <h1 className="dpmn-page-title">
            Order Summary
            <span className="purchase-title-sparkle" aria-hidden="true">
              ✦
            </span>
          </h1>

          <p className="dpmn-supporting-text">
            Review each shipment included in this purchase.
          </p>
        </div>

        <div className="order-summary-metadata"
          onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
          onMouseLeave={() => setHoveredCardColor(null)}
        >
          <div className="dpmn-card dpmn-card-violet dpmn-card-interactive">
            <span>Order ID</span>
            <strong className="dpmn-mono">{order.orderId}</strong>
          </div>

          <div className="dpmn-card dpmn-card-violet dpmn-card-interactive">
            <span>Placed</span>
            <strong>{formatDate(order.purchasedAt)}</strong>
          </div>
        </div>
      </header>

      <section className="order-items-section">
        <header className="order-items-section-header">
          <div>
            <h2 className="dpmn-section-title">Items in this Order</h2>
          </div>

          <span className="dpmn-badge dpmn-badge-info">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </span>
        </header>

        <div className="order-items-card dpmn-card dpmn-card-blue dpmn-card-playful card-3 scale-small"
          onMouseEnter={() => setHoveredCardColor(DPMNcoloring.blue)}
          onMouseLeave={() => setHoveredCardColor(null)}
        >
          {order.items.map((item, index) => {
            const itemTotal = item.priceAtPurchase * item.quantity;
            const formattedStatus = formatShipmentStatus(item.status);

            return (
              <article className="order-summary-item" key={item.shipmentId}>
                <div
                  className={`summary-product-image summary-product-image-${
                    (index % 4) + 1
                  }`}
                >
                  {item.productImageURL ? (
                    <img
                      src={item.productImageURL}
                      alt={item.productName}
                    />
                  ) : (
                    <span aria-hidden="true">?</span>
                  )}
                </div>

                <div className="summary-product-info">
                  <button
                    type="button"
                    className="product-title-link"
                    onClick={() =>
                      navigate(`/product/${item.productId}`, {
                        state: { from: "order-summary", orderId },
                      })
                    }
                  >
                    {item.productName}
                  </button>

                  <p className="dpmn-supporting-text">
                    {item.quantity > 1
                      ? `Quantity: ${item.quantity}`
                      : "Quantity: 1"}
                  </p>
                </div>

                <span
                  className={`dpmn-badge ${getStatusClass(
                    formattedStatus,
                  )}`}
                >
                  <span aria-hidden="true">
                    {getStatusIcon(formattedStatus)}
                  </span>

                  {formattedStatus}
                </span>

                <div className="summary-item-actions">
                  <strong>{formatCurrency(itemTotal)}</strong>

                  <button
                    type="button"
                    className="dpmn-button dpmn-button-outline-pink dpmn-button-small"
                    onClick={() =>
                      navigate(`/track/${item.trackingNumber}`, {
                        state: { from: "order-summary", orderId },
                      })
                    }
                  >
                    Track
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="order-total-card dpmn-card dpmn-card-violet dpmn-card-playful card-4 scale-small"
        onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
        onMouseLeave={() => setHoveredCardColor(null)}
      >
        <div className="order-total-heading">
          <div className="order-total-icon" aria-hidden="true">
            <img src={receiptIcon} alt="" />
          </div>

          <div>
            <span className="dpmn-eyebrow dpmn-eyebrow-violet">
              Payment summary
            </span>

            <h2>Order Total</h2>
          </div>
        </div>

        <div className="order-total-details">
          <div>
            <span>Items ({order.itemCount})</span>
            <span>{formatCurrency(itemsTotal)}</span>
          </div>

          <div>
            <span>Shipping</span>
            <span>{formatCurrency(shippingTotal)}</span>
          </div>

          <div className="final-order-total">
            <strong>Total</strong>
            <strong>{formatCurrency(finalTotal)}</strong>
          </div>
        </div>
      </section>
    </OrderSummaryPageFrame>
  );
}

function OrderSummaryPageFrame({ children, hoverColor = null }: {
  children: React.ReactNode;
  hoverColor?: string | null;
}) {
  return (
    <BackgroundStickers
      isDark={false}
      hoverColor={hoverColor}
    >
      <div className="purchase-history-shell">
        <Navbar activeItem="Profile" />
        <main className="order-summary-page">{children}</main>
      </div>
    </BackgroundStickers>
  );
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatShipmentStatus(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "order placed":
    case "order_placed":
      return "Placed";

    case "shipped":
      return "Shipped";

    case "out for delivery":
    case "out_for_delivery":
      return "Out for Delivery";

    case "delivered":
      return "Delivered";

    default:
      console.warn("Unknown purchase status received:", status);
      return "Unknown...";
  }
}

function getStatusClass(status: string): string {
  switch (status) {
    case "Delivered":
      return "dpmn-badge-success";

    case "Placed":
      return "dpmn-badge-highlight";

    case "Shipped":
    case "Out for Delivery":
      return "dpmn-badge-info";

    case "Lost":
      return "dpmn-badge-warning";

    default:
      return "dpmn-badge-neutral";
  }
}

function getStatusIcon(status: string): string {
  switch (status) {
    case "Delivered":
      return "✓";

    case "Placed":
      return "◷";

    case "Shipped":
    case "Out for Delivery":
      return "▣";

    case "Lost":
      return "!";

    default:
      return "?";
  }
}