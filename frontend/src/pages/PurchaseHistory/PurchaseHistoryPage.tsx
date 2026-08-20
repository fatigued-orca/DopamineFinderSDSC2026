import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import { listReceivedGifts, listSentGifts } from "../../api/gift";
import type { GiftView } from "../../types/gift";
import type { PurchaseHistoryOrder, PurchaseHistoryResponse } from "../../types/purchaseHistory";
import type { ShipmentStatus } from "../../types/shipment";
import { DPMNcoloring } from "../../lib/dpmncoloring";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { LoginRequiredCard } from "../../components/LoginRequiredCard";
import "./PurchaseHistoryPage.css";

const PURCHASE_HISTORY_API_BASE_URL = import.meta.env.VITE_API_URL + "/api/purchase-history";

const ITEMS_PER_PAGE = 5;

export default function PurchaseHistoryPage() {
    const navigate = useNavigate();
    const { user: currentUser, isLoading: isUserLoading } = useCurrentUser();
    const [orders, setOrders] = useState<PurchaseHistoryOrder[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
    const [giftsReceived, setGiftsReceived] = useState<GiftView[]>([]);
    const [giftsSent, setGiftsSent] = useState<GiftView[]>([]);
    const [giftsReceivedPage, setGiftsReceivedPage] = useState(1);
    const [giftsSentPage, setGiftsSentPage] = useState(1);

    // Kept independent of the orders fetch above — gifts aren't orders, and a
    // hiccup fetching them shouldn't take down the rest of the page.
    useEffect(() => {
        listReceivedGifts()
            .then((result) => setGiftsReceived(result.gifts))
            .catch(() => setGiftsReceived([]));

        listSentGifts()
            .then((result) => setGiftsSent(result.gifts))
            .catch(() => setGiftsSent([]));
    }, []);

    useEffect(() => {
        if (isUserLoading) {
            return;
        }

        if (!currentUser) {
            setOrders([]);
            setIsLoading(false);
            setError(null);
            return;
        }

        async function fetchOrders() {

            try {
                setIsLoading(true);
                setError(null);

                const response = await fetch(PURCHASE_HISTORY_API_BASE_URL, {method: "GET", credentials: "include"});
                const result = (await response.json()) as | PurchaseHistoryResponse | { message?: string };

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error("Please log in to view your purchase history.");
                    }

                    throw new Error("message" in result && result.message ? result.message : "Failed to load purchase history.");
                }
                setOrders((result as PurchaseHistoryResponse).orders);

            } catch (error: unknown) {
                console.error("Purchase history fetch failed:", error);
                setError(error instanceof Error ? error.message : "An unexpected error occurred.");

            } finally {
                setIsLoading(false);
            }
        }

    void fetchOrders();
    }, [isUserLoading, currentUser]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) {
      return orders;
    }

    const exactOrderMatch = orders.find(
      (order) => order.orderId.toLowerCase() === normalizedSearch,
    );

    if (exactOrderMatch) {
      return [exactOrderMatch];
    }

    return orders.filter((order) =>
      order.items.some((item) =>
        item.productName.toLowerCase().includes(normalizedSearch),
      ),
    );
  }, [orders, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ITEMS_PER_PAGE),
  );

  const visibleOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const totalGiftsReceivedPages = Math.max(
    1,
    Math.ceil(giftsReceived.length / ITEMS_PER_PAGE),
  );

  const visibleGiftsReceived = giftsReceived.slice(
    (giftsReceivedPage - 1) * ITEMS_PER_PAGE,
    giftsReceivedPage * ITEMS_PER_PAGE,
  );

  const totalGiftsSentPages = Math.max(
    1,
    Math.ceil(giftsSent.length / ITEMS_PER_PAGE),
  );

  const visibleGiftsSent = giftsSent.slice(
    (giftsSentPage - 1) * ITEMS_PER_PAGE,
    giftsSentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (giftsReceivedPage > totalGiftsReceivedPages) {
      setGiftsReceivedPage(totalGiftsReceivedPages);
    }
  }, [giftsReceivedPage, totalGiftsReceivedPages]);

  useEffect(() => {
    if (giftsSentPage > totalGiftsSentPages) {
      setGiftsSentPage(totalGiftsSentPages);
    }
  }, [giftsSentPage, totalGiftsSentPages]);

  function goToPreviousPage() {
    setCurrentPage((previousPage) => Math.max(1, previousPage - 1));
  }

  function goToNextPage() {
    setCurrentPage((previousPage) =>
      Math.min(totalPages, previousPage + 1),
    );
  }

  if (isUserLoading) {
    return (
        <PurchaseHistoryPageFrame>
            <div className="purchase-access-message">
                Checking your purchase history...
            </div>
        </PurchaseHistoryPageFrame>
    );
  }

  if (!currentUser) {
    return (
        <PurchaseHistoryPageFrame>
            <LoginRequiredCard
                title="Log in to view Purchase History"
                description="Your previous orders, purchased items, and order details are connected to your account."
            />
        </PurchaseHistoryPageFrame>
    );
  }

  if (isLoading) {
    // return (
    //   <PurchaseHistoryPageFrame hoverColor={hoveredCardColor}>
    //     <div className="purchase-page-message-wrapper">
    //       <section className="purchase-page-message dpmn-card dpmn-card-multicolor">
    //         <span className="purchase-message-icon" aria-hidden="true">
    //           ✦
    //         </span>

    //         <h1 className="dpmn-page-title">Loading purchase history</h1>

    //         <p className="dpmn-supporting-text">
    //           Gathering your previous orders...
    //         </p>
    //       </section>
    //     </div>
    //   </PurchaseHistoryPageFrame>
    // );
    return (
        <PurchaseHistoryPageFrame>
            <div className="purchase-access-message">
                Gathering your previous orders...
            </div>
        </PurchaseHistoryPageFrame>
    );
  }

  if (error) {
    // return (
    //   <PurchaseHistoryPageFrame hoverColor={hoveredCardColor}>
    //     <div className="purchase-page-message-wrapper">
    //       <section className="purchase-page-message dpmn-card dpmn-card-pink">
    //         <span className="purchase-message-icon purchase-message-icon-error" aria-hidden="true">
    //           !
    //         </span>

    //         <h1 className="dpmn-page-title">Purchase history unavailable</h1>

    //         <p className="dpmn-supporting-text">{error}</p>
    //       </section>
    //     </div>
    //   </PurchaseHistoryPageFrame>
    // );
    return (
        <PurchaseHistoryPageFrame>
            <div className="profile-access-message">
                <span aria-hidden="true">?</span>
                <h4>No purchase history</h4>
                <p className="dpmn-supporting-text">Purchase history data is currently unavailable.</p>
            </div>
        </PurchaseHistoryPageFrame>
    );

  }

  return (
    <PurchaseHistoryPageFrame hoverColor={hoveredCardColor}>
      <button
        type="button"
        className="history-back-link"
        onClick={() => navigate("/profile")}
      >
        <span aria-hidden="true">←</span>
        Back to profile
      </button>

      <header className="purchase-page-header">
        <div>
          <h1 className="dpmn-page-title">
            Purchase History
            <span className="purchase-title-sparkle" aria-hidden="true">
              ✦
            </span>
          </h1>

          <p className="dpmn-supporting-text">
            A summary of your past orders and purchases.
          </p>
        </div>

        <span className="purchase-count-badge dpmn-badge dpmn-badge-violet">
          {filteredOrders.length}{" "}
          {filteredOrders.length === 1 ? "order" : "orders"}
        </span>
      </header>

      <section className="history-search-card dpmn-card dpmn-card-violet dpmn-card-playful card-4 scale-small"
        onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
        onMouseLeave={() => setHoveredCardColor(null)}
      >
        <div className="history-search-copy">
          <span className="history-search-icon" aria-hidden="true">
           ⌕
          </span>

          <div>
            <h2>Looking for something specific?</h2>

            <p className="dpmn-supporting-text">
              Search by an exact order ID or an item name.
            </p>
          </div>
        </div>

        <div className="history-search-field">
          <input
            id="purchase-history-search"
            className="dpmn-input history-search-input"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by order ID or item name..."
          />
        </div>
      </section>

      <section className="orders-card dpmn-card dpmn-card-blue dpmn-card-playful card-3 scale-small"
        onMouseEnter={() => setHoveredCardColor(DPMNcoloring.blue)}
        onMouseLeave={() => setHoveredCardColor(null)}>
        <header className="orders-card-heading">
          <div>
            <span className="dpmn-eyebrow dpmn-eyebrow-blue">
              Order archive
            </span>

            <h2 className="dpmn-section-title">Your Orders</h2>
          </div>

          {searchTerm.trim() && (
            <button
              type="button"
              className="dpmn-button dpmn-button-secondary dpmn-button-small"
              onClick={() => setSearchTerm("")}
            >
              Clear search
            </button>
          )}
        </header>

        <div className="orders-table">
          <div className="orders-header" aria-hidden="true">
            <span>Items</span>
            <span className="orderId">Order ID</span>
            <span className="date-purchased">Date Purchased</span>
            <span>Actions</span>
          </div>

          <div className="orders-list">
            {visibleOrders.length === 0 ? (
              <div className="orders-empty-state">
                <span className="orders-empty-icon" aria-hidden="true">
                  ?
                </span>

                <h3>No matching orders</h3>

                <p className="dpmn-supporting-text">
                  Try searching with a different item name or order ID.
                </p>

                {searchTerm.trim() && (
                  <button
                    type="button"
                    className="dpmn-button dpmn-button-violet"
                    onClick={() => setSearchTerm("")}
                  >
                    Show all orders
                  </button>
                )}
              </div>
            ) : (
              visibleOrders.map((order) => (
                <article className="order-history-row" key={order.orderId}>
                  <div className="order-image-list">
                    {order.items.slice(0, 4).map((item, index) => (
                      <div
                        className={`order-image order-image-${(index % 4) + 1}`}
                        key={item.shipmentId}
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
                    ))}

                    {order.items.length > 4 && (
                      <span
                        className="additional-items dpmn-badge dpmn-badge-neutral"
                        aria-label={`${order.items.length - 4} additional items`}
                      >
                        +{order.items.length - 4}
                      </span>
                    )}
                  </div>

                  <div className="order-row-field order-id-field">
                    <span className="order-mobile-label">Order ID</span>

                    <span className="order-id dpmn-mono">{order.orderId}</span>
                  </div>

                  <div className="order-row-field">
                    <span className="order-mobile-label">Purchased</span>

                    <time dateTime={order.purchasedAt}>
                      {formatDate(order.purchasedAt)}
                    </time>
                  </div>

                  <button
                    type="button"
                    className="dpmn-button dpmn-button-gold dpmn-button-small view-order-button"
                    onClick={() =>
                      navigate(`/profile/purchase-history/${order.orderId}`)
                    }
                  >
                    View all items
                    <span aria-hidden="true">→</span>
                  </button>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {filteredOrders.length > 0 && (
        <PaginationNav
          currentPage={currentPage}
          totalPages={totalPages}
          onPrevious={goToPreviousPage}
          onNext={goToNextPage}
          ariaLabel="Purchase history pages"
        />
      )}

      {giftsReceived.length > 0 && (
        <section className="gifts-panel-card dpmn-card dpmn-card-pink dpmn-card-playful card-2 scale-small"
          onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
          onMouseLeave={() => setHoveredCardColor(null)}
        >
          <header className="orders-card-heading">
            <div>
              <span className="dpmn-eyebrow dpmn-eyebrow-pink">Surprises</span>
              <h2 className="dpmn-section-title">Gifts received</h2>
            </div>

            <span className="dpmn-badge dpmn-badge-pink">
              {giftsReceived.length} {giftsReceived.length === 1 ? "gift" : "gifts"}
            </span>
          </header>

          <div className="gifts-panel-list">
            {visibleGiftsReceived.map((gift) => (
              <GiftRow key={gift.id} gift={gift} direction="received" />
            ))}
          </div>
        </section>
      )}

      {giftsReceived.length > 0 && (
        <PaginationNav
          currentPage={giftsReceivedPage}
          totalPages={totalGiftsReceivedPages}
          onPrevious={() => setGiftsReceivedPage((page) => Math.max(1, page - 1))}
          onNext={() => setGiftsReceivedPage((page) => Math.min(totalGiftsReceivedPages, page + 1))}
          ariaLabel="Gifts received pages"
        />
      )}

      {giftsSent.length > 0 && (
        <section className="gifts-panel-card dpmn-card dpmn-card-gold dpmn-card-playful card-1 scale-small"
          onMouseEnter={() => setHoveredCardColor(DPMNcoloring.gold)}
          onMouseLeave={() => setHoveredCardColor(null)}
        >
          <header className="orders-card-heading">
            <div>
              <span className="dpmn-eyebrow dpmn-eyebrow-gold">Given away</span>
              <h2 className="dpmn-section-title">Gifts sent</h2>
            </div>

            <span className="dpmn-badge dpmn-badge-warning">
              {giftsSent.length} {giftsSent.length === 1 ? "gift" : "gifts"}
            </span>
          </header>

          <div className="gifts-panel-list">
            {visibleGiftsSent.map((gift) => (
              <GiftRow key={gift.id} gift={gift} direction="sent" />
            ))}
          </div>
        </section>
      )}

      {giftsSent.length > 0 && (
        <PaginationNav
          currentPage={giftsSentPage}
          totalPages={totalGiftsSentPages}
          onPrevious={() => setGiftsSentPage((page) => Math.max(1, page - 1))}
          onNext={() => setGiftsSentPage((page) => Math.min(totalGiftsSentPages, page + 1))}
          ariaLabel="Gifts sent pages"
        />
      )}
    </PurchaseHistoryPageFrame>
  );
}

function PaginationNav({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  ariaLabel,
}: {
  currentPage: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  ariaLabel: string;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="history-pagination" aria-label={ariaLabel}>
      <button
        type="button"
        className="pagination-button pagination-navigation-button"
        disabled={currentPage === 1}
        onClick={onPrevious}
      >
        Previous
      </button>

      <span
        className="pagination-page-status"
        aria-live="polite"
        aria-atomic="true"
      >
        Page {currentPage} of {totalPages}
      </span>

      <button
        type="button"
        className="pagination-button pagination-navigation-button"
        disabled={currentPage === totalPages}
        onClick={onNext}
      >
        Next
      </button>
    </nav>
  );
}

function PurchaseHistoryPageFrame({ children, hoverColor = null }: {
    children: React.ReactNode;
    hoverColor?: string | null;
}) {
    return (
        <BackgroundStickers isDark={false} hoverColor={hoverColor}>
            <div className="purchase-history-shell">
            <Navbar activeItem="Profile" />
            <main className="purchase-history-page">{children}</main>
            </div>
        </BackgroundStickers>
    );
}

function GiftStatusBadge({ status }: { status: GiftView["status"] }) {
  if (status === "scheduled") {
    return <span className="dpmn-badge dpmn-badge-info">Scheduled</span>;
  }

  if (status === "cancelled") {
    return <span className="dpmn-badge dpmn-badge-neutral">Cancelled</span>;
  }

  return <span className="dpmn-badge dpmn-badge-success">Sent</span>;
}

function DeliveryStatusBadge({ status }: { status: ShipmentStatus }) {
  switch (status) {
    case "order_placed":
      return <span className="dpmn-badge dpmn-badge-neutral">Order placed</span>;
    case "shipped":
      return <span className="dpmn-badge dpmn-badge-info">Shipped</span>;
    case "out_for_delivery":
      return <span className="dpmn-badge dpmn-badge-warning">Out for delivery</span>;
    case "delivered":
      return <span className="dpmn-badge dpmn-badge-success">Delivered</span>;
  }
}

function getGiftTimeline(gift: GiftView): { iso: string; label: string } {
  if (gift.status === "scheduled" && gift.scheduledFor) {
    return { iso: gift.scheduledFor, label: `Arrives ${formatDateTime(gift.scheduledFor)}` };
  }

  if (gift.status === "sent" && gift.sentAt) {
    return { iso: gift.sentAt, label: formatDate(gift.sentAt) };
  }

  return { iso: gift.createdAt, label: gift.status === "cancelled" ? "Cancelled" : formatDate(gift.createdAt) };
}

function GiftRow({ gift, direction }: { gift: GiftView; direction: "received" | "sent" }) {
  const personLabel =
    direction === "received" ? `From ${gift.senderName ?? "a friend"}` : `To ${gift.recipientName ?? "a friend"}`;
  const timeline = getGiftTimeline(gift);

  return (
    <article className="gift-row">
      <div className="order-image-list">
        {gift.items.slice(0, 4).map((item, index) => (
          <div className={`order-image order-image-${(index % 4) + 1}`} key={item.productId}>
            {item.listingImageURL ? (
              <img src={item.listingImageURL} alt={item.name} />
            ) : (
              <span aria-hidden="true">?</span>
            )}
          </div>
        ))}

        {gift.items.length > 4 && (
          <span
            className="additional-items dpmn-badge dpmn-badge-neutral"
            aria-label={`${gift.items.length - 4} additional items`}
          >
            +{gift.items.length - 4}
          </span>
        )}
      </div>

      <div className="gift-row-info">
        <div className="gift-row-badges">
          <span className="dpmn-badge dpmn-badge-pink gift-row-label" aria-hidden="true">
            🎁 Gift
          </span>
          {direction === "sent" && <GiftStatusBadge status={gift.status} />}
          {direction === "received" && gift.deliveryStatus && (
            <DeliveryStatusBadge status={gift.deliveryStatus} />
          )}
        </div>
        <span className="gift-row-from">{personLabel}</span>
        {gift.message && (
          <p className="gift-row-message" title={gift.message}>
            &ldquo;{gift.message}&rdquo;
          </p>
        )}
      </div>

      <div className="order-row-field">
        <span className="order-mobile-label">{direction === "received" ? "Received" : "Status"}</span>
        <time dateTime={timeline.iso}>{timeline.label}</time>
      </div>
    </article>
  );
}

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function formatDateTime(date: string): string {
    return new Date(date).toLocaleString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}