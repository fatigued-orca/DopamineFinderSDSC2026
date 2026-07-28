import type { Product } from "../types/product";
import styles from "./ProductCard.module.css";
import { Link } from 'react-router-dom';
export function ProductCard({ product }: { product: Product }) {
  return (
    <Link 
      to={`/products/${product.id}`}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className={styles.card}>
        <div className={styles.imageWrap}>
          {product.imageUrl && <img src={product.imageUrl} alt={product.name} className={styles.image} />}
        </div>
        <div className={styles.body}>
          <span className={styles.department}>{product.department}</span>
          <p className={styles.name}>{product.name}</p>
          <p className={styles.price}>${product.price.toFixed(2)}</p>
        </div>
      </div>
    </Link>
  );
}
