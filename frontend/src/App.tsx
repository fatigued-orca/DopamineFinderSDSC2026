import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage'; // 1. Import your new page component
import CartPage from './pages/CartPage';
// (Avalon's location tracker imports will be here too)

function App() {
  return (
    <Router>
      <Routes>
        {/* 2. Map your component to the root path */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/cart" element={<CartPage />} />
        
        {/* Avalon's package tracker path mapping will be right below it */}
      </Routes>
    </Router>
  );
}

export default App;
