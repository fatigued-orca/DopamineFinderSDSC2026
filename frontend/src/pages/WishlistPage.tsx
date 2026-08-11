import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/wishlist";
import { addCartItem } from "../api/cart";
import { useWishlist } from "../hooks/useWishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { CloseIcon, HeartIcon, LinkIcon } from "../components/icons";
import { useToast, ToastStack } from "../components/Toast";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { LoginRequired } from "../components/LoginRequired";
import { publishCartCount } from "../lib/cartEvents";
import { animateStarToCart } from "../lib/animateStarToCart";
import shootingStarGif from "../assets/shooting-star.gif";

// Every wishlist mutation can fail (expired session, a delete-delete race,
// a validation error) — this turns that into a message the user actually
// sees instead of a silent, console-only unhandled rejection.
function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

const CARD_BORDER_COLORS = [
  DPMNcoloring.pink,
  DPMNcoloring.blue,
  DPMNcoloring.lime,
  DPMNcoloring.violet,
  DPMNcoloring.orange,
  DPMNcoloring.gold,
];

type SortBy = "added" | "price-asc" | "price-desc";

// There's no stock field on Product yet, so this badge is derived
// deterministically from the item id (stable across re-renders and
// re-sorts) purely to flesh out the design until a real field exists.
function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const URGENCY_MESSAGES = ["Low Stock", "Selling Fast!"];

function getUrgencyBadge(itemId: string): string | null {
  const hash = hashString(itemId);
  if (hash % 5 !== 0) {
    return null;
  }
  return URGENCY_MESSAGES[hash % URGENCY_MESSAGES.length];
}

function sortItems(items: WishlistItemView[], sortBy: SortBy): WishlistItemView[] {
  const copy = [...items];
  if (sortBy === "price-asc") {
    copy.sort((a, b) => (a.productPrice ?? 0) - (b.productPrice ?? 0));
  } else if (sortBy === "price-desc") {
    copy.sort((a, b) => (b.productPrice ?? 0) - (a.productPrice ?? 0));
  } else {
    copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return copy;
}

export function WishlistPage() {
  const {
    userId,
    boards,
    items,
    isLoading,
    error,
    createBoard,
    deleteBoard,
    toggleBoardVisibility,
    moveItem,
    removeItem,
  } = useWishlist();

  const { toasts, showToast } = useToast();
  const navigate = useNavigate();
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>("added");
  const [isNewBoardModalOpen, setIsNewBoardModalOpen] = useState(false);
  const [removeCandidate, setRemoveCandidate] = useState<WishlistItemView | null>(null);
  const [deleteBoardCandidate, setDeleteBoardCandidate] = useState<WishlistBoard | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  // Boards load asynchronously — once they arrive, default to the user's
  // default board (or the first board) rather than leaving nothing selected.
  useEffect(() => {
    if (activeBoardId || boards.length === 0) return;
    const defaultBoard = boards.find((board) => board.isDefault) ?? boards[0];
    setActiveBoardId(defaultBoard.id);
  }, [boards, activeBoardId]);

  const activeBoard = boards.find((board) => board.id === activeBoardId) ?? null;
  const visibleItems = activeBoard ? sortItems(items.filter((item) => item.boardId === activeBoard.id), sortBy) : [];

  async function handleCreateBoard(name: string) {
    try {
      const board = await createBoard(name);
      if (board) {
        setActiveBoardId(board.id);
      }
      setIsNewBoardModalOpen(false);
    } catch (error) {
      showToast(errorMessage(error));
    }
  }

  async function handleShareLink() {
    if (!userId) return;
    const link = `${window.location.origin}/users/${userId}/wishlist`;
    try {
      await navigator.clipboard.writeText(link);
      showToast("Link copied!");
    } catch {
      showToast(link);
    }
  }

  async function handleAddToCart(productId: string, quantity: number) {
    try {
      const { cart } = await addCartItem(productId, quantity);
      publishCartCount(cart.itemCount);
      showToast(`Added ${quantity} to cart`);
    } catch (error) {
      showToast(errorMessage(error));
    }
  }

  // "Buy Now" reuses the same cart pipeline as "Add to Cart" — it puts the
  // item on the server-side cart and jumps straight to checkout, rather than
  // a separate cart-bypassing order flow that doesn't exist anywhere yet.
  async function handleBuyNow(productId: string, quantity: number) {
    try {
      const { cart } = await addCartItem(productId, quantity);
      publishCartCount(cart.itemCount);
      navigate("/checkout");
    } catch (error) {
      showToast(errorMessage(error));
    }
  }

  async function handleConfirmDeleteBoard() {
    if (!deleteBoardCandidate) return;
    try {
      await deleteBoard(deleteBoardCandidate.id);
      if (activeBoardId === deleteBoardCandidate.id) {
        setActiveBoardId(null);
      }
      setDeleteBoardCandidate(null);
    } catch (error) {
      showToast(errorMessage(error));
    }
  }

  return (
    <div className={styles.page}>
      <ToastStack toasts={toasts} />
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar activeItem="Wishlist" />

        <main className={`${styles.main} dpmn-section`}>
          <div className={styles.header}>
            <div>
              <h1 className={`${styles.title} dpmn-page-title`}>My Wishlist</h1>
              <p className={`${styles.subtitle} dpmn-supporting-text`}>
                {items.length} {items.length === 1 ? "item" : "items"} across {boards.length}{" "}
                {boards.length === 1 ? "board" : "boards"}
              </p>
            </div>
            {userId && (
              <button
                type="button"
                className={`${styles.shareLinkBtn} dpmn-button dpmn-button-secondary dpmn-button-pill dpmn-button-small`}
                onClick={handleShareLink}
              >
                <LinkIcon color="#17171a" size={14} />
                Share My Wishlist
              </button>
            )}
          </div>

          {!userId && (
            <LoginRequired
              title="Log in to view your wishlist"
              description="Your wishlist boards and saved products are connected to your account."
              redirectTo="/wishlist"
            />
          )}
          {userId && isLoading && <CenteredMessage text="Loading your wishlist…" />}
          {userId && !isLoading && error && <CenteredMessage text={error} />}

          {userId && !isLoading && !error && (
            <>
              <BoardTabsRow
                boards={boards}
                items={items}
                activeBoardId={activeBoardId}
                onSelectBoard={setActiveBoardId}
                onNewBoard={() => setIsNewBoardModalOpen(true)}
              />

              {activeBoard && (
                <BoardToolbar
                  board={activeBoard}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  onToggleVisibility={async (isPublic) => {
                    try {
                      await toggleBoardVisibility(activeBoard.id, isPublic);
                    } catch (error) {
                      showToast(errorMessage(error));
                    }
                  }}
                  onDeleteBoard={() => setDeleteBoardCandidate(activeBoard)}
                />
              )}

              {visibleItems.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>
                    <HeartIcon color="currentColor" size={28} />
                  </div>
                  <p className={styles.emptyTitle}>This board is empty</p>
                  <p className={`${styles.emptySubtitle} dpmn-supporting-text`}>Save items from the shop to fill it up!</p>
                </div>
              ) : (
                <div className={styles.itemsGrid}>
                  {visibleItems.map((item, index) => {
                    const cardColor = CARD_BORDER_COLORS[index % CARD_BORDER_COLORS.length];
                    const rotateClass = `card-${(index % 4) + 1}`;
                    return (
                    <WishlistCard
                      key={item.id}
                      item={item}
                      boards={boards}
                      borderColor={cardColor}
                      rotateClass={rotateClass}
                      onHoverChange={(isHovering) => setHoveredCardColor(isHovering ? cardColor : null)}
                      onMoveToBoard={async (boardId) => {
                        const board = boards.find((b) => b.id === boardId);
                        if (item.boardId === boardId) {
                          if (board) showToast(`Already on "${board.name}"`);
                          return;
                        }
                        try {
                          await moveItem(item.id, boardId);
                          if (board) showToast(`Saved to "${board.name}"`);
                        } catch (error) {
                          showToast(errorMessage(error));
                        }
                      }}
                      onRequestRemove={() => setRemoveCandidate(item)}
                      onAddToCart={(quantity, buttonElement) => {
                        animateStarToCart(buttonElement, { imageUrl: shootingStarGif, duration: 2000 });
                        handleAddToCart(item.productId, quantity);
                      }}
                      onBuyNow={(quantity) => handleBuyNow(item.productId, quantity)}
                    />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </BackgroundStickers>

      <NewBoardModal
        isOpen={isNewBoardModalOpen}
        onClose={() => setIsNewBoardModalOpen(false)}
        onCreate={handleCreateBoard}
      />

      <ConfirmRemoveModal
        item={removeCandidate}
        onClose={() => setRemoveCandidate(null)}
        onConfirm={async () => {
          if (!removeCandidate) return;
          try {
            await removeItem(removeCandidate.id);
            setRemoveCandidate(null);
          } catch (error) {
            showToast(errorMessage(error));
          }
        }}
      />

      <ConfirmDeleteBoardModal
        board={deleteBoardCandidate}
        onClose={() => setDeleteBoardCandidate(null)}
        onConfirm={handleConfirmDeleteBoard}
      />
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function CenteredMessage({ text }: { text: string }) {
  return <div className={styles.centeredMessage}>{text}</div>;
}

function BoardTabsRow({
  boards,
  items,
  activeBoardId,
  onSelectBoard,
  onNewBoard,
}: {
  boards: WishlistBoard[];
  items: WishlistItemView[];
  activeBoardId: string | null;
  onSelectBoard: (boardId: string) => void;
  onNewBoard: () => void;
}) {
  return (
    <div className={styles.boardTabsRow}>
      <button type="button" className={styles.newBoardTab} onClick={onNewBoard}>
        + New Board
      </button>
      {boards.map((board) => {
        const count = items.filter((item) => item.boardId === board.id).length;
        const isActive = board.id === activeBoardId;
        return (
          <button
            key={board.id}
            type="button"
            className={`${styles.boardTab} ${isActive ? styles.boardTabActive : ""}`}
            onClick={() => onSelectBoard(board.id)}
          >
            {board.name}
            <span className={styles.boardTabCount}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}

function BoardToolbar({
  board,
  sortBy,
  onSortChange,
  onToggleVisibility,
  onDeleteBoard,
}: {
  board: WishlistBoard;
  sortBy: SortBy;
  onSortChange: (sortBy: SortBy) => void;
  onToggleVisibility: (isPublic: boolean) => void;
  onDeleteBoard: () => void;
}) {
  return (
    <div className={styles.toolbar}>
      <label className={styles.visibilityToggle}>
        <input
          type="checkbox"
          checked={board.isPublic}
          onChange={(e) => onToggleVisibility(e.target.checked)}
          className={styles.visibilityCheckbox}
        />
        <span className={styles.toggleTrack}>
          <span className={styles.toggleThumb} />
        </span>
        <span className={styles.visibilityLabel}>{board.isPublic ? "Public" : "Private"}</span>
      </label>

      <select
        className={`${styles.sortSelect} dpmn-input`}
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as SortBy)}
        aria-label="Sort items"
      >
        <option value="added">Recently Added</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>

      {!board.isDefault && (
        <button type="button" className={styles.deleteBoardBtn} onClick={onDeleteBoard}>
          Delete board
        </button>
      )}
    </div>
  );
}

function WishlistCard({
  item,
  boards,
  borderColor,
  rotateClass,
  onHoverChange,
  onMoveToBoard,
  onRequestRemove,
  onAddToCart,
  onBuyNow,
}: {
  item: WishlistItemView;
  boards: WishlistBoard[];
  borderColor: string;
  rotateClass: string;
  onHoverChange: (isHovering: boolean) => void;
  onMoveToBoard: (boardId: string) => void;
  onRequestRemove: () => void;
  onAddToCart: (quantity: number, buttonElement: HTMLButtonElement | null) => void;
  onBuyNow: (quantity: number) => void;
}) {
  const [isMoveMenuOpen, setIsMoveMenuOpen] = useState(false);
  const [cartQuantity, setCartQuantity] = useState(1);
  const menuRef = useRef<HTMLDivElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMoveMenuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMoveMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMoveMenuOpen]);

  const price = item.productPrice ?? 0;
  const urgencyBadge = getUrgencyBadge(item.id);

  return (
    <div
      className={`${styles.card} dpmn-card-playful ${rotateClass}`}
      style={{ borderColor, boxShadow: `4px 4px 0 ${borderColor}` }}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <button type="button" className={styles.removeBtn} onClick={onRequestRemove} aria-label="Remove from wishlist">
        <CloseIcon color="#6e6e73" size={14} />
      </button>

      <div className={styles.cardImageWrap}>
        {item.productImageURL ? (
          <ImageWithFallback src={item.productImageURL} alt={item.productName ?? ""} className={styles.cardImage} />
        ) : (
          <div className={styles.cardImagePlaceholder} />
        )}

        <div className={styles.badgeRow}>
          {urgencyBadge && <span className="dpmn-badge dpmn-badge-warning">{urgencyBadge}</span>}
        </div>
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
              className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
              onClick={() => setCartQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              -
            </button>
            <div className={styles.quantityValue}>{cartQuantity}</div>
            <button
              type="button"
              className={`${styles.quantityButton} dpmn-button dpmn-button-secondary dpmn-button-pill`}
              onClick={() => setCartQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>

            <div className={styles.moveMenuWrap} ref={menuRef}>
              <button
                type="button"
                className={`${styles.moveBtn} dpmn-button dpmn-button-secondary dpmn-button-pill`}
                onClick={() => setIsMoveMenuOpen((open) => !open)}
                aria-label="Move to board"
              >
                <HeartIcon color="#FF006D" size={13} />
              </button>
              {isMoveMenuOpen && (
                <div className={styles.moveMenu}>
                  <div className={styles.moveMenuLabel}>Move to board</div>
                  {boards.map((board) => (
                    <button
                      key={board.id}
                      type="button"
                      className={`${styles.moveMenuItem} ${board.id === item.boardId ? styles.moveMenuItemActive : ""}`}
                      onClick={() => {
                        onMoveToBoard(board.id);
                        setIsMoveMenuOpen(false);
                      }}
                    >
                      {board.name}
                      {board.id === item.boardId && <span className={styles.moveMenuCheck}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={styles.buttonRow}>
            <button
              type="button"
              className={`${styles.buyButton} dpmn-button dpmn-button-pink dpmn-button-pill`}
              onClick={() => onBuyNow(cartQuantity)}
            >
              Buy Now
            </button>
            <button
              type="button"
              ref={cartButtonRef}
              className={`${styles.cartButton} dpmn-button dpmn-button-dark dpmn-button-pill`}
              onClick={() => onAddToCart(cartQuantity, cartButtonRef.current)}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageWithFallback(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [didError, setDidError] = useState(false);
  const { src, alt, className, ...rest } = props;

  useEffect(() => {
    setDidError(false);
  }, [src]);

  if (didError) {
    return <div className={`${styles.cardImagePlaceholder} ${className ?? ""}`} role="img" aria-label={alt} />;
  }

  return <img src={src} alt={alt} className={className} {...rest} onError={() => setDidError(true)} />;
}

function NewBoardModal({
  isOpen,
  onClose,
  onCreate,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}) {
  const [name, setName] = useState("");

  if (!isOpen) return null;

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setName("");
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.modalContent} dpmn-card dpmn-card-padded`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>New Board</h2>
          <button type="button" className={styles.modalCloseBtn} onClick={onClose} aria-label="Close">
            <CloseIcon color="#6e6e73" size={16} />
          </button>
        </div>

        <div className={`dpmn-field ${styles.modalField}`}>
          <label className="dpmn-label" htmlFor="board-name-input">
            Board Name
          </label>
          <input
            id="board-name-input"
            className="dpmn-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="e.g. Birthday Ideas"
            autoFocus
          />
        </div>

        <button
          type="button"
          className={`${styles.modalSubmitBtn} dpmn-button dpmn-button-dark dpmn-button-pill`}
          onClick={handleSubmit}
          disabled={!name.trim()}
        >
          Create Board
        </button>
      </div>
    </div>
  );
}

function ConfirmRemoveModal({
  item,
  onClose,
  onConfirm,
}: {
  item: WishlistItemView | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!item) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.modalContent} dpmn-card dpmn-card-padded`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Remove item?</h2>
          <button type="button" className={styles.modalCloseBtn} onClick={onClose} aria-label="Close">
            <CloseIcon color="#6e6e73" size={16} />
          </button>
        </div>

        <p className={`${styles.modalBody} dpmn-supporting-text`}>
          Remove <strong>{item.productName ?? "this item"}</strong> from your wishlist? This can't be undone.
        </p>

        <div className={styles.modalActions}>
          <button
            type="button"
            className={`${styles.modalCancelBtn} dpmn-button dpmn-button-secondary dpmn-button-pill`}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`${styles.modalDangerBtn} dpmn-button dpmn-button-pill`}
            onClick={onConfirm}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmDeleteBoardModal({
  board,
  onClose,
  onConfirm,
}: {
  board: WishlistBoard | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!board) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.modalContent} dpmn-card dpmn-card-padded`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Delete board?</h2>
          <button type="button" className={styles.modalCloseBtn} onClick={onClose} aria-label="Close">
            <CloseIcon color="#6e6e73" size={16} />
          </button>
        </div>

        <p className={`${styles.modalBody} dpmn-supporting-text`}>
          Delete <strong>{board.name}</strong>? Its items will move to your default board. This can't be undone.
        </p>

        <div className={styles.modalActions}>
          <button
            type="button"
            className={`${styles.modalCancelBtn} dpmn-button dpmn-button-secondary dpmn-button-pill`}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`${styles.modalDangerBtn} dpmn-button dpmn-button-pill`}
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
