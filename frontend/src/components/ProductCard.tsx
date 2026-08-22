import { useState } from "react";
import type { Product } from "../types/product";
import styles from "./ProductCard.module.css";
import { Link } from 'react-router-dom';
import { CloseIcon } from "./icons";
import { WishlistBoardMenu } from "./WishlistBoardMenu";
import type { WishlistBoard, WishlistItemView } from "../types/wishlist";

interface ProductCardWishlistProps {
  boards: WishlistBoard[];
  wishlistItem?: WishlistItemView;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  onOpen?: () => void;
  isLoadingBoards?: boolean;
  onAddToBoard: (boardId: string) => Promise<unknown>;
  onMoveToBoard: (itemId: string, boardId: string) => Promise<unknown>;
  onAlreadyOnBoard: (boardName: string) => void;
  onSaved: (boardName: string) => void;
  onError: (error: unknown) => void;
}

interface ProductCardProps {
  product: Product;
  dopumBalance?: number;
  // Playful-card treatment (colored border/shadow, slight rotation, and
  // background-sticker hover tinting) — opt-in via these, since ProductCard
  // is also used undecorated (e.g. LandingPage's "Fresh in the catalog" rail).
  borderColor?: string;
  rotateClass?: string;
  onHoverChange?: (isHovering: boolean) => void;
  // Every caller wires this up — the heart always shows, so every place
  // this card is used needs its own wishlist state/mutations in scope.
  wishlist: ProductCardWishlistProps;
  cornerBadge?: string;
  onRequestRemove?: () => void;
}

export function ProductCard({
  product,
  dopumBalance,
  borderColor,
  rotateClass,
  onHoverChange,
  wishlist,
  cornerBadge,
  onRequestRemove,
}: ProductCardProps) {
  const shortfall = dopumBalance === undefined ? null : Math.max(0, product.price - dopumBalance);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link
      to={`/product/${product.id}`}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block', width: '100%', height: '100%' }}
    >
      <div
        className={`${styles.card} ${borderColor ? `dpmn-card-playful ${rotateClass ?? ""}` : ""}`}
        style={borderColor ? { borderColor, boxShadow: `4px 4px 0 ${borderColor}` } : undefined}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
      >
        <div className={styles.imageWrap}>
          {product.imageUrl && !imageFailed && (
            <img
              src={product.imageUrl}
              alt={product.name}
              className={styles.image}
              onError={() => setImageFailed(true)}
            />
          )}

          {onRequestRemove && (
            <button
              type="button"
              className={styles.removeOverlay}
              aria-label="Remove from wishlist"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRequestRemove();
              }}
            >
              <CloseIcon color="#6e6e73" size={14} />
            </button>
          )}

          {cornerBadge && <span className={`dpmn-badge dpmn-badge-warning ${styles.cornerBadge}`}>{cornerBadge}</span>}
        </div>
        <div className={styles.body}>
          {product.department && <span className={styles.department}>{product.department}</span>}
          <p className={styles.name}>{product.name}</p>
          <div className={styles.priceRow}>
            <p className={styles.price}>{product.price.toFixed(2)} Dopums</p>
            <WishlistBoardMenu
              {...wishlist}
              toggleClassName={`${styles.heartToggle} dpmn-button dpmn-button-secondary dpmn-button-pill`}
            />
          </div>
          {shortfall !== null && (
            <span className={shortfall === 0 ? styles.affordable : styles.unaffordable}>
              {shortfall === 0 ? "You can afford this" : `Need ${shortfall.toFixed(2)} more`}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
