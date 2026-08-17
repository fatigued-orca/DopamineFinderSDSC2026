import type { Product } from "../types/product";
import styles from "./ProductCard.module.css";
import { Link } from 'react-router-dom';
export function ProductCard({ product, dopumBalance }: { product: Product; dopumBalance?: number }) {
  const shortfall = dopumBalance === undefined ? null : Math.max(0, product.price - dopumBalance);
  return (
    <Link 
      to={`/product/${product.id}`}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className={styles.card}>
        <div className={styles.imageWrap}>
          {product.imageUrl && <img src={product.imageUrl} alt={product.name} className={styles.image} />}
        </div>
        <div className={styles.body}>
          <span className={styles.department}>{product.department}</span>
          <p className={styles.name}>{product.name}</p>
          <p className={styles.price}>{product.price.toFixed(2)} Dopum</p>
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
