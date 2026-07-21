import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPublicWishlistBoardItems, listPublicWishlistBoards } from "../api/publicWishlist";
import { ApiError } from "../api/wishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { CartIcon } from "../components/icons";

const CARD_BORDER_COLORS = ["#FF006D", "#3B82F6", "#84CC16", "#8B5CF6", "#F97316", "#EAB308"];

export function PublicWishlistPage() {
  const { userId } = useParams<{ userId: string }>();

  const [ownerName, setOwnerName] = useState<string | null>(null);
  const [boards, setBoards] = useState<WishlistBoard[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [items, setItems] = useState<WishlistItemView[]>([]);
  const [isLoadingBoards, setIsLoadingBoards] = useState(true);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      <BackgroundStickers isDark={false}>
        <Navbar />

        <main className={styles.main}>
          <div className={styles.header}>
            <h1 className={styles.title}>{ownerName ? `${ownerName}'s Wishlist` : "Wishlist"}</h1>
            <p className={styles.subtitle}>Browse their public wishlist boards</p>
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

function PublicWishlistCard({ item, borderColor }: { item: WishlistItemView; borderColor: string }) {
  const price = item.productPrice ?? 0;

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
          {/* Adding another user's public wishlist item to your own cart isn't
              wired up yet — no cart persistence exists in the app. */}
          <button type="button" className={styles.addToCartBtn} disabled title="Coming soon">
            <CartIcon color="white" size={13} />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
