import { useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { useState } from "react";
import WelcomeScreen from "./pages/WelcomeScreen/WelcomeScreen";
import LandingPage from "./LandingPage";
import CartPage from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import LoggedIn from "./pages/LoggedIn";
import Login from "./pages/Login";
import { ProductViewPage } from "./pages/ProductViewPage";
import Register from "./pages/Register";
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
import { ProductListingPage } from "./pages/ProductListingPage";
import { WishlistPage } from "./pages/WishlistPage";
import { PublicWishlistPage } from "./pages/PublicWishlistPage";
import { GamesPage } from "./pages/GamesPage";
import { FriendsPage } from "./pages/FriendsPage";
import { GiftingPage } from "./pages/GiftingPage";
import { OrderClaimPage } from "./pages/OrderClaimPage";
import ProfilePage from "./pages/Profile/Profile";
import PurchaseHistoryPage from "./pages/PurchaseHistory/PurchaseHistoryPage";
import OrderSummaryPage from "./pages/PurchaseHistory/OrderSummaryPage";

// Identifies a section by its own heading's text, captured directly from
// whatever was clicked to leave the page (not inferred from scroll position
// later) — so restoring finds "the section that contained whatever I
// clicked" even if that exact item (e.g. one product card among several in
// a refreshed/reordered list) isn't there anymore.
type SectionMarker = { tag: string; text: string };

// Keyed by React Router's per-entry location.key — in-memory only, so it
// resets on a full page reload just like a freshly opened tab would.
const clickedSections = new Map<string, SectionMarker>();

function getSectionHeading(section: Element): SectionMarker | null {
  const heading = section.querySelector<HTMLElement>("h1, h2");
  if (!heading) return null;
  return { tag: heading.tagName, text: heading.textContent?.trim() ?? "" };
}

function findSectionByMarker(marker: SectionMarker): HTMLElement | null {
  const headings = Array.from(document.querySelectorAll<HTMLElement>(marker.tag.toLowerCase()));
  const heading = headings.find((h) => h.textContent?.trim() === marker.text);
  return heading?.closest("section") ?? heading ?? null;
}

function getNavbarHeight(): number {
  return document.querySelector("nav")?.getBoundingClientRect().height ?? 0;
}

// Extra breathing room below the sticky Navbar once a section lands there.
const SECTION_SCROLL_MARGIN = 12;

// Lands the section just below the sticky navbar — re-measured fresh each
// call (rather than reusing a stored number) so it's correct regardless of
// how layout has shifted since it was clicked. Falls back to the top of the
// page when nothing was clicked, or its section can no longer be found.
function resolveScrollTarget(clickedSection: SectionMarker | undefined): number {
  const section = clickedSection ? findSectionByMarker(clickedSection) : null;
  if (!section) return 0;
  return section.getBoundingClientRect().top + window.scrollY - getNavbarHeight() - SECTION_SCROLL_MARGIN;
}

function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKeyRef = useRef(location.key);
  currentKeyRef.current = location.key;

  // True only while we're actively driving a restore for the page that just
  // mounted (our own scrollTo calls, plus the layout settling underneath
  // them) — used to stop re-asserting the moment the user takes over.
  const isRestoringRef = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Captured on click, records which <section>
    // (identified by its heading) the click happened inside.
    function handleClick(event: MouseEvent) {
      const clickedElement = (event.target as HTMLElement | null)?.closest("a[href], button");
      const section = clickedElement?.closest("section");
      if (!section) return;
      const marker = getSectionHeading(section);
      if (!marker) return;
      clickedSections.set(currentKeyRef.current, marker);
    }

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  useLayoutEffect(() => {
    // Runs before the browser paints this page, unlike a plain useEffect —
    // applying the target here (rather than after paint) is what avoids a
    // visible flash at the top before jumping to the real position.
    //
    // Back/forward (POP) returns to the section that contained whatever the
    // user clicked to leave this page, if we recorded one. Clicking into a
    // new page (PUSH/REPLACE) always starts at the top instead of
    // inheriting wherever the previous page's scroll happened to be.
    const clickedSection = navigationType === "POP" ? clickedSections.get(location.key) : undefined;
    isRestoringRef.current = true;
    window.scrollTo(0, resolveScrollTarget(clickedSection));

    // Any of these mean the user is taking over — stop re-asserting
    // immediately so this never fights them.
    function stopRestoring() {
      isRestoringRef.current = false;
    }
    window.addEventListener("wheel", stopRestoring, { passive: true });
    window.addEventListener("touchmove", stopRestoring, { passive: true });
    window.addEventListener("keydown", stopRestoring);
    window.addEventListener("mousedown", stopRestoring);

    // The section itself is usually already in the DOM at this point (its
    // heading isn't behind any data fetch), but on the rare page where it
    // is, keep re-asserting as the DOM changes — a direct "did the thing
    // I'm looking for just appear" signal, rather than an indirect proxy
    // like overall page height.
    const mutationObserver = new MutationObserver(() => {
      if (!isRestoringRef.current) return;
      window.scrollTo(0, resolveScrollTarget(clickedSection));
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const stopTimer = window.setTimeout(stopRestoring, 2000);

    return () => {
      mutationObserver.disconnect();
      window.clearTimeout(stopTimer);
      window.removeEventListener("wheel", stopRestoring);
      window.removeEventListener("touchmove", stopRestoring);
      window.removeEventListener("keydown", stopRestoring);
      window.removeEventListener("mousedown", stopRestoring);
      isRestoringRef.current = false;
    };
  }, [location.key, navigationType]);

  return null;
}

const WELCOME_SESSION_KEY = "dpmnWelcomeCompleted";

function App() {
    const [showWelcomeScreen, setShowWelcomeScreen] = useState(() => {
      return sessionStorage.getItem(WELCOME_SESSION_KEY) !== "true";
    });

    function handleStartShopping() {
      sessionStorage.setItem(WELCOME_SESSION_KEY, "true");
      setShowWelcomeScreen(false);
    }

    if (showWelcomeScreen) {
      return <WelcomeScreen onStartShopping={handleStartShopping} />;
    }

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/logged-in" element={<LoggedIn />} />
        <Route path="/product/:productId" element={<ProductViewPage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/users/:userId/wishlist" element={<PublicWishlistPage />} />
        <Route path="/games" element={<GamesPage />} />
        <Route path="/games/daily-card-flip" element={<Navigate to="/games" replace />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/gifting" element={<GiftingPage />} />
        <Route path="/claims" element={<OrderClaimPage />} />
        <Route path="/profile/purchase-history" element={<PurchaseHistoryPage />} />
        <Route path="/profile/purchase-history/:orderId" element={<OrderSummaryPage />} />
      </Routes>
    </Router>
  );
}

export default App;
