import {useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import type { PurchaseHistoryOrder, PurchaseHistoryResponse } from "../../types/purchaseHistory";
import "./PurchaseHistoryPage.css";

const API_BASE_URL = "http://localhost:4000/api/purchase-history";

const ORDERS_PER_PAGE = 5;
const PAGE_BUTTON_COUNT = 3;

export default function PurchaseHistoryPage() {
  const { userId } = useParams<{
    userId: string;
  }>();

  const navigate = useNavigate();

  const [orders, setOrders] = useState<
    PurchaseHistoryOrder[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageWindowStart, setPageWindowStart] =
    useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(
    null,
  );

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

        const response = await fetch(
          `${API_BASE_URL}/${userId}`,
        );

        const result =
          (await response.json()) as
            | PurchaseHistoryResponse
            | { message?: string };

        if (!response.ok) {
          throw new Error(
            "message" in result && result.message
              ? result.message
              : "Failed to load purchase history.",
          );
        }

        setOrders(
          (result as PurchaseHistoryResponse).orders,
        );
      } catch (error: unknown) {
        console.error(
          "Purchase history fetch failed:",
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

    void fetchOrders();
  }, [userId]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm
      .trim()
      .toLowerCase();

    if (!normalizedSearch) {
      return orders;
    }

    const exactOrderMatch = orders.find(
      (order) =>
        order.orderId.toLowerCase() ===
        normalizedSearch,
    );

    if (exactOrderMatch) {
      return [exactOrderMatch];
    }

    return orders.filter((order) =>
      order.items.some((item) =>
        item.productName
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    );
  }, [orders, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredOrders.length / ORDERS_PER_PAGE,
    ),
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
      length: Math.min(
        PAGE_BUTTON_COUNT,
        totalPages,
      ),
    },
    (_, index) => pageWindowStart + index,
  ).filter(
    (pageNumber) =>
      pageNumber <= totalPages &&
      (totalPages <= PAGE_BUTTON_COUNT + 1 ||
        pageNumber < totalPages),
  );

  const finalPageIsSeparate =
    totalPages > PAGE_BUTTON_COUNT &&
    !displayedPageNumbers.includes(totalPages);

  const canAdvanceWindow =
    displayedPageNumbers.length > 0 &&
    displayedPageNumbers[
      displayedPageNumbers.length - 1
    ] <
      totalPages - 1;

  function selectPage(pageNumber: number) {
    setCurrentPage(pageNumber);
  }

  function advancePageWindow() {
    if (!canAdvanceWindow) {
      return;
    }

    const nextWindowStart =
      pageWindowStart + 1;

    setPageWindowStart(nextWindowStart);
    setCurrentPage(nextWindowStart);
  }

  function movePageWindowBack() {
    if (pageWindowStart <= 1) {
      return;
    }

    const previousWindowStart =
      pageWindowStart - 1;

    setPageWindowStart(previousWindowStart);
    setCurrentPage(previousWindowStart);
  }

  if (isLoading) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="purchase-history-shell">
          <Navbar />
          <main className="purchase-history-page page-message">
            <p>Loading purchase history...</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  if (error) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="purchase-history-shell">
          <Navbar />
          <main className="purchase-history-page">
            <p>{error}</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  return (
    <BackgroundStickers isDark={false}>
      <div className="purchase-history-shell">
        <Navbar />

        <main className="purchase-history-page">
          <button
            type="button"
            className="history-back-link"
            onClick={() =>
              navigate(`/profile/${userId}`)
            }
          >
            ← BACK TO PROFILE
          </button>

          <header className="purchase-history-title">
            <h1>Purchase History</h1>
            <p>
              A summary of your past orders and
              purchases!
            </p>
          </header>

          <section className="history-search-card">
            <div>
              <strong>
                Looking for something specific?
              </strong>
              <span>
                Search by an exact order ID or an
                item name.
              </span>
            </div>

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search by order ID or by name..."
              aria-label="Search purchase history"
            />
          </section>

          <section className="orders-card">
            <div className="orders-header">
              <span>Orders</span>
              <span>Order ID</span>
              <span>Date Purchased</span>
              <span>Actions</span>
            </div>

            <div className="orders-list">
              {visibleOrders.length === 0 ? (
                <p className="orders-empty-message">
                  No matching orders were found.
                </p>
              ) : (
                visibleOrders.map((order) => (
                  <article
                    className="order-history-row"
                    key={order.orderId}
                  >
                    <div className="order-image-list">
                      {order.items
                        .slice(0, 4)
                        .map((item) => (
                          <div
                            className="order-image"
                            key={item.shipmentId}
                          >
                            {item.productImageURL ? (
                              <img
                                src={
                                  item.productImageURL
                                }
                                alt={item.productName}
                              />
                            ) : (
                              <span aria-hidden="true">
                                ◒
                              </span>
                            )}
                          </div>
                        ))}

                      {order.items.length > 4 && (
                        <span className="additional-items">
                          ···
                        </span>
                      )}
                    </div>

                    <span className="order-id">
                      {order.orderId}
                    </span>

                    <time
                      dateTime={order.purchasedAt}
                    >
                      {formatDate(order.purchasedAt)}
                    </time>

                    <button
                      type="button"
                      className="view-order-button"
                      onClick={() =>
                        navigate(
                          `/profile/${userId}/purchase-history/${order.orderId}`,
                        )
                      }
                    >
                      View all items
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

          {filteredOrders.length > 0 &&
            totalPages > 1 && (
              <nav
                className="history-pagination"
                aria-label="Purchase history pages"
              >
                {pageWindowStart > 1 && (
                  <button
                    type="button"
                    aria-label="Show previous page numbers"
                    onClick={movePageWindowBack}
                  >
                    ←
                  </button>
                )}

                {displayedPageNumbers.map(
                  (pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      className={
                        currentPage === pageNumber
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        selectPage(pageNumber)
                      }
                    >
                      {pageNumber}
                    </button>
                  ),
                )}

                {canAdvanceWindow && (
                  <button
                    type="button"
                    className="pagination-arrow"
                    aria-label="Show next page numbers"
                    onClick={advancePageWindow}
                  >
                    →...
                  </button>
                )}

                {finalPageIsSeparate && (
                  <button
                    type="button"
                    className={
                      currentPage === totalPages
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      selectPage(totalPages)
                    }
                  >
                    {totalPages}
                  </button>
                )}
              </nav>
            )}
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