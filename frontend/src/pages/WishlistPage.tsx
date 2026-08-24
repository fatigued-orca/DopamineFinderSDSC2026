import { useEffect, useState } from "react";
import { ApiError } from "../api/wishlist";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useWishlist } from "../hooks/useWishlist";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistPage.module.css";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { CloseIcon, HeartIcon, LinkIcon } from "../components/icons";
import { ProductCard } from "../components/ProductCard";
import { useToast, ToastStack } from "../components/Toast";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { productFromWishlistItem } from "../lib/wishlistProduct";
import { LoginRequired } from "../components/LoginRequired";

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
    addItem,
    moveItem,
    removeItem,
  } = useWishlist();

  const { user } = useCurrentUser();
  const { toasts, showToast } = useToast();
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
                    <ProductCard
                      key={item.id}
                      product={productFromWishlistItem(item)}
                      dopumBalance={user?.currencyBalance}
                      borderColor={cardColor}
                      rotateClass={rotateClass}
                      onHoverChange={(isHovering) => setHoveredCardColor(isHovering ? cardColor : null)}
                      cornerBadge={getUrgencyBadge(item.id) ?? undefined}
                      onRequestRemove={() => setRemoveCandidate(item)}
                      wishlist={{
                        boards,
                        wishlistItem: item,
                        isLoggedIn: !!userId,
                        onRequireLogin: () => showToast("Log in to save items."),
                        onAddToBoard: (boardId) => addItem(item.productId, boardId),
                        onMoveToBoard: (itemId, boardId) => moveItem(itemId, boardId),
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
