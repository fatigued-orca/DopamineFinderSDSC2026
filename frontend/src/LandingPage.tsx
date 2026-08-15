import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  const discoverSectionRef = useRef<HTMLElement>(null);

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
              <svg
                className={styles.leaderboardIcon}
                width="56"
                height="56"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M7 4h10v6a5 5 0 0 1-10 0V4Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 6H4a2 2 0 0 0 2 3.5M17 6h3a2 2 0 0 1-2 3.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M12 14v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path
                  d="M8.5 20.5h7l-1-3.5h-5l-1 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <h3 className={styles.leaderboardHeading}>Leaderboard Added!</h3>
              <p className={styles.leaderboardSubtext}>
                Compete with your friends and see where you stand
              </p>
              <Link to="/friends" className={styles.heroButton}>
                View Rankings
              </Link>
            </div>
          </section>

          {/* STOREFRONT SECTION — the same paginated catalog as the PLP,
              unfiltered by default (no department dropdown here). */}
          <section className={styles.categorySection}>
            <h2 className={styles.sectionTitle}>Shop All Products</h2>
            <ProductCatalog />
          </section>

          {/* TOP SELLERS SECTION */}
          <section className={styles.categorySection}>
            <h2 className={styles.sectionTitle}>Top Sellers</h2>
            <div className={styles.productGrid}>
              {[1, 2, 3, 4].map((item) => (
                <article key={item} className={styles.card}>
                  <div className={styles.cardImage}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#E5E7EB' }} />
                  </div>
                  <div className={styles.cardContent}>
                    <div style={{ height: '12px', width: '70%', backgroundColor: '#E5E7EB', borderRadius: '4px' }} />
                    <div style={{ height: '12px', width: '40%', backgroundColor: '#F3F4F6', borderRadius: '4px' }} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section
            className={styles.categorySection}
            ref={discoverSectionRef}
            style={{ scrollMarginTop: '80px' }}
          >
            <h2 className={styles.sectionTitle}>Discover</h2>
            <div className={styles.scrollableRow}>
              {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                <article key={item} className={`${styles.card} ${styles.scrollCard}`}>
                  <div className={styles.cardImage}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#E5E7EB' }} />
                  </div>
                  <div className={styles.cardContent}>
                    <div style={{ height: '12px', width: '70%', backgroundColor: '#E5E7EB', borderRadius: '4px' }} />
                    <div style={{ height: '12px', width: '40%', backgroundColor: '#F3F4F6', borderRadius: '4px' }} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.categorySection}>
            <h2 className={styles.sectionTitle}>Back to School</h2>
            <div className={styles.productGrid}>
              {[1, 2, 3, 4].map((item) => (
                <article key={item} className={styles.card}>
                  <div className={styles.cardImage}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '8px', backgroundColor: '#E5E7EB' }} />
                  </div>
                  <div className={styles.cardContent}>
                    <div style={{ height: '12px', width: '75%', backgroundColor: '#E5E7EB', borderRadius: '4px' }} />
                    <div style={{ height: '12px', width: '50%', backgroundColor: '#F3F4F6', borderRadius: '4px' }} />
                  </div>
                </article>
              ))}
            </div>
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
