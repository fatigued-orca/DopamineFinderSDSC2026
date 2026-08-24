import type { Product } from "../types/product";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

// Matches the card-color rotation used on Wishlist/Friends' wishlist boards,
// so browsing the catalog reads as the same "playful" system.
const CARD_BORDER_COLORS = [
  DPMNcoloring.pink,
  DPMNcoloring.blue,
  DPMNcoloring.lime,
  DPMNcoloring.violet,
  DPMNcoloring.orange,
  DPMNcoloring.gold,
];

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  dopumBalance?: number;
  // Reports the hovered card's color up so a page wrapping this in
  // BackgroundStickers can tint the sky to match — omit to render undecorated.
  onHoverColorChange?: (color: string | null) => void;
}

export function ProductGrid({ products, isLoading, error, dopumBalance, onHoverColorChange }: ProductGridProps) {
  if (error) {
    return <div className={styles.message}>{error}</div>;
  }

  if (!isLoading && products.length === 0) {
    return <div className={styles.message}>No products match your filters.</div>;
  }

  return (
    <div className={styles.grid} aria-busy={isLoading}>
      {products.map((product, index) => {
        const borderColor = onHoverColorChange ? CARD_BORDER_COLORS[index % CARD_BORDER_COLORS.length] : undefined;
        return (
          <ProductCard
            key={product.id}
            product={product}
            dopumBalance={dopumBalance}
            borderColor={borderColor}
            rotateClass={onHoverColorChange ? `card-${(index % 4) + 1}` : undefined}
            onHoverChange={
              onHoverColorChange && borderColor
                ? (isHovering) => onHoverColorChange(isHovering ? borderColor : null)
                : undefined
            }
          />
        );
      })}
    </div>
  );
}
