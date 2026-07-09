import { useEffect, useState } from 'react';
import type { ShipmentView } from './types/shipment';

export default function LandingPage() {
  const [shipments, setShipments] = useState<ShipmentView[]>([]);

  useEffect(() => {
    fetch('http://localhost:4000/api/shipments/user/507f1f77bcf86cd799439011')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => setShipments(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error('Error loading shipments:', err);
        setShipments([]);
      });
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F2F4F7', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ maxWidth: '1440px', margin: '0 auto', backgroundColor: '#FFFFFF' }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 32px 17px',
            borderBottom: '1px solid #99A1AF',
            backgroundColor: '#D1D5DC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#E5E7EB' }} />
            <div style={{ fontSize: '30px', fontWeight: 800, lineHeight: '36px', letterSpacing: '-1.1045px', color: '#000000' }}>
              DPMN
            </div>
            <div
              style={{
                width: '256px',
                height: '40px',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#E5E7EB',
                color: '#6A7282',
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '20px',
                letterSpacing: '-0.1504px',
              }}
            >
              Search
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {['Home', 'Cart/Basket', 'My Room'].map((label, index) => (
              <button
                key={label}
                style={{
                  border: '2px solid #000000',
                  backgroundColor: index === 0 ? '#99A1AF' : '#D1D5DC',
                  color: '#000000',
                  padding: '10px 26px',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '-0.1504px',
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
            <div style={{ width: '40px', height: '40px', borderRadius: '999px', backgroundColor: '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6A7282', fontWeight: 700, fontSize: '20px' }}>
              A
            </div>
            <div style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: '20px solid #6A7282' }} />
            </div>
          </div>
        </header>

        <main style={{ padding: '48px', display: 'flex', flexDirection: 'column', gap: '64px' }}>
          <section style={{ display: 'flex', gap: '48px', minHeight: '400px' }}>
            <div style={{ flex: '0 0 358.328px', backgroundColor: '#4A5565', color: '#FFFFFF', padding: '48px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ marginBottom: '32px' }}>
                <h1 style={{ margin: 0, fontSize: '48px', fontWeight: 700, lineHeight: '60px', letterSpacing: '0.3516px' }}>
                  No Cost,
                  <br />
                  No Limits
                </h1>
              </div>
              <div style={{ height: '1px', width: '100%', backgroundColor: '#FFFFFF', marginBottom: '24px' }} />
              <p style={{ margin: '0 0 48px', fontSize: '20px', fontWeight: 500, lineHeight: '28px', letterSpacing: '-0.4492px' }}>
                Unlimited shopping with DPMN
              </p>
              <button
                style={{
                  width: 'fit-content',
                  border: '2px solid transparent',
                  backgroundColor: '#364153',
                  color: '#FFFFFF',
                  padding: '14px 34px',
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '20px',
                  letterSpacing: '-0.1504px',
                  cursor: 'pointer',
                }}
              >
                Sign Up
              </button>
            </div>

            <div style={{ flex: '1 1 0%', backgroundColor: '#99A1AF', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: '80px', height: '60px' }}>
                <div style={{ position: 'absolute', left: '-32px', top: '-32px', width: '64px', height: '64px', borderRadius: '999px', backgroundColor: '#4A5565' }} />
                <div style={{ position: 'absolute', left: '-5.36px', top: '-7.66px', width: '90.727px', height: '75.322px', transform: 'rotate(12deg)' }}>
                  <div style={{ width: '80px', height: '60px', borderBottom: '60px solid rgba(0,0,0,0)', borderLeft: '40px solid rgba(0,0,0,0)', borderRight: '40px solid rgba(0,0,0,0)', borderStyle: 'solid', borderRadius: '6px' }} />
                </div>
              </div>
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ width: '146.164px', height: '52px', backgroundColor: '#364153', display: 'flex', alignItems: 'center', paddingLeft: '32px' }}>
              <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: '20px', fontWeight: 700, lineHeight: '28px', letterSpacing: '-0.4492px' }}>
                Discover
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '24px' }}>
              {Array.isArray(shipments) &&
                shipments.map((shipment, index) => {
                  if (index >= 4) return null;

                  return (
                    <article
                      key={shipment.id}
                      style={{
                        border: '2px solid #000000',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                      }}
                    >
                      <div style={{ height: '244.75px', backgroundColor: '#99A1AF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px', color: '#FFFFFF' }}>
                          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Tracking</div>
                          <div style={{ fontSize: '16px', fontWeight: 700, wordBreak: 'break-all' }}>{shipment.id}</div>
                          <div style={{ fontSize: '14px', fontWeight: 600 }}>Status: {shipment.status}</div>
                          <div style={{ fontSize: '14px' }}>Stop: {shipment.currentStopKey}</div>
                          <div style={{ fontSize: '13px' }}>Position: {shipment.courierPosition.x}, {shipment.courierPosition.y}</div>
                        </div>
                      </div>
                      <div style={{ padding: '12px 24px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ fontSize: '13px', color: '#364153', fontWeight: 600 }}>Courier: {shipment.courier.name}</div>
                        <div style={{ fontSize: '13px', color: '#6A7282' }}>Vehicle: {shipment.courier.vehicle}</div>
                        <div style={{ fontSize: '13px', color: '#6A7282' }}>ETA: {new Date(shipment.estimatedDeliveryAt).toLocaleDateString()}</div>
                        <button
                          style={{
                            border: '2px solid #000000',
                            backgroundColor: '#FFFFFF',
                            color: '#000000',
                            padding: '10px 2px',
                            fontSize: '14px',
                            fontWeight: 700,
                            lineHeight: '20px',
                            letterSpacing: '-0.1504px',
                            cursor: 'pointer',
                          }}
                        >
                          View Tracking
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ width: '220px', height: '52px', backgroundColor: '#364153', display: 'flex', alignItems: 'center', paddingLeft: '24px' }}>
              <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: '20px', fontWeight: 700, lineHeight: '28px', letterSpacing: '-0.4492px' }}>
                Top Sellers
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '24px' }}>
              {[1, 2, 3, 4].map((item) => (
                <article key={item} style={{ border: '2px solid #000000', backgroundColor: '#F3F4F6', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '160px', backgroundColor: '#99A1AF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '999px', backgroundColor: '#4A5565' }} />
                  </div>
                  <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ height: '14px', width: '70%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '55%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '40%', backgroundColor: '#6A7282' }} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ width: '250px', height: '52px', backgroundColor: '#364153', display: 'flex', alignItems: 'center', paddingLeft: '24px' }}>
              <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: '20px', fontWeight: 700, lineHeight: '28px', letterSpacing: '-0.4492px' }}>
                Back to School
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '24px' }}>
              {[1, 2, 3, 4].map((item) => (
                <article key={item} style={{ border: '2px solid #000000', backgroundColor: '#F3F4F6', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '160px', backgroundColor: '#D1D5DC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '999px', backgroundColor: '#6A7282' }} />
                  </div>
                  <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ height: '14px', width: '75%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '50%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '45%', backgroundColor: '#6A7282' }} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ width: '240px', height: '52px', backgroundColor: '#364153', display: 'flex', alignItems: 'center', paddingLeft: '24px' }}>
              <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: '20px', fontWeight: 700, lineHeight: '28px', letterSpacing: '-0.4492px' }}>
                Summer Fashion
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '24px' }}>
              {[1, 2, 3, 4].map((item) => (
                <article key={item} style={{ border: '2px solid #000000', backgroundColor: '#F3F4F6', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '160px', backgroundColor: '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '999px', backgroundColor: '#99A1AF' }} />
                  </div>
                  <div style={{ padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ height: '14px', width: '80%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '60%', backgroundColor: '#6A7282' }} />
                    <div style={{ height: '12px', width: '50%', backgroundColor: '#6A7282' }} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>

        <footer style={{ backgroundColor: '#364153', color: '#FFFFFF', padding: '40px 48px 48px', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: '32px' }}>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '12px' }}>DPMN</div>
            <p style={{ margin: 0, color: '#D1D5DC', lineHeight: 1.6 }}>
              Real-time shipping intelligence for your doorstep.
            </p>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Explore</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: '#D1D5DC' }}>
              <span>Track Orders</span>
              <span>Delivery Updates</span>
              <span>Support</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: '#D1D5DC' }}>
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