import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import type { OrderSummaryResponse, PurchaseHistoryOrder } from "../../types/purchaseHistory";
import "./PurchaseHistoryPage.css";
import receiptIcon from "../../assets/receipt_icon.svg";

const API_BASE_URL =
  "http://localhost:4000/api/purchase-history";

export default function OrderSummaryPage() {
  const { userId, orderId } = useParams<{
    userId: string;
    orderId: string;
  }>();

  const navigate = useNavigate();

  const [order, setOrder] =
    useState<PurchaseHistoryOrder | null>(null);
  const [isLoading, setIsLoading] =
    useState(true);
  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    async function fetchOrderSummary() {
      if (!userId || !orderId) {
        setError(
          "The user ID or order ID is missing.",
        );
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          `${API_BASE_URL}/${userId}/orders/${orderId}`,
        );

        const result =
          (await response.json()) as
            | OrderSummaryResponse
            | { message?: string };

        if (!response.ok) {
          throw new Error(
            "message" in result && result.message
              ? result.message
              : "Failed to load order summary.",
          );
        }

        setOrder(
          (result as OrderSummaryResponse).order,
        );
      } catch (error: unknown) {
        console.error(
          "Order summary fetch failed:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void fetchOrderSummary();
  }, [userId, orderId]);

  if (isLoading) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="purchase-history-shell">
          <Navbar />
          <main className="order-summary-page page-message">
            <p >Loading order summary...</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  if (error || !order) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="purchase-history-shell">
          <Navbar />
          <main className="order-summary-page">
            <p>
              {error ??
                "Order information is unavailable."}
            </p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  const itemsTotal = order.items.reduce(
    (sum, item) =>
      sum +
      item.priceAtPurchase * item.quantity,
    0,
  );

  const shippingTotal = 0;
  const finalTotal =
    itemsTotal + shippingTotal;

  return (
    <BackgroundStickers isDark={false}>
      <div className="purchase-history-shell">
        <Navbar />

        <main className="order-summary-page">
          <button
            type="button"
            className="history-back-link"
            onClick={() =>
              navigate(
                `/profile/${userId}/purchase-history`,
              )
            }
          >
            ← BACK TO PURCHASE HISTORY
          </button>

          <header className="order-summary-title">
            <h1>Order Summary</h1>
            <p>Order ID: {order.orderId}</p>
            <p>
              Placed on{" "}
              {formatDate(order.purchasedAt)}
            </p>
          </header>

          <h2 className="order-items-heading">
            Items in this Order
          </h2>

          <section className="order-items-card">
            {order.items.map((item) => {
              const itemTotal =
                item.priceAtPurchase *
                item.quantity;

              const formattedStatus =
                formatShipmentStatus(item.status);

              return (
                <article
                  className="order-summary-item"
                  key={item.shipmentId}
                >
                  <div className="summary-product-image">
                    {item.productImageURL ? (
                      <img
                        src={item.productImageURL}
                        alt={item.productName}
                      />
                    ) : (
                      <span aria-hidden="true">
                        ◒
                      </span>
                    )}
                  </div>

                  <div className="summary-product-info">
                    <h3>
                      <button
                        type="button"
                        className="product-title-link"
                        onClick={() =>
                          navigate(`/products/${item.productId}`)
                        }
                      >
                        {item.productName}
                      </button>
                    </h3>

                    {item.quantity > 1 && (
                      <p>
                        Quantity: {item.quantity}
                      </p>
                    )}
                  </div>

                  <span
                    className={`summary-status ${getStatusClass(
                      formattedStatus,
                    )}`}
                  >
                    {formattedStatus ===
                    "Delivered"
                      ? "✓ "
                      : ""}
                    {formattedStatus}
                  </span>

                  <div className="summary-item-actions">
                    <strong>
                      ${itemTotal.toFixed(2)}
                    </strong>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/track/${item.trackingNumber}`,
                        )
                      }
                    >
                      Track
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="order-total-card">
            <div
              className="order-total-icon"
              aria-hidden="true"
            >
            <img src={receiptIcon} alt="DPMN" width = "40" height = "auto" />
            </div>

            <div className="order-total-details">
              <div>
                <span>
                  Items ({order.itemCount})
                </span>
                <span>
                  ${itemsTotal.toFixed(2)}
                </span>
              </div>

              <div>
                <span>Shipping</span>
                <span>
                  ${shippingTotal.toFixed(2)}
                </span>
              </div>

              <div className="final-order-total">
                <strong>Total</strong>
                <strong>
                  ${finalTotal.toFixed(2)}
                </strong>
              </div>
            </div>
          </section>
        </main>
      </div>
    </BackgroundStickers>
  );
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );
}

function formatShipmentStatus(
  status: string,
): string {
  switch (
    status.trim().toLowerCase()
  ) {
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
      return "delivered";

    case "Lost":
      return "lost";

    default:
      return "transit";
  }
}