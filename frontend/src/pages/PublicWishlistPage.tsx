import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPublicWishlistBoardItems, listPublicWishlistBoards } from "../api/publicWishlist";
import { ApiError } from "../api/wishlist";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useWishlist } from "../hooks/useWishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { ProductCard } from "../components/ProductCard";
import { useToast, ToastStack } from "../components/Toast";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { productFromWishlistItem } from "../lib/wishlistProduct";

const CARD_BORDER_COLORS = [
  DPMNcoloring.pink,
  DPMNcoloring.blue,
  DPMNcoloring.lime,
  DPMNcoloring.violet,
  DPMNcoloring.orange,
  DPMNcoloring.gold,
];

// Every wishlist mutation can fail (expired session, a delete-delete race,
// a validation error) — this turns that into a message the user actually
// sees instead of a silent, console-only unhandled rejection.
function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

export function PublicWishlistPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [boards, setBoards] = useState<WishlistBoard[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [items, setItems] = useState<WishlistItemView[]>([]);
  const [isLoadingBoards, setIsLoadingBoards] = useState(true);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  // The viewer's own wishlist — separate from the boards/items being browsed
  // above, which belong to the page owner. This is what powers the heart
  // button's "save to one of my boards" menu on each card. Loaded lazily
  // (only once a heart menu is first opened) since most page visits won't
  // need it.
  const {
    userId: myUserId,
    boards: myBoards,
    items: myItems,
    addItem: addToMyWishlist,
    moveItem: moveInMyWishlist,
    ensureLoaded: ensureMyWishlistLoaded,
    isLoading: isLoadingMyWishlist,
  } = useWishlist({ lazy: true });
  const { user: myUser } = useCurrentUser();
  const { toasts, showToast } = useToast();

  // Viewing your own public link redirects to real wishlist
  useEffect(() => {
    if (myUserId && userId && myUserId === userId) {
      navigate("/wishlist", { replace: true });
    }
  }, [myUserId, userId, navigate]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    setIsLoadingBoards(true);
    listPublicWishlistBoards(userId)
      .then(({ owner, boards: boardList }) => {
        if (cancelled) return;
        setOwnerName(owner.name);
        setBoards(boardList);
        const defaultBoard = boardList.find((board) => board.isDefault) ?? boardList[0] ?? null;
        setActiveBoardId(defaultBoard?.id ?? null);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Something went wrong loading this wishlist.");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBoards(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!activeBoardId) {
      setItems([]);
      return;
    }
    let cancelled = false;

    setIsLoadingItems(true);
    getPublicWishlistBoardItems(activeBoardId)
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "This board is private or no longer available.");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingItems(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBoardId]);

  return (
    <div className={styles.page}>
      <ToastStack toasts={toasts} />
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar />

        <main className={`${styles.main} dpmn-section`}>
          <button type="button" className={styles.backLink} onClick={() => navigate("/friends")}>
            <span aria-hidden="true">←</span>
            Back to friends
          </button>

          <div className={styles.header}>
            <div>
              <h1 className={`${styles.title} dpmn-page-title`}>{ownerName ? `${ownerName}'s Wishlist` : "Wishlist"}</h1>
              <p className={`${styles.subtitle} dpmn-supporting-text`}>Browse their public wishlist boards</p>
            </div>
          </div>

          {isLoadingBoards && <CenteredMessage text="Loading wishlist…" />}

          {!isLoadingBoards && boards.length === 0 && !error && (
            <CenteredMessage text="This user has no public boards." />
          )}

          {!isLoadingBoards && error && boards.length === 0 && <CenteredMessage text={error} />}

          {!isLoadingBoards && boards.length > 0 && (
            <>
              <div className={styles.boardTabsRow}>
                {boards.map((board) => (
                  <button
                    key={board.id}
                    type="button"
                    className={`${styles.boardTab} ${board.id === activeBoardId ? styles.boardTabActive : ""}`}
                    onClick={() => setActiveBoardId(board.id)}
                  >
                    {board.name}
                  </button>
                ))}
              </div>

              {isLoadingItems && <CenteredMessage text="Loading board…" />}

              {!isLoadingItems && error && <CenteredMessage text={error} />}

              {!isLoadingItems && !error && items.length === 0 && (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon} />
                  <p className={styles.emptyTitle}>This board is empty</p>
                </div>
              )}

              {!isLoadingItems && !error && items.length > 0 && (
                <div className={styles.itemsGrid}>
                  {items.map((item, index) => {
                    const cardColor = CARD_BORDER_COLORS[index % CARD_BORDER_COLORS.length];
                    const myMatchingItem = myItems.find((mine) => mine.productId === item.productId);
                    return (
                      <ProductCard
                        key={item.id}
                        product={productFromWishlistItem(item)}
                        dopumBalance={myUser?.currencyBalance}
                        borderColor={cardColor}
                        rotateClass={`card-${(index % 4) + 1}`}
                        onHoverChange={(isHovering) => setHoveredCardColor(isHovering ? cardColor : null)}
                        wishlist={{
                          boards: myBoards,
                          wishlistItem: myMatchingItem,
                          isLoggedIn: !!myUserId,
                          onRequireLogin: () => showToast("Log in to save items to your wishlist."),
                          onOpen: ensureMyWishlistLoaded,
                          isLoadingBoards: isLoadingMyWishlist,
                          onAddToBoard: (boardId) => addToMyWishlist(item.productId, boardId),
                          onMoveToBoard: (itemId, boardId) => moveInMyWishlist(itemId, boardId),
                          onAlreadyOnBoard: (name) => showToast(`Already on "${name}"`),
                          onSaved: (name) => showToast(`Saved to "${name}"`),
                          onError: (error) => showToast(errorMessage(error)),
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </BackgroundStickers>
    </div>
  );
}

function CenteredMessage({ text }: { text: string }) {
  return <div className={styles.centeredMessage}>{text}</div>;
}

