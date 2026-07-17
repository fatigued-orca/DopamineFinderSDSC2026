import { useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Navbar.module.css";
import { CartIcon, CloseIcon, HomeIcon, MenuIcon, UsersIcon } from "./icons";
import dpmnLogo from "../assets/dpmn_logo.svg";

const NAV_ITEMS = ["Home", "Cart", "Profile"] as const;
export type NavItemLabel = (typeof NAV_ITEMS)[number];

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
  const navigate = useNavigate();

  const handleNavItemClick = (item: NavItemLabel) => {
    if (item === "Home") navigate("/");
    if (item === "Cart") navigate("/cart");

    setIsMobileMenuOpen(false);
  };

  return (
    <nav className={styles.nav}>
      {/* Rainbow stripe */}
      <div className={styles.rainbowStripe} />

      <div className={styles.navRow}>
        {/* Logo */}
        <button
          type="button"
          className={styles.logoWrap}
          onClick={() => handleNavItemClick("Home")}
          aria-label="Go to home page"
        >
          <img src={dpmnLogo} alt="DPMN" className={styles.logoImg} />
          <span className={styles.logo}>DPMN</span>
        </button>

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
              onClick={item !== "Profile" ? () => handleNavItemClick(item) : undefined}
            />
          ))}
        </div>
      )}
    </nav>
  );
}

function NavItem({ label, active, onClick }: { label: NavItemLabel; active: boolean; onClick?: () => void }) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {label === "Home" && <HomeIcon color="currentColor" size={14} />}
      {label === "Cart" && <CartIcon color="currentColor" size={14} />}
      {label === "Profile" && <UsersIcon color="currentColor" size={14} />}
      {label}
    </div>
  );
}
