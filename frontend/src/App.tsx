import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./LandingPage"; // 1. Import your new page component
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
// (Avalon's location tracker imports will be here too)
import PurchaseHistoryPage from "./pages/PurchaseHistory/PurchaseHistoryPage";
import OrderSummaryPage from "./pages/PurchaseHistory/OrderSummaryPage";

function App() {
  return (
    <Router>
      <Routes>
        {/* 2. Map your component to the root path */}
        <Route path="/" element={<LandingPage />} />

        {/* Avalon's package tracker path mapping will be right below it */}
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />

        <Route path="/profile/:userId/purchase-history" element={<PurchaseHistoryPage />} />
        <Route path="/profile/:userId/purchase-history/:orderId" element={<OrderSummaryPage />} />

      </Routes>
    </Router>
  );
}

export default App;
