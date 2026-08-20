import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { BackgroundStickers } from './components/BackgroundStickers';
import { ProductCard } from './components/ProductCard';
import { LeagueProgression } from './components/LeagueProgression';
import { LeaderboardView } from './components/LeaderboardView';
import { LoginRequired } from './components/LoginRequired';
import { ToastStack, useToast } from './components/Toast';
import { useCurrentUser } from './hooks/useCurrentUser';
import { useProducts } from './hooks/useProducts';
import { useWishlist } from './hooks/useWishlist';
import { ApiError } from './api/wishlist';
import { getCurrencyBalance } from './api/currency';
import { getCohortLeaderboard } from './api/leaderboard';
import { getCardFlipStatus, type CardFlipStatus } from './api/cardFlip';
import { DEPARTMENT_TYPES, type DepartmentType } from './types/product';
import type { LeaderboardEntryView, LeagueTier } from './types/leaderboard';
import { DPMNcoloring } from './lib/dpmncoloring';
import { JoystickIcon, SparklesIcon, UsersIcon, ZapIcon } from './components/icons';
import styles from './LandingPage.module.css';

function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

const TICKER_ITEMS = [
  'Shop everything using Dopums you earn — no card required.',
  'Play a free game every day for more Dopums.',
  'Climb the weekly leaderboard to unlock new leagues.',
  'Add friends and compare your XP.',
];

const CATEGORY_COLORS = [
  DPMNcoloring.blue,
  DPMNcoloring.pink,
  DPMNcoloring.gold,
  DPMNcoloring.orange,
  DPMNcoloring.lime,
  DPMNcoloring.violet,
];

const TIER_BADGE_CLASS: Record<LeagueTier, string> = {
  Bronze: 'dpmn-badge-warning',
  Silver: 'dpmn-badge-neutral',
  Gold: 'dpmn-badge-highlight',
  Platinum: 'dpmn-badge-info',
  Emerald: 'dpmn-badge-success',
};

interface HeroData {
  currencyBalance: number | null;
  tier: LeagueTier | null;
  entry: LeaderboardEntryView | null;
  flip: CardFlipStatus | null;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, isLoading: isUserLoading } = useCurrentUser();
  const shopSectionRef = useRef<HTMLElement>(null);

  const [heroData, setHeroData] = useState<HeroData>({ currencyBalance: null, tier: null, entry: null, flip: null });
  const [isHeroLoading, setIsHeroLoading] = useState(true);
  // Tints the sky section's clouds to match whatever card is hovered,
  // mirroring the same interaction on Profile/Games. Null = default tint.
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);

  const { result: productsResult, isLoading: productsLoading } = useProducts({ page: 1, limit: 10 });
  const { userId: wishlistUserId, boards: wishlistBoards, items: wishlistItems, addItem: addWishlistItem, moveItem: moveWishlistItem } = useWishlist();
  const { toasts, showToast } = useToast();

  // The hero widget needs a few different account-scoped facts at once —
  // fetch them together rather than making the reader wait on one before
  // starting the next, and fall back gracefully if any single call fails.
  useEffect(() => {
    if (isUserLoading) return;

    if (!user) {
      setHeroData({ currencyBalance: null, tier: null, entry: null, flip: null });
      setIsHeroLoading(false);
      return;
    }

    let cancelled = false;
    setIsHeroLoading(true);

    Promise.allSettled([getCurrencyBalance(), getCohortLeaderboard(), getCardFlipStatus()]).then(
      ([currencyResult, cohortResult, flipResult]) => {
        if (cancelled) return;
        setHeroData({
          currencyBalance: currencyResult.status === 'fulfilled' ? currencyResult.value.currencyBalance : null,
          tier: cohortResult.status === 'fulfilled' ? cohortResult.value.tier : null,
          entry:
            cohortResult.status === 'fulfilled'
              ? (cohortResult.value.entries.find((entry) => entry.isCurrentUser) ?? null)
              : null,
          flip: flipResult.status === 'fulfilled' ? flipResult.value : null,
        });
      },
    ).finally(() => {
      if (!cancelled) setIsHeroLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [user, isUserLoading]);

  const scrollToShop = () => {
    shopSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const products = productsResult?.data ?? [];

  return (
    <div className={styles.pageWrapper}>
      <ToastStack toasts={toasts} />
      <Navbar activeItem="Home" />

      {/* Rotating strip of real feature callouts — decorative, but every
          line describes a mechanic that actually exists elsewhere on the site. */}
      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[0, 1].map((copyIndex) => (
            <div className={styles.tickerGroup} key={copyIndex}>
              {TICKER_ITEMS.map((item, index) => (
                <span className={styles.tickerItem} key={`${copyIndex}-${index}`}>
                  {item}
                  <span className={styles.tickerDot} style={{ background: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main>
        <section className={styles.heroSection}>
          <div className={styles.heroCopy}>
            <span className="dpmn-eyebrow dpmn-eyebrow-blue">No cost, no limits</span>
            <h1 className={styles.heroTitle}>
              Shop everything
              <br />
              without paying
              <br />
              <span className={styles.heroTitleAccent}>anything.</span>
            </h1>
            <p className={styles.heroSubtext}>
              Fun ways to shop risk free.
            </p>
            <div className={styles.heroActions}>
              <button type="button" className="dpmn-button dpmn-button-primary dpmn-button-pill dpmn-button-large" onClick={scrollToShop}>
                Start shopping
              </button>
              {user && (
                <Link to="/games" className="dpmn-button dpmn-button-secondary dpmn-button-pill dpmn-button-large">
                  Play daily games
                </Link>
              )}
            </div>
          </div>

          {!isUserLoading && !isHeroLoading && !user ? (
            <HeroPromoCard />
          ) : (
            <HeroRunCard data={heroData} isLoading={isUserLoading || isHeroLoading} onFlip={() => navigate('/games')} />
          )}
        </section>

        <div className={styles.banner}>
          <div className={styles.bannerText}>
            <span className={styles.bannerDot} aria-hidden="true" />
            Shop product categories that interest you. See what kinds of things you can spend your Dopums on.
          </div>
          <Link to="/products" className={styles.bannerButton}>
            Browse the catalog
          </Link>
        </div>

        {/* Everything from "Pick your aisle" through the leaderboard sits inside
            the same drifting-cloud sky as Profile/Games — scoped to this
            wrapper so it scrolls away with the section instead of covering
            the hero/navbar above it. */}
        <BackgroundStickers isDark={false} mode="scoped" hoverColor={hoveredColor}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Pick your aisle</h2>
              <Link to="/products" className={styles.sectionLink}>
                All departments →
              </Link>
            </div>
            <div className={styles.categoryGrid}>
              {DEPARTMENT_TYPES.map((department, index) => {
                const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
                return (
                  <CategoryTile
                    key={department}
                    department={department}
                    color={color}
                    onMouseEnter={() => setHoveredColor(color)}
                    onMouseLeave={() => setHoveredColor(null)}
                  />
                );
              })}
            </div>
          </section>

          <section className={styles.section} ref={shopSectionRef} style={{ scrollMarginTop: 88 }}>
            <div className={styles.sectionHeader}>
              <h2>Fresh in the catalog</h2>
              <Link to="/products" className={styles.sectionLink}>
                See all products →
              </Link>
            </div>
            {productsLoading && products.length === 0 ? (
              <p className="dpmn-supporting-text">Loading products…</p>
            ) : products.length === 0 ? (
              <p className="dpmn-supporting-text">No products yet — check back soon.</p>
            ) : (
              <div className={styles.rail}>
                {products.map((product) => (
                  <div className={styles.railItem} key={product.id}>
                    <ProductCard
                      product={product}
                      wishlist={{
                        boards: wishlistBoards,
                        wishlistItem: wishlistItems.find((item) => item.productId === product.id),
                        isLoggedIn: !!wishlistUserId,
                        onRequireLogin: () => showToast('Log in to save items to your wishlist.'),
                        onAddToBoard: (boardId) => addWishlistItem(product.id, boardId),
                        onMoveToBoard: (itemId, boardId) => moveWishlistItem(itemId, boardId),
                        onAlreadyOnBoard: (name) => showToast(`Already on "${name}"`),
                        onSaved: (name) => showToast(`Saved to "${name}"`),
                        onError: (error) => showToast(errorMessage(error)),
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeaderStack}>
              <span className="dpmn-eyebrow dpmn-eyebrow-lime">Why it&apos;s free</span>
              <h2>Earn while you browse</h2>
            </div>
            <div className={styles.earnGrid}>
              <div
                className="dpmn-card dpmn-card-padded dpmn-card-blue dpmn-card-interactive"
                onMouseEnter={() => setHoveredColor(DPMNcoloring.blue)}
                onMouseLeave={() => setHoveredColor(null)}
              >
                <h3 className={styles.earnCardTitle}>
                  <ZapIcon color={DPMNcoloring.blue} size={18} /> Flip a card, keep the Dopums
                </h3>
                <p className={styles.earnCardText}>
                  One flip a day. Test your luck to see what rewards you earn.
                </p>
                <Link to="/games" className={styles.earnCardLink}>
                  Play today&apos;s flip →
                </Link>
              </div>

              <div
                className="dpmn-card dpmn-card-padded dpmn-card-gold dpmn-card-interactive"
                onMouseEnter={() => setHoveredColor(DPMNcoloring.gold)}
                onMouseLeave={() => setHoveredColor(null)}
              >
                <h3 className={styles.earnCardTitle}>
                  <UsersIcon color={DPMNcoloring.gold} size={18} /> Climb Bronze to Emerald
                </h3>
                <p className={styles.earnCardText}>
                  Every game you play earns XP. Top finishers each week are promoted a league.
                </p>
                <div className={styles.tierBadgeRow}>
                  {(Object.keys(TIER_BADGE_CLASS) as LeagueTier[]).map((tier) => (
                    <span key={tier} className={`dpmn-badge ${TIER_BADGE_CLASS[tier]}`}>
                      {tier}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="dpmn-card dpmn-card-padded dpmn-card-orange dpmn-card-interactive"
                onMouseEnter={() => setHoveredColor(DPMNcoloring.orange)}
                onMouseLeave={() => setHoveredColor(null)}
              >
                <h3 className={styles.earnCardTitle}>
                  <SparklesIcon color={DPMNcoloring.orange} size={18} /> Hunt hidden items
                </h3>
                <p className={styles.earnCardText}>
                  Given the clue, find the mystery item.
                </p>
                <Link to="/games" className={styles.earnCardLink}>
                  See today&apos;s clue →
                </Link>
              </div>
            </div>
          </section>

          <section className={`${styles.section} ${styles.bottomGrid} ${styles.skyZone}`}>
            <div className="dpmn-card dpmn-card-padded">
              <div className={styles.boardHeader}>
                <h3 className={styles.boardTitle}>This week&apos;s board</h3>
                <Link to="/friends" className={styles.sectionLink}>
                  View full rankings →
                </Link>
              </div>
              {user ? (
                <LeaderboardView scope="public" />
              ) : (
                <LoginRequired
                  title="Log in to see the board"
                  description="See where you rank in your league this week."
                  redirectTo="/"
                  embedded
                />
              )}
            </div>

            <div className={styles.sideStack}>
              <div
                className="dpmn-card dpmn-card-padded dpmn-card-orange dpmn-card-interactive"
                onMouseEnter={() => setHoveredColor(DPMNcoloring.orange)}
                onMouseLeave={() => setHoveredColor(null)}
              >
                <h3 className={styles.earnCardTitle}>
                  <JoystickIcon color={DPMNcoloring.orange} size={18} /> Find today&apos;s hidden item
                </h3>
                <p className={styles.earnCardText}>Head to the Games page for today&apos;s clue before it resets.</p>
                <Link to="/games" className={styles.earnCardLink}>
                  Start hunting →
                </Link>
              </div>

              <div
                className="dpmn-card dpmn-card-padded dpmn-card-violet dpmn-card-interactive"
                onMouseEnter={() => setHoveredColor(DPMNcoloring.violet)}
                onMouseLeave={() => setHoveredColor(null)}
              >
                <h3 className={styles.earnCardTitle}>
                  <UsersIcon color={DPMNcoloring.violet} size={18} /> Compare XP with friends
                </h3>
                <p className={styles.earnCardText}>Share your friend code and see how your lifetime XP stacks up.</p>
                <Link to="/friends" className={styles.earnCardLink}>
                  Browse friends →
                </Link>
              </div>
            </div>
          </section>
        </BackgroundStickers>
      </main>

      <footer className={styles.footer}>
        <div>
          <div className={styles.footerLogo}>DPMN</div>
          <p className={styles.footerTagline}>Shop everything without paying anything. Earn, play, repeat.</p>
        </div>
        <div className={styles.footerColumn}>
          <div className={styles.footerHeading}>Shop</div>
          <Link to="/products" className={styles.footerLink}>All products</Link>
          <Link to="/wishlist" className={styles.footerLink}>Wishlist</Link>
          <Link to="/cart" className={styles.footerLink}>Cart</Link>
        </div>
        <div className={styles.footerColumn}>
          <div className={styles.footerHeading}>Play</div>
          <Link to="/games" className={styles.footerLink}>Daily card flip</Link>
          <Link to="/games" className={styles.footerLink}>Scavenger hunt</Link>
          <Link to="/friends" className={styles.footerLink}>Leaderboard</Link>
          <Link to="/friends" className={styles.footerLink}>Friends</Link>
        </div>
        <div className={styles.footerColumn}>
          <div className={styles.footerHeading}>Contact</div>
          <span className={styles.footerText}>hello@dpmn.com</span>
          <span className={styles.footerText}>+1 (800) 555-0199</span>
          <span className={styles.footerText}>San Diego, CA</span>
        </div>
      </footer>
    </div>
  );
}

function HeroRunCard({ data, isLoading, onFlip }: { data: HeroData; isLoading: boolean; onFlip: () => void }) {
  const { currencyBalance, tier, entry, flip } = data;

  return (
    <div className={styles.heroWidget}>
      <div className={styles.heroWidgetHeader}>
        <h3 className={styles.heroWidgetTitle}>Your run today</h3>
        {tier && <span className="dpmn-supporting-text">{tier} League</span>}
      </div>

      {isLoading ? (
        <p className="dpmn-supporting-text">Loading your stats…</p>
      ) : (
        <>
          <div className={styles.heroStats}>
            <div className={styles.heroStat} style={{ background: 'var(--dpmn-gold-soft)' }}>
              <span className={styles.heroStatValue}>${(currencyBalance ?? 0).toLocaleString()}</span>
              <span className={styles.heroStatLabel}>Dopums</span>
            </div>
            <div className={styles.heroStat} style={{ background: 'var(--dpmn-blue-soft)' }}>
              <span className={styles.heroStatValue}>{entry ? entry.weeklyXP.toLocaleString() : '—'}</span>
              <span className={styles.heroStatLabel}>weekly XP</span>
            </div>
            <div className={styles.heroStat} style={{ background: 'var(--dpmn-lime-soft)' }}>
              <span className={styles.heroStatValue}>{entry ? `#${entry.rank}` : '—'}</span>
              <span className={styles.heroStatLabel}>your rank</span>
            </div>
          </div>

          <button type="button" className={styles.flipTeaser} onClick={onFlip}>
            <span className={styles.flipTeaserIcon} aria-hidden="true">?</span>
            <span className={styles.flipTeaserBody}>
              <strong>{flip?.completed ? "Today's flip is done" : 'Daily flip is ready'}</strong>
              <span>
                {flip?.completed
                  ? flip.won
                    ? `You landed the jackpot — ${flip.awardedDopum} Dopums added.`
                    : 'Come back tomorrow for another shot.'
                  : 'Dopums or XP are waiting on one of three cards.'}
              </span>
            </span>
            <span className={styles.flipTeaserCta}>Flip now →</span>
          </button>

          {tier && <LeagueProgression currentTier={tier} />}
        </>
      )}
    </div>
  );
}

function HeroPromoCard() {
  return (
    <div className={styles.heroWidget}>
      <span className="dpmn-eyebrow dpmn-eyebrow-pink">New here?</span>
      <h3 className={styles.heroWidgetTitle}>Start earning for free</h3>
      <ul className={styles.heroPromoList}>
        <li>Play a free game every day for Dopums.</li>
        <li>Climb the weekly leaderboard leagues.</li>
        <li>Spend the Dopums on whatever you like.</li>
      </ul>
      <div className={styles.heroPromoActions}>
        <Link to="/register" className="dpmn-button dpmn-button-primary dpmn-button-pill dpmn-button-large">
          Sign up free
        </Link>
        <Link to="/login" className="dpmn-button dpmn-button-secondary dpmn-button-pill dpmn-button-large">
          Log in
        </Link>
      </div>
    </div>
  );
}

function CategoryTile({
  department,
  color,
  onMouseEnter,
  onMouseLeave,
}: {
  department: DepartmentType;
  color: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  return (
    <Link
      to={`/products?department=${encodeURIComponent(department)}`}
      className={styles.categoryTile}
      style={{ borderColor: color, boxShadow: `4px 4px 0 ${color}` }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <h3 className={styles.categoryTileName}>{department}</h3>
      <span className={styles.categoryTileArrow}>Shop now →</span>
    </Link>
  );
}
