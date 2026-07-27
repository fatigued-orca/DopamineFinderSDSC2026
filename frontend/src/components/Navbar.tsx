import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart } from "../api/cart";
import styles from "./Navbar.module.css";
import { CartIcon, CloseIcon, HeartIcon, HomeIcon, MenuIcon, UsersIcon } from "./icons";
import { useCurrentUser } from "../hooks/useCurrentUser";
import dpmnLogo from "../assets/dpmn_logo.svg";
import { subscribeToCartCount } from "../lib/cartEvents";

const NAV_ITEMS = ["Home", "Cart", "Profile", "Wishlist"] as const;
export type NavItemLabel = (typeof NAV_ITEMS)[number];

// Only routes that actually exist get a real link — Cart/Profile stay
// highlight-only until those pages are built.
const NAV_ITEM_PATHS: Partial<Record<NavItemLabel, string>> = {
  Home: "/",
  Wishlist: "/wishlist",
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

  return (
    <nav className={styles.nav}>
      {/* Rainbow stripe */}
      <div className={styles.rainbowStripe} />

      <div className={styles.navRow}>
        {/* Logo */}
        <Link to="/" className={styles.logoWrap} aria-label="Go to home page">
          <img src={dpmnLogo} alt="DPMN" className={styles.logoImg} />
          <span className={styles.logo}>DPMN</span>
        </Link>

        <div className={styles.searchWrap}>
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Search Products"
            aria-label="Search Products"
          />
        </div>

        {/* Nav links — collapse into the hamburger menu below 640px */}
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
            <CloseIcon color="currentColor" size={18} />
          ) : (
            <MenuIcon color="currentColor" size={18} />
          )}
        </button>

        <div className={styles.navRight}>
          <div className={styles.accountMenuWrap} ref={accountMenuRef}>
            <button
              type="button"
              className={styles.navAvatar}
              onClick={() => setIsAccountMenuOpen((open) => !open)}
              aria-label="Account menu"
              aria-expanded={isAccountMenuOpen}
            >
              {avatarInitial ?? <UsersIcon color="currentColor" size={14} />}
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
