import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { addCartItem } from './api/cart';
import { listProducts } from './api/products';
import { Navbar } from './components/Navbar';
import { publishCartCount } from './lib/cartEvents';
import { getCartUserId } from './lib/cartUser';
import type { ProductView } from './types/product';
import styles from './LandingPage.module.css';

const INITIAL_PRODUCT_COUNT = 24;

export default function LandingPage() {
  const discoverSectionRef = useRef<HTMLElement>(null);
  const [products, setProducts] = useState<ProductView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartFeedback, setCartFeedback] = useState<{
    productId: string;
    message: string;
    isError: boolean;
  } | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [visibleProductCount, setVisibleProductCount] = useState(INITIAL_PRODUCT_COUNT);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const result = await listProducts();
        if (!cancelled) {
          setProducts(result);
          setError('');
        }
      } catch (requestError) {
        console.error('Failed to load products.', requestError);
        if (!cancelled) setError('Could not load products.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const topSellers = products.slice(0, 4);
  const visibleProducts = products.slice(0, visibleProductCount);
  const backToSchool = useMemo(() => {
    const schoolFriendly = products.filter((product) =>
      /electronics|clothing|accessories|miscellaneous/i.test(product.department),
    );
    return (schoolFriendly.length >= 4 ? schoolFriendly : products.slice(4)).slice(0, 4);
  }, [products]);

  const handleAddToCart = async (product: ProductView) => {
    const productId = product._id ?? product.id;
    if (!productId) return;

    setAddingProductId(productId);
    setCartFeedback(null);

    try {
      const result = await addCartItem(getCartUserId(), productId);
      const updatedItem = result.cart.items.find((item) => item.productId === productId);
      publishCartCount(result.cart.itemCount);
      setCartFeedback({
        productId,
        message: `Added 1. You now have ${updatedItem?.quantity ?? 1} in your cart (${result.cart.itemCount} total).`,
        isError: false,
      });
    } catch (requestError) {
      console.error('Failed to add product to cart.', requestError);
      setCartFeedback({
        productId,
        message: 'Could not add this item to the cart.',
        isError: true,
      });
    } finally {
      setAddingProductId(null);
    }
  };

  const scrollToDiscover = () => {
    discoverSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.contentWrapper}>
        <Navbar activeItem="Home" />

        <main className={styles.main}>
          <section className={styles.heroSection}>
            <div className={styles.heroCard}>
              <h1 className={styles.heroTitle}>
                No Cost,<br />No Limits
              </h1>
              <div className={styles.heroDivider} />
              <p style={{ margin: '0 0 32px', fontSize: '18px', fontWeight: 500, color: '#D1D5DC' }}>
                Unlimited shopping with DPMN.
              </p>
              <button className={styles.heroButton} onClick={scrollToDiscover}>
                Discover
              </button>
            </div>

            <div className={styles.heroImagePlaceholder}>
              <div style={{ position: 'relative', width: '80px', height: '60px' }}>
                <div style={{ position: 'absolute', left: '-32px', top: '-32px', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#d1d5dc' }} />
                <div style={{ width: '80px', height: '60px', borderBottom: '60px solid rgba(0,0,0,0.05)', borderLeft: '40px solid transparent', borderRight: '40px solid transparent' }} />
              </div>
            </div>
          </section>

          <section className={styles.categorySection}>
            <h2 className={styles.sectionTitle}>Top Sellers</h2>
            {isLoading && <p className={styles.statusText}>Loading products...</p>}
            {error && <p className={styles.errorText}>{error}</p>}
            <div className={styles.productGrid}>
              {topSellers.map((product) => (
                <ProductCard
                  key={product._id ?? product.id ?? product.name}
                  product={product}
                  isAdding={addingProductId === (product._id ?? product.id)}
                  feedback={cartFeedback}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </section>

          <section className={styles.categorySection}>
            <h2 className={styles.sectionTitle}>Back to School</h2>
            <div className={styles.productGrid}>
              {backToSchool.map((product) => (
                <ProductCard
                  key={product._id ?? product.id ?? product.name}
                  product={product}
                  isAdding={addingProductId === (product._id ?? product.id)}
                  feedback={cartFeedback}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </section>

          <section
            className={styles.categorySection}
            ref={discoverSectionRef}
            style={{ scrollMarginTop: '80px' }}
          >
            <h2 className={styles.sectionTitle}>All Products</h2>
            <div className={styles.productGrid}>
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product._id ?? product.id ?? product.name}
                  product={product}
                  isAdding={addingProductId === (product._id ?? product.id)}
                  feedback={cartFeedback}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
            {visibleProductCount < products.length && (
              <button
                className={styles.loadMoreButton}
                type="button"
                onClick={() => setVisibleProductCount((count) => Math.min(count + 24, products.length))}
              >
                Load more products ({products.length - visibleProductCount} remaining)
              </button>
            )}
          </section>
        </main>

        <footer className={styles.footer}>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.04em' }}>DPMN</div>
            <p style={{ margin: 0, color: '#9CA3AF', lineHeight: 1.6 }}>
              Real-time shipping intelligence for your doorstep.
            </p>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Explore</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#9CA3AF', fontSize: '14px' }}>
              <span style={{ cursor: 'pointer' }}>Track Orders</span>
              <span style={{ cursor: 'pointer' }}>Delivery Updates</span>
              <span style={{ cursor: 'pointer' }}>Support</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#9CA3AF', fontSize: '14px' }}>
              <span>hello@dpmn.com</span>
              <span>+1 (800) 555-0199</span>
              <span>San Diego, CA</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: ProductView;
  className?: string;
  isAdding: boolean;
  feedback: {
    productId: string;
    message: string;
    isError: boolean;
  } | null;
  onAddToCart: (product: ProductView) => void;
}

function ProductCard({ product, className = '', isAdding, feedback, onAddToCart }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const productId = product._id ?? product.id;
  const visibleFeedback = feedback?.productId === productId ? feedback : null;

  return (
    <article className={`${styles.card} ${className}`}>
      <Link className={styles.productLink} to={productId ? `/products/${productId}` : '#'}>
        <div className={styles.cardImage}>
          {product.listingImageURL && !imageFailed ? (
            <img
              className={styles.productImage}
              src={product.listingImageURL}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className={styles.productImageFallback}>{product.name.charAt(0).toUpperCase()}</div>
          )}
        </div>
        <div className={styles.cardContent}>
          <h3 className={styles.productName}>{product.name}</h3>
          <p className={styles.productDepartment}>{product.department}</p>
          <p className={styles.productPrice}>${product.price.toFixed(2)}</p>
        </div>
      </Link>
      <div className={styles.cardAction}>
        <button
          className={styles.cardButton}
          type="button"
          disabled={!productId || isAdding}
          onClick={() => onAddToCart(product)}
        >
          {isAdding ? 'Adding...' : 'Add to cart'}
        </button>
        {visibleFeedback && (
          <p
            className={`${styles.cardFeedback} ${visibleFeedback.isError ? styles.cardFeedbackError : ''}`}
            role="status"
            aria-live="polite"
          >
            {visibleFeedback.message}
          </p>
        )}
      </div>
    </article>
  );
}
