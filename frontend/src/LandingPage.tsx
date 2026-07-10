import { useEffect, useState, useRef } from 'react';
import type { ShipmentView } from './types/shipment';
import { Navbar } from './components/Navbar';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  const [shipments, setShipments] = useState<ShipmentView[]>([]);
  
  // 1. We create a "ref" to tag the Discover section
  const discoverSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch('http://localhost:4000/api/shipments/user/507f1f77bcf86cd799439011')
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        return res.json();
      })
      .then((data) => setShipments(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error('Error loading shipments:', err);
        setShipments([]);
      });
  }, []);

  // 2. This function triggers the smooth scroll down to the tagged section
  const scrollToDiscover = () => {
    discoverSectionRef.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.contentWrapper}>
        
        <Navbar activeItem="Home" />

        <main className={styles.main}>
          {/* HERO SECTION */}
          <section className={styles.heroSection}>
            <div className={styles.heroCard}>
              <h1 className={styles.heroTitle}>
                No Cost,<br />No Limits
              </h1>
              <div className={styles.heroDivider} />
              <p style={{ margin: '0 0 32px', fontSize: '18px', fontWeight: 500, color: '#D1D5DC' }}>
                Unlimited shopping with DPMN.
              </p>
              {/* 3. We attach the scroll function to the button's onClick event */}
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

          {/* DISCOVER SECTION */}
          {/* 4. We tag this specific section with the ref we created at the top */}
          <section className={styles.categorySection} ref={discoverSectionRef} style={{ scrollMarginTop: '80px' }}>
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
          
          {/* BACK TO SCHOOL SECTION */}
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