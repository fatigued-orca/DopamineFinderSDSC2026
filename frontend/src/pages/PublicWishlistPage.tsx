import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPublicWishlistBoardItems, listPublicWishlistBoards } from "../api/publicWishlist";
import { ApiError } from "../api/wishlist";
import { useWishlist } from "../hooks/useWishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { CartIcon, HeartIcon } from "../components/icons";
import { useToast, ToastStack } from "../components/Toast";

const CARD_BORDER_COLORS = ["#FF006D", "#3B82F6", "#84CC16", "#8B5CF6", "#F97316", "#EAB308"];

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

  async function handleSaveToMyBoard(productId: string, boardId: string) {
    const existingMine = myItems.find((mine) => mine.productId === productId);
    const board = myBoards.find((b) => b.id === boardId);

    if (existingMine && existingMine.boardId === boardId) {
      if (board) showToast(`Already on "${board.name}"`);
      return;
    }

    try {
      if (existingMine) {
        await moveInMyWishlist(existingMine.id, boardId);
      } else {
        await addToMyWishlist(productId, boardId);
      }

      if (board) showToast(`Saved to "${board.name}"`);
    } catch (error) {
      showToast(errorMessage(error));
    }
  }

  return (
    <div className={styles.page}>
      <ToastStack toasts={toasts} />
      <BackgroundStickers isDark={false}>
        <Navbar />

        <main className={styles.main}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>{ownerName ? `${ownerName}'s Wishlist` : "Wishlist"}</h1>
              <p className={styles.subtitle}>Browse their public wishlist boards</p>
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
                  {items.map((item, index) => (
                    <PublicWishlistCard
                      key={item.id}
                      item={item}
                      borderColor={CARD_BORDER_COLORS[index % CARD_BORDER_COLORS.length]}
                      myUserId={myUserId}
                      myBoards={myBoards}
                      myItems={myItems}
                      isLoadingMyBoards={isLoadingMyWishlist}
                      onOpenSaveMenu={ensureMyWishlistLoaded}
                      onSaveToMyBoard={(boardId) => handleSaveToMyBoard(item.productId, boardId)}
                    />
                  ))}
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

function PublicWishlistCard({
  item,
  borderColor,
  myUserId,
  myBoards,
  myItems,
  isLoadingMyBoards,
  onOpenSaveMenu,
  onSaveToMyBoard,
}: {
  item: WishlistItemView;
  borderColor: string;
  myUserId: string | null;
  myBoards: WishlistBoard[];
  myItems: WishlistItemView[];
  isLoadingMyBoards: boolean;
  onOpenSaveMenu: () => void;
  onSaveToMyBoard: (boardId: string) => void;
}) {
  const [isSaveMenuOpen, setIsSaveMenuOpen] = useState(false);
  const [cartQuantity, setCartQuantity] = useState(1);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSaveMenuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsSaveMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSaveMenuOpen]);

  const price = item.productPrice ?? 0;
  const myMatchingItem = myItems.find((mine) => mine.productId === item.productId);

  return (
    <div className={styles.card} style={{ borderColor, boxShadow: `0 4px 18px -4px ${borderColor}55` }}>
      <div className={styles.cardImageWrap}>
        {item.productImageURL ? (
          <img src={item.productImageURL} alt={item.productName ?? ""} className={styles.cardImage} />
        ) : (
          <div className={styles.cardImagePlaceholder} />
        )}
      </div>

      <div className={styles.cardBody}>
        <p className={styles.cardName}>{item.productName ?? "Product no longer available"}</p>
        <div className={styles.cardPriceRow}>
          <span className={styles.cardPrice}>${price.toFixed(2)}</span>
        </div>

        <div className={styles.cardActions}>
          <div className={styles.quantityRow}>
            <button
              type="button"
              className={styles.quantityButton}
              onClick={() => setCartQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              -
            </button>
            <div className={styles.quantityValue}>{cartQuantity}</div>
            <button
              type="button"
              className={styles.quantityButton}
              onClick={() => setCartQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>

            {myUserId && (
              <div className={styles.moveMenuWrap} ref={menuRef}>
                <button
                  type="button"
                  className={styles.moveBtn}
                  onClick={() => {
                    setIsSaveMenuOpen((open) => !open);
                    onOpenSaveMenu();
                  }}
                  aria-label="Save to one of my boards"
                >
                  <HeartIcon color="#FF006D" size={13} />
                </button>
                {isSaveMenuOpen && (
                  <div className={styles.moveMenu}>
                    <div className={styles.moveMenuLabel}>Save to my board</div>
                    {isLoadingMyBoards && myBoards.length === 0 ? (
                      <div className={styles.moveMenuLabel}>Loading your boards…</div>
                    ) : (
                      myBoards.map((board) => (
                      <button
                        key={board.id}
                        type="button"
                        className={`${styles.moveMenuItem} ${
                          myMatchingItem?.boardId === board.id ? styles.moveMenuItemActive : ""
                        }`}
                        onClick={() => {
                          onSaveToMyBoard(board.id);
                          setIsSaveMenuOpen(false);
                        }}
                      >
                        {board.name}
                        {myMatchingItem?.boardId === board.id && <span className={styles.moveMenuCheck}>✓</span>}
                      </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className={styles.buttonRow}>
            <button type="button" className={styles.buyButton}>
              Buy Now
            </button>
            <button type="button" className={styles.cartButton}>
              <CartIcon color="white" size={13} />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
