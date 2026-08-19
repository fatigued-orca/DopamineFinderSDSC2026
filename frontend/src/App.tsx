import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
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
import { OrderClaimPage } from "./pages/OrderClaimPage";
import ProfilePage from "./pages/Profile/Profile";
import PurchaseHistoryPage from "./pages/PurchaseHistory/PurchaseHistoryPage";
import OrderSummaryPage from "./pages/PurchaseHistory/OrderSummaryPage";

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
        <Route path="/claims" element={<OrderClaimPage />} />
        <Route path="/profile/purchase-history" element={<PurchaseHistoryPage />} />
        <Route path="/profile/purchase-history/:orderId" element={<OrderSummaryPage />} />
      </Routes>
    </Router>
  );
}

export default App;
