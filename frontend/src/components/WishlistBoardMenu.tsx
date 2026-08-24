import { useEffect, useRef, useState, type MouseEvent } from "react";
import { HeartIcon } from "./icons";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";
import styles from "./WishlistBoardMenu.module.css";

interface WishlistBoardMenuProps {
  boards: WishlistBoard[];
  // This product's existing wishlist entry, if it's already saved somewhere.
  wishlistItem?: WishlistItemView;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  // Fires when the menu is opened (after the login check passes) — lets a
  // caller with lazily-loaded boards (e.g. PublicWishlistPage, which doesn't
  // want to fetch the viewer's own wishlist on every page visit) fetch them
  // on first open instead of up front.
  onOpen?: () => void;
  // True while onOpen's fetch is in flight and boards is still empty — shows
  // a "Loading your boards…" label instead of a blank menu.
  isLoadingBoards?: boolean;
  onAddToBoard: (boardId: string) => Promise<unknown>;
  onMoveToBoard: (itemId: string, boardId: string) => Promise<unknown>;
  onAlreadyOnBoard: (boardName: string) => void;
  // Fires after a successful add or move, so the caller can confirm which
  // board it landed on (e.g. a `Saved to "Birthday Ideas"` toast).
  onSaved: (boardName: string) => void;
  onError: (error: unknown) => void;
  size?: number;
  // Positioning wrapper (e.g. margin-left: auto in an inline row, or
  // position: absolute for a floating overlay on a card image).
  className?: string;
  // Extra classes for the heart toggle button itself, since callers want
  // very different chrome (a 44px pill button vs. a small floating circle).
  toggleClassName?: string;
}

// Shared "heart button that opens a move-to-board popover" — used by
// ProductCard (wishlist overlay) and ProductViewPage (inline next to the
// quantity stepper) so the add/move/already-there logic and popover markup
// exist in exactly one place instead of being duplicated per page.
export function WishlistBoardMenu({
  boards,
  wishlistItem,
  isLoggedIn,
  onRequireLogin,
  onOpen,
  isLoadingBoards,
  onAddToBoard,
  onMoveToBoard,
  onAlreadyOnBoard,
  onSaved,
  onError,
  size = 13,
  className,
  toggleClassName,
}: WishlistBoardMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: globalThis.MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Every button here needs stopPropagation — this menu is rendered inside
  // ProductCard's wrapping <Link>, and without it a click would bubble up
  // and navigate away instead of toggling/selecting.
  function handleToggle(e: MouseEvent<HTMLButtonElement>): void {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    setIsOpen((open) => {
      if (!open) onOpen?.();
      return !open;
    });
  }

  async function handleSelectBoard(e: MouseEvent<HTMLButtonElement>, boardId: string): Promise<void> {
    e.preventDefault();
    e.stopPropagation();

    const board = boards.find((b) => b.id === boardId);

    if (wishlistItem?.boardId === boardId) {
      if (board) onAlreadyOnBoard(board.name);
      setIsOpen(false);
      return;
    }

    try {
      if (wishlistItem) {
        await onMoveToBoard(wishlistItem.id, boardId);
      } else {
        await onAddToBoard(boardId);
      }
      if (board) onSaved(board.name);
    } catch (error) {
      onError(error);
    }
    setIsOpen(false);
  }

  return (
    <div className={`${styles.wrap} ${className ?? ""}`} ref={wrapRef}>
      <button
        type="button"
        className={`${styles.toggle} ${toggleClassName ?? ""}`}
        onClick={handleToggle}
        aria-label="Move to board"
      >
        <HeartIcon color="#FF006D" size={size} />
      </button>
      {isOpen && (
        <div className={styles.menu}>
          <div className={styles.menuLabel}>Move to board</div>
          {isLoadingBoards && boards.length === 0 ? (
            <div className={styles.menuLabel}>Loading your boards…</div>
          ) : (
            boards.map((board) => (
              <button
                key={board.id}
                type="button"
                className={`${styles.menuItem} ${board.id === wishlistItem?.boardId ? styles.menuItemActive : ""}`}
                onClick={(e) => handleSelectBoard(e, board.id)}
              >
                {board.name}
                {board.id === wishlistItem?.boardId && <span className={styles.menuCheck}>✓</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
