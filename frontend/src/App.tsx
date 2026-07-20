import React from "react";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage'; // 1. Import your new page component
import { ProductViewPage } from './pages/ProductViewPage';
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
import { WishlistPage } from "./pages/WishlistPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/products/:productId" element={<ProductViewPage />} />
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
      </Routes>
    </Router>
  );
}

export default App;
