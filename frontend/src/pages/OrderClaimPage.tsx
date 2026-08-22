import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrderClaims } from "../api/orderClaims";
import { ApiError } from "../api/client";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { OrderClaimModal } from "../components/OrderClaimModal";
import { OrderClaimAllModal } from "../components/OrderClaimAllModal";
import { LoginRequiredCard } from "../components/LoginRequiredCard";
import { Navbar } from "../components/Navbar";
import { OrderClaimCard } from "../components/OrderClaimCard";
import { ToastStack, useToast } from "../components/Toast";
import { BoxIcon, CheckCircleIcon, GridIcon, XCircleIcon, ZapIcon } from "../components/icons";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { DPMNcoloring } from "../lib/dpmncoloring";
import type { ClaimAllOrdersResult, ClaimOrderResult, OrderClaimStatus, OrderClaimView } from "../types/orderClaim";
import styles from "./OrderClaimPage.module.css";

type FilterTab = "all" | Exclude<OrderClaimStatus, "not_yet_delivered">;

const TAB_DEFS: { key: FilterTab; label: string; icon: (size: number) => ReactNode }[] = [
  { key: "claimable", label: "Ready to Claim", icon: (size) => <BoxIcon color="currentColor" size={size} /> },
  { key: "expired", label: "Expired", icon: (size) => <XCircleIcon color="currentColor" size={size} /> },
  { key: "claimed", label: "Claimed", icon: (size) => <CheckCircleIcon color="currentColor" size={size} /> },
  { key: "all", label: "All", icon: (size) => <GridIcon color="currentColor" size={size} /> },
];

const EMPTY_STATE_COPY: Record<FilterTab, string> = {
  claimable: "No orders waiting to be claimed right now.",
  claimed: "You haven't claimed any orders yet.",
  expired: "No expired claims.",
  all: "No delivered orders yet.",
};

const ITEMS_PER_PAGE = 24;

export function OrderClaimPage() {
  const navigate = useNavigate();
  const { user, isLoading: isUserLoading } = useCurrentUser();
  const { toasts, showToast } = useToast();

  const [orderClaims, setOrderClaims] = useState<OrderClaimView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>("claimable");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [claimingShipmentId, setClaimingShipmentId] = useState<string | null>(null);
  const [isClaimingAll, setIsClaimingAll] = useState(false);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const loadClaims = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const claims = await getMyOrderClaims();
      setOrderClaims(claims);
      return claims;
    } catch (loadError) {
      setError(loadError instanceof ApiError ? loadError.message : "Failed to load your orders.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadClaims();
  }, [user, loadClaims]);

  const claimable = useMemo(() => orderClaims.filter((o) => o.status === "claimable"), [orderClaims]);
  const expired = useMemo(() => orderClaims.filter((o) => o.status === "expired"), [orderClaims]);

  const filtered = useMemo(() => {
    const statusFiltered = filter === "all" ? orderClaims : orderClaims.filter((order) => order.status === filter);
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) {
      return statusFiltered;
    }

    return statusFiltered.filter((order) => {
      const matchesProductName = order.productName.toLowerCase().includes(normalizedSearch);
      const matchesOrderId = order.orderId.toLowerCase().includes(normalizedSearch);
      return (matchesProductName || matchesOrderId);
    });
  }, [orderClaims, filter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const visibleOrders = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const claimingOrder = orderClaims.find((o) => o.shipmentId === claimingShipmentId) ?? null;

  const xpAvailable = claimable.reduce((sum, o) => sum + o.rewardXp, 0);
  const xpForfeited = expired.reduce((sum, o) => sum + o.rewardXp, 0);

  function handleClaimSuccess(result: ClaimOrderResult) {
    setOrderClaims((prev) => prev.map((o) => (o.shipmentId === result.shipmentId ? result : o)));
    setClaimingShipmentId(null);
    showToast(`+${result.xpGained} XP claimed!`);
    if (result.leveledUp) {
      showToast(`Level up! You're now level ${result.newLevel}.`);
    }
  }

  function handleClaimError(message: string) {
    setClaimingShipmentId(null);
    showToast(message);
    void loadClaims();
  }

  function handleClaimAllSuccess(result: ClaimAllOrdersResult) {
    setIsClaimingAll(false);
    if (result.claims.length > 0) {
      showToast(`+${result.totalXpGained} XP claimed from ${result.claims.length} order${result.claims.length > 1 ? "s" : ""}!`);
      if (result.leveledUp) {
        showToast(`Level up! You're now level ${result.newLevel}.`);
      }
    } else {
      // Can happen if another tab/session already claimed everything since
      // this tab last loaded — reload below brings this tab's stale
      // "claimable" list back in line with what the server actually has.
      showToast("Nothing left to claim — it has already been claimed.");
    }
    void loadClaims();
  }

  // Refreshes from the server right before opening the modal so a stale tab
  // (e.g. everything already claimed in another tab) gets caught here with a
  // toast instead of popping open a modal that immediately says "+0 XP."
  async function handleClaimAllClick() {
    const claims = await loadClaims();
    if (!claims) return;
    if (claims.some((o) => o.status === "claimable")) {
      setIsClaimingAll(true);
    } else {
      showToast("Nothing left to claim — it has already been claimed.");
    }
  }

  function handleClaimAllError(message: string) {
    setIsClaimingAll(false);
    showToast(message);
    void loadClaims();
  }

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function scrollToGrid() {
    window.requestAnimationFrame(() => {
      gridRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
    });
  }

  function goToPreviousPage() {
    setCurrentPage((previousPage) => Math.max(1, previousPage - 1));
    scrollToGrid();
  }

  function goToNextPage() {
    setCurrentPage((previousPage) => Math.min(totalPages, previousPage + 1));
    scrollToGrid();
  }

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  if (isUserLoading) {
    return (
      <div className={styles.page}>
        <BackgroundStickers isDark={false} showSky>
          <Navbar activeItem="Profile" />
          <main className={`${styles.main} dpmn-section`}>
            <h1 className="dpmn-page-title">Loading...</h1>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.page}>
        <BackgroundStickers isDark={false} showSky>
          <Navbar activeItem="Profile" />
          <main className={`${styles.main} dpmn-section`}>
            <LoginRequiredCard
              title="Log in to claim your rewards"
              description="Order claims are tied to your account and the orders you've placed."
            />
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar activeItem="Profile" />
        <main className={`${styles.main} dpmn-section`}>
          <button type="button" className={styles.backLink} onClick={() => navigate("/profile")}>
            <span aria-hidden="true">←</span>
            Back to profile
          </button>

          <div className={styles.header}>
            <p className="dpmn-eyebrow dpmn-eyebrow-pink" style={{ marginBottom: 12 }}>
              Order Claim
            </p>
            <div className={styles.headerRow}>
              <div>
                <h1 className="dpmn-page-title">Claim Your Rewards</h1>
                <p className={`dpmn-supporting-text ${styles.subtitle}`}>
                  Claim your delivery bonus within the 2 day window to receive your reward. The product is yours
                  either way.
                </p>
              </div>

              <div className={styles.headerActions}>
                {claimable.length > 0 && (
                  <button
                    type="button"
                    className="dpmn-button dpmn-button-primary dpmn-button-pill"
                    onClick={() => void handleClaimAllClick()}
                  >
                    <ZapIcon color="currentColor" size={16} /> Claim All (+{xpAvailable} XP)
                  </button>
                )}
                <div className={styles.pillRow}>
                <div className={styles.pill} style={{ "--pill-accent": DPMNcoloring.orange } as React.CSSProperties}>
                  <span style={{ color: "#ff8400" }}>
                    <ZapIcon color="currentColor" size={28} />
                  </span>
                  <div>
                    <p className={styles.pillLabel} style={{ color: "#ff8400" }}>
                      XP available
                    </p>
                    <p className={styles.pillValue} style={{ color: "#ff8400" }}>
                      +{xpAvailable} XP
                    </p>
                  </div>
                </div>

                {expired.length > 0 && (
                  <div className={`${styles.pill} ${styles.pillMuted}`}>
                    <span style={{ color: "var(--muted-foreground)" }}>
                      <XCircleIcon color="currentColor" size={28} />
                    </span>
                    <div>
                      <p className={styles.pillLabel} style={{ color: "var(--muted-foreground)" }}>
                        XP forfeited
                      </p>
                      <p
                        className={`${styles.pillValue} ${styles.strikethrough}`}
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {xpForfeited} XP
                      </p>
                    </div>
                  </div>
                )}
                </div>
              </div>
            </div>
          </div>

          <section
            className={`${styles.searchCard} dpmn-card dpmn-card-violet dpmn-card-interactive`}
            onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
            onMouseLeave={() => setHoveredCardColor(null)}
          >
            <div className={styles.searchCopy}>
              <span className={styles.searchIcon} aria-hidden="true">
                ⌕
              </span>

              <div>
                <h2>Looking for a specific order?</h2>
                <p className="dpmn-supporting-text">
                  Search your delivered orders.
                </p>
              </div>
            </div>

            <div className={styles.searchField}>
              <input
                id="order-claim-search"
                className={`dpmn-input ${styles.searchInput}`}
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search orders..."
              />
            </div>
          </section>

          <div className={styles.tabs}>
            {TAB_DEFS.map((tab) => {
              const count =
                tab.key === "all" ? orderClaims.length : orderClaims.filter((o) => o.status === tab.key).length;
              const isActive = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
                  onClick={() => {setFilter(tab.key); setCurrentPage(1);}}
                >
                  {tab.icon(14)}
                  {tab.label}
                  <span
                    className={`dpmn-badge ${tab.key === "claimable" && count > 0 ? "dpmn-badge-highlight" : "dpmn-badge-neutral"} ${styles.tabBadge}`}
                  >
                    {count}
                  </span>
                  {isActive && <span className={styles.tabUnderline} />}
                </button>
              );
            })}
          </div>

          {error && <p className={`dpmn-supporting-text ${styles.centered}`}>{error}</p>}

          {isLoading && !error && <p className={`dpmn-supporting-text ${styles.centered}`}>Loading your orders…</p>}

          {!isLoading && !error && filtered.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <BoxIcon color="currentColor" size={48} />
              </div>
              <h3>Nothing here</h3>
              <p className="dpmn-supporting-text">{EMPTY_STATE_COPY[filter]}</p>
            </div>
          )}

          {!isLoading && !error && filtered.length > 0 && (
            <div ref={gridRef} className={styles.grid}>
              {visibleOrders.map((order, index) => (
                <div key={order.shipmentId} className={styles.gridItem} style={{ animationDelay: `${index * 55}ms` }}>
                  <OrderClaimCard order={order} onClaim={setClaimingShipmentId} onHover={setHoveredCardColor} />
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && filtered.length > 0 && totalPages > 1 && (
            <nav className={styles.pagination} aria-label={`${filter} claim pages`}>
              <button type="button" className={styles.paginationButton} disabled={currentPage === 1} onClick={goToPreviousPage}>
                Previous
              </button>

              <span className={styles.paginationStatus} aria-live="polite" aria-atomic="true">
                Page {currentPage} of {totalPages}
              </span>

              <button type="button" className={styles.paginationButton} disabled={currentPage === totalPages} onClick={goToNextPage}>
                Next
              </button>
            </nav>
          )}

          {filter !== "claimable" && expired.length > 0 && (
            <p className={`dpmn-supporting-text ${styles.centered}`}>
              {expired.length} reward{expired.length > 1 ? "s" : ""} expired — your products were still delivered,
              only the bonus was forfeited.
            </p>
          )}
        </main>
      </BackgroundStickers>

      {claimingOrder && (
        <OrderClaimModal order={claimingOrder} onClose={handleClaimSuccess} onError={handleClaimError} />
      )}

      {isClaimingAll && <OrderClaimAllModal onClose={handleClaimAllSuccess} onError={handleClaimAllError} />}

      <ToastStack toasts={toasts} />
    </div>
  );
}
