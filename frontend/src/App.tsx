import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import LandingPage from "./LandingPage";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import LoggedIn from "./pages/LoggedIn";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { ProductViewPage } from './pages/ProductViewPage';
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
import { ProductListingPage } from "./pages/ProductListingPage";
// (Avalon's location tracker imports will be here too)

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
        <Route path="/products/:productId" element={<ProductViewPage />} />
        <Route path="/products" element={<ProductListingPage />} />

        {/* Avalon's package tracker path mapping will be right below it */}
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />
      </Routes>
    </Router>
  );
}

export default App;
