import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import LandingPage from "./LandingPage";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import LoggedIn from "./pages/LoggedIn";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProfilePage from "./pages/Profile/Profile";
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
<<<<<<< HEAD
// (Avalon's location tracker imports will be here too)
import PurchaseHistoryPage from "./pages/PurchaseHistory/PurchaseHistoryPage";
import OrderSummaryPage from "./pages/PurchaseHistory/OrderSummaryPage";
=======
>>>>>>> feature/profile-page

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/logged-in" element={<LoggedIn />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />

        <Route path="/profile/:userId/purchase-history" element={<PurchaseHistoryPage />} />
        <Route path="/profile/:userId/purchase-history/:orderId" element={<OrderSummaryPage />} />

      </Routes>
    </Router>
  );
}

export default App;
