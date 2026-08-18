import type { Product } from "../types/product";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  dopumBalance?: number;
}

export function ProductGrid({ products, isLoading, error, dopumBalance }: ProductGridProps) {
  if (error) {
    return <div className={styles.message}>{error}</div>;
  }

  if (!isLoading && products.length === 0) {
    return <div className={styles.message}>No products match your filters.</div>;
  }

  return (
    <div className={styles.grid} aria-busy={isLoading}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} dopumBalance={dopumBalance} />
      ))}
    </div>
  );
}
