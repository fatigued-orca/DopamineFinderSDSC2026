import { useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import styles from "./Navbar.module.css";
import { CartIcon, CloseIcon, HeartIcon, HomeIcon, MenuIcon, UsersIcon } from "./icons";
import dpmnLogo from "../assets/dpmn_logo.svg";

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
  // Drives the avatar initial. Defaults to "A" since this branch has no user
  // model yet — pass the logged-in user's first name once one exists.
  userFirstName?: string;
}

export function Navbar({ activeItem = "Profile", userFirstName = "A" }: NavbarProps) {
  const avatarInitial = userFirstName.charAt(0).toUpperCase();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className={styles.nav}>
      {/* Rainbow stripe */}
      <div className={styles.rainbowStripe} />

      <div className={styles.navRow}>
        {/* Logo */}
        <div className={styles.logoWrap}>
          <img src={dpmnLogo} alt="DPMN" className={styles.logoImg} />
          <span className={styles.logo}>DPMN</span>
        </div>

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
            <NavItem key={item} label={item} active={item === activeItem} to={NAV_ITEM_PATHS[item]} />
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
          {/* Avatar */}
          <div className={styles.navAvatar}>{avatarInitial}</div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item}
              label={item}
              active={item === activeItem}
              to={NAV_ITEM_PATHS[item]}
              onClick={() => setIsMobileMenuOpen(false)}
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
  to,
  onClick,
}: {
  label: NavItemLabel;
  active: boolean;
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
    </>
  );

  if (to) {
    return (
      <Link className={className} to={to} onClick={onClick}>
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
    >
      {content}
    </div>
  );
}
