import type { Product } from "../types/product";
import styles from "./ProductCard.module.css";
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
  dopumBalance?: number;
  // Playful-card treatment (colored border/shadow, slight rotation, and
  // background-sticker hover tinting) — opt-in via these, since ProductCard
  // is also used undecorated (e.g. LandingPage's "Fresh in the catalog" rail).
  borderColor?: string;
  rotateClass?: string;
  onHoverChange?: (isHovering: boolean) => void;
}

export function ProductCard({ product, dopumBalance, borderColor, rotateClass, onHoverChange }: ProductCardProps) {
  const shortfall = dopumBalance === undefined ? null : Math.max(0, product.price - dopumBalance);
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
          {product.imageUrl && <img src={product.imageUrl} alt={product.name} className={styles.image} />}
        </div>
        <div className={styles.body}>
          <span className={styles.department}>{product.department}</span>
          <p className={styles.name}>{product.name}</p>
          <p className={styles.price}>{product.price.toFixed(2)} Dopums</p>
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
