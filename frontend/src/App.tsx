import React from "react";
import { Route, Routes } from "react-router";
import LandingPage from "./LandingPage"; // 1. Import your new page component
import { TrackShipmentPage } from "./pages/TrackShipmentPage";
import ProfilePage from "./pages/Profile/UserProfile";
import './app.css'

function App() {
  return (
    <Routes>
      {/* 2. Map your component to the root path */}
      <Route path="/" element={<LandingPage />} />

      {/* Avalon's package tracker path mapping will be right below it */}
      <Route path="/track/:trackingNumber" element={<TrackShipmentPage />} />

      <Route path="/profile/:userId" element={<ProfilePage />} />
    </Routes>
  );
}

export default App;
