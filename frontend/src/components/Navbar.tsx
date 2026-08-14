import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getCart } from "../api/cart";
import { getCurrencyBalance } from "../api/currency";
import { getLevelProgress, type LevelProgress } from "../api/leveling";
import styles from "./Navbar.module.css";
import { CartIcon, CloseIcon, HeartIcon, HomeIcon, JoystickIcon, MenuIcon, UsersIcon } from "./icons";
import { useCurrentUser } from "../hooks/useCurrentUser";
import dpmnLogo from "../assets/dpmn_logo.svg";
import { subscribeToCartCount } from "../lib/cartEvents";

const PRODUCT_LISTING_PATH = "/products";

const NAV_ITEMS = ["Home", "Cart", "Profile", "Wishlist", "Friends", "Games"] as const;
export type NavItemLabel = (typeof NAV_ITEMS)[number];

// Only routes that actually exist get a real link — Cart/Profile stay
// highlight-only until those pages are built.
const NAV_ITEM_PATHS: Partial<Record<NavItemLabel, string>> = {
  Home: "/",
  Wishlist: "/wishlist",
  Games: "/games",
  Profile: "/profile",
  Friends: "/friends",
};

interface NavbarProps {
  // Which link to highlight — each feature passes the tab that represents it.
  activeItem?: NavItemLabel;
}

export function Navbar({ activeItem = "Profile" }: NavbarProps) {
  const { user, logout } = useCurrentUser();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const [currencyBalance, setCurrencyBalance] = useState<number | null>(null);
  const [isCurrencyLoading, setIsCurrencyLoading] = useState(true);
  const [levelProgress, setLevelProgress] = useState<LevelProgress | null>(null);
  const [isLevelLoading, setIsLevelLoading] = useState(true);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isOnProductListing = location.pathname === PRODUCT_LISTING_PATH;

  // This is the app's only search input, so its draft mirrors the URL's
  // `search` param while on the PLP (e.g. back/forward navigation), and
  // resets to blank on any other page rather than showing a stale query.
  const [searchDraft, setSearchDraft] = useState(() => (isOnProductListing ? searchParams.get("search") ?? "" : ""));

  useEffect(() => {
    setSearchDraft(isOnProductListing ? searchParams.get("search") ?? "" : "");
  }, [isOnProductListing, searchParams]);

  useEffect(() => {
    let cancelled = false;

    void getCart()
      .then((cart) => {
        if (!cancelled) setCartCount(cart.itemCount);
      })
      .catch(() => {
        if (!cancelled) setCartCount(0);
      });

    const unsubscribe = subscribeToCartCount(setCartCount);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Currency balance is per-account, so only fetch it once a user is known,
  // and clear it back out on logout rather than showing a stale amount.
  useEffect(() => {
    if (!user) {
      setCurrencyBalance(null);
      setIsCurrencyLoading(false);
      return;
    }

    let cancelled = false;
    setIsCurrencyLoading(true);

    void getCurrencyBalance()
      .then(({ currencyBalance }) => {
        if (!cancelled) setCurrencyBalance(currencyBalance);
      })
      .catch(() => {
        if (!cancelled) setCurrencyBalance(0);
      })
      .finally(() => {
        if (!cancelled) setIsCurrencyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Level progress is per-account too, same fetch/clear pattern as currency.
  useEffect(() => {
    if (!user) {
      setLevelProgress(null);
      setIsLevelLoading(false);
      return;
    }

    let cancelled = false;
    setIsLevelLoading(true);

    void getLevelProgress()
      .then((progress) => {
        if (!cancelled) setLevelProgress(progress);
      })
      .catch(() => {
        if (!cancelled) setLevelProgress(null);
      })
      .finally(() => {
        if (!cancelled) setIsLevelLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleNavItemClick = (item: NavItemLabel) => {
    if (item === "Cart") navigate("/cart");

    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!isAccountMenuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isAccountMenuOpen]);

  const avatarInitial = user ? (user.name || user.email).charAt(0).toUpperCase() : null;

  async function handleLogout() {
    await logout();
    setIsAccountMenuOpen(false);
    navigate("/");
  }

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = searchDraft.trim();

    if (isOnProductListing) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) next.set("search", trimmed);
        else next.delete("search");
        next.delete("page");
        return next;
      });
    } else {
      navigate(trimmed ? `${PRODUCT_LISTING_PATH}?search=${encodeURIComponent(trimmed)}` : PRODUCT_LISTING_PATH);
    }
  }

  return (
    <nav className={styles.nav}>
      {/* Rainbow stripe */}
      <div className={styles.rainbowStripe} />

      <div className={styles.navRow}>
        {/* Logo */}
        <Link to="/" className={styles.logoWrap}>
          <img src={dpmnLogo} alt="DPMN" className={styles.logoImg} />
          <span className={styles.logo}>DPMN</span>
        </Link>

        <form className={styles.searchWrap} onSubmit={handleSearchSubmit} role="search">
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Search Products"
            aria-label="Search Products"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </form>

        {/* Nav links — collapse into the hamburger menu below 900px */}
        <div className={styles.navLinks}>
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item}
              label={item}
              active={item === activeItem}
              cartCount={cartCount}
              to={NAV_ITEM_PATHS[item]}
              onClick={item !== "Profile" ? () => handleNavItemClick(item) : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? (
            <CloseIcon color="currentColor" size={20} />
          ) : (
            <MenuIcon color="currentColor" size={20} />
          )}
        </button>

        <div className={styles.navRight}>
          {user && (
            <div className={styles.levelBadge} tabIndex={0} aria-label="Level">
              <span className={styles.levelSymbol}>Lv</span>
              {isLevelLoading ? (
                <span className={styles.currencySkeleton} aria-hidden="true" />
              ) : (
                <span className={styles.levelValue}>{levelProgress?.level ?? 1}</span>
              )}
              {!isLevelLoading && levelProgress && (
                <div className={styles.levelTooltip} role="tooltip">
                  {levelProgress.currentLevelXp.toLocaleString()} / {levelProgress.xpToNextLevel.toLocaleString()} XP
                  <br />
                  to level {levelProgress.level + 1}
                </div>
              )}
            </div>
          )}

          {user && (
            <div className={styles.currencyBadge} aria-label="Currency balance">
              <span className={styles.currencySymbol}>$</span>
              {isCurrencyLoading ? (
                <span className={styles.currencySkeleton} aria-hidden="true" />
              ) : (
                <span className={styles.currencyAmount}>{(currencyBalance ?? 0).toLocaleString()}</span>
              )}
            </div>
          )}

          <div className={styles.accountMenuWrap} ref={accountMenuRef}>
            <button
              type="button"
              className={styles.navAvatar}
              onClick={() => setIsAccountMenuOpen((open) => !open)}
              aria-label="Account menu"
              aria-expanded={isAccountMenuOpen}
            >
              {avatarInitial ?? <UsersIcon color="currentColor" size={16} />}
            </button>

            {isAccountMenuOpen && (
              <div className={styles.accountMenu}>
                {user ? (
                  <>
                    <div className={styles.accountMenuLabel}>{user.name || user.email}</div>
                    <button type="button" className={styles.accountMenuItem} onClick={handleLogout}>
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      className={styles.accountMenuItem}
                      to="/login"
                      onClick={() => setIsAccountMenuOpen(false)}
                    >
                      Log In
                    </Link>
                    <Link
                      className={styles.accountMenuItem}
                      to="/register"
                      onClick={() => setIsAccountMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item}
              label={item}
              active={item === activeItem}
              cartCount={cartCount}
              to={NAV_ITEM_PATHS[item]}
              onClick={item !== "Profile" ? () => handleNavItemClick(item) : undefined}
            />
          ))}
        </div>
      )}
    </nav>
  );
}

function NavItem({
  label,
  active,
  cartCount,
  to,
  onClick,
}: {
  label: NavItemLabel;
  active: boolean;
  cartCount: number;
  to?: string;
  onClick?: () => void;
}) {
  const className = `${styles.navItem} ${active ? styles.navItemActive : ""}`;
  const content = (
    <>
      {label === "Home" && <HomeIcon color="currentColor" size={14} />}
      {label === "Cart" && <CartIcon color="currentColor" size={14} />}
      {label === "Profile" && <UsersIcon color="currentColor" size={14} />}
      {label === "Wishlist" && <HeartIcon color="currentColor" size={14} />}
      {label === "Friends" && <UsersIcon color="currentColor" size={14} />}
      {label === "Games" && <JoystickIcon color="currentColor" size={14} />}
      {label}
      {label === "Cart" && cartCount > 0 && (
        <span className={styles.cartCount} aria-label={`${cartCount} items in cart`}>
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link className={className} to={to} onClick={onClick} data-cart-animation-target={label === "Cart" ? "true" : undefined}>
        {content}
      </Link>
    );
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={className}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      data-cart-animation-target={label === "Cart" ? "true" : undefined}
    >
      {content}
    </div>
  );
}
