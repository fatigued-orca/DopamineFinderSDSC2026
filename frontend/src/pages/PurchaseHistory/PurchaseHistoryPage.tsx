import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import type { PurchaseHistoryOrder, PurchaseHistoryResponse } from "../../types/purchaseHistory";
import "./PurchaseHistoryPage.css";

const API_BASE_URL = "http://localhost:4000/api/purchase-history";

const ORDERS_PER_PAGE = 5;
const PAGE_BUTTON_COUNT = 3;

export default function PurchaseHistoryPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PurchaseHistoryOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageWindowStart, setPageWindowStart] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      if (!userId) {
        setError("No user ID was provided.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${API_BASE_URL}/${userId}`);

        const result = (await response.json()) as
          | PurchaseHistoryResponse
          | { message?: string };

        if (!response.ok) {
          throw new Error(
            "message" in result && result.message
              ? result.message
              : "Failed to load purchase history.",
          );
        }

        setOrders((result as PurchaseHistoryResponse).orders);
      } catch (error: unknown) {
        console.error("Purchase history fetch failed:", error);

        setError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void fetchOrders();
  }, [userId]);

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
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE),
  );

  const visibleOrders = filteredOrders.slice(
    (currentPage - 1) * ORDERS_PER_PAGE,
    currentPage * ORDERS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
    setPageWindowStart(1);
  }, [searchTerm]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }

    const maximumWindowStart = Math.max(
      1,
      totalPages - PAGE_BUTTON_COUNT,
    );

    if (pageWindowStart > maximumWindowStart) {
      setPageWindowStart(maximumWindowStart);
    }
  }, [currentPage, pageWindowStart, totalPages]);

  const displayedPageNumbers = Array.from(
    {
      length: Math.min(PAGE_BUTTON_COUNT, totalPages),
    },
    (_, index) => pageWindowStart + index,
  ).filter(
    (pageNumber) =>
      pageNumber <= totalPages &&
      (totalPages <= PAGE_BUTTON_COUNT + 1 || pageNumber < totalPages),
  );

  const finalPageIsSeparate =
    totalPages > PAGE_BUTTON_COUNT &&
    !displayedPageNumbers.includes(totalPages);

  const canAdvanceWindow =
    displayedPageNumbers.length > 0 &&
    displayedPageNumbers[displayedPageNumbers.length - 1] < totalPages - 1;

  function selectPage(pageNumber: number) {
    setCurrentPage(pageNumber);
  }

  function advancePageWindow() {
    if (!canAdvanceWindow) {
      return;
    }

    const nextWindowStart = pageWindowStart + 1;

    setPageWindowStart(nextWindowStart);
    setCurrentPage(nextWindowStart);
  }

  function movePageWindowBack() {
    if (pageWindowStart <= 1) {
      return;
    }

    const previousWindowStart = pageWindowStart - 1;

    setPageWindowStart(previousWindowStart);
    setCurrentPage(previousWindowStart);
  }

  if (isLoading) {
    return (
      <PurchaseHistoryPageFrame>
        <section className="purchase-page-message dpmn-card dpmn-card-multicolor">
          <span className="purchase-message-icon" aria-hidden="true">
            ✦
          </span>

          <h1 className="dpmn-page-title">Loading purchase history</h1>

          <p className="dpmn-supporting-text">
            Gathering your previous orders...
          </p>
        </section>
      </PurchaseHistoryPageFrame>
    );
  }

  if (error) {
    return (
      <PurchaseHistoryPageFrame>
        <section className="purchase-page-message dpmn-card dpmn-card-pink">
          <span className="purchase-message-icon purchase-message-icon-error" aria-hidden="true">
            !
          </span>

          <h1 className="dpmn-page-title">Purchase history unavailable</h1>

          <p className="dpmn-supporting-text">{error}</p>
        </section>
      </PurchaseHistoryPageFrame>
    );
  }

  return (
    <PurchaseHistoryPageFrame>
      <button
        type="button"
        className="history-back-link"
        onClick={() => navigate(`/profile/${userId}`)}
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

      <section className="history-search-card dpmn-card dpmn-card-violet dpmn-card-playful card-4 scale-small">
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

      <section className="orders-card dpmn-card dpmn-card-blue dpmn-card-playful card-3 scale-small">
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
            <span>Order ID</span>
            <span>Date Purchased</span>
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
                      navigate(
                        `/profile/${userId}/purchase-history/${order.orderId}`,
                      )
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

      {filteredOrders.length > 0 && totalPages > 1 && (
        <nav
          className="history-pagination"
          aria-label="Purchase history pages"
        >
          {pageWindowStart > 1 && (
            <button
              type="button"
              className="pagination-button pagination-arrow"
              aria-label="Show previous page numbers"
              onClick={movePageWindowBack}
            >
              ←
            </button>
          )}

          {displayedPageNumbers.map((pageNumber) => (
            <button
              type="button"
              key={pageNumber}
              className={`pagination-button ${
                currentPage === pageNumber ? "active" : ""
              }`}
              aria-current={currentPage === pageNumber ? "page" : undefined}
              onClick={() => selectPage(pageNumber)}
            >
              {pageNumber}
            </button>
          ))}

          {canAdvanceWindow && (
            <button
              type="button"
              className="pagination-button pagination-arrow"
              aria-label="Show next page numbers"
              onClick={advancePageWindow}
            >
              <span aria-hidden="true">…</span>
              <span aria-hidden="true">→</span>
            </button>
          )}

          {finalPageIsSeparate && (
            <button
              type="button"
              className={`pagination-button ${
                currentPage === totalPages ? "active" : ""
              }`}
              aria-current={currentPage === totalPages ? "page" : undefined}
              onClick={() => selectPage(totalPages)}
            >
              {totalPages}
            </button>
          )}
        </nav>
      )}
    </PurchaseHistoryPageFrame>
  );
}

function PurchaseHistoryPageFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BackgroundStickers isDark={false}>
      <div className="purchase-history-shell">
        <Navbar activeItem="Profile" />
        <main className="purchase-history-page">{children}</main>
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