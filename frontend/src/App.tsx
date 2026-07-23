import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import LandingPage from "./LandingPage";
import CartPage from "./pages/CartPage";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import LoggedIn from "./pages/LoggedIn";
import Login from "./pages/Login";
import { ProductViewPage } from "./pages/ProductViewPage";
import Register from "./pages/Register";
import { TrackShipmentPage } from "./pages/TrackShipmentPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/logged-in" element={<LoggedIn />} />
        <Route path="/products/:productId" element={<ProductViewPage />} />
        <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />
      </Routes>
    </Router>
  );
}

export default App;
