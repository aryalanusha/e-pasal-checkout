import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import ProtectedRoute from "./Components/ProtectedRoute";
import LandingPage from "./Components/LandingPage";
import Home from "./Components/Home";
import SignIn from "./Components/SignIn";
import Register from "./Components/Register";
import Cart from "./Components/Cart";
import Checkout from "./Components/Checkout";
import Profile from "./Components/profile";
import  Settings from "./Components/setting";

  const LayoutWrapper = ({ children, searchTerm, setSearchTerm, cartItemsCount }) => {
  const location = useLocation();

  //  Hide Navbar
  const hideNavbar =
    location.pathname === "/" ||
    location.pathname === "/signin" ||
    location.pathname === "/register";

  //  Hide Footer 
  const hideFooter =
    location.pathname === "/signin" ||
    location.pathname === "/register";

  return (
    <>
      {!hideNavbar && (
        <Navbar 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm}
          cartItemsCount={cartItemsCount}
          isLandingPage={location.pathname === "/"}
        />
      )}
      {children}
      {!hideFooter && <Footer />}
    </>
  );
};

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cartItemsCount, setCartItemsCount] = useState(0);

  // Update cart count from localStorage
  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartItemsCount(count);
    };

    updateCartCount();
    // Listen for storage changes
    window.addEventListener("storage", updateCartCount);
    // Also check periodically for same-tab updates
    const interval = setInterval(updateCartCount, 1000);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      clearInterval(interval);
    };
  }, []);

  // Sync search term to localStorage for cross-component access
  useEffect(() => {
    if (searchTerm !== undefined) {
      localStorage.setItem("searchTerm", searchTerm);
    }
  }, [searchTerm]);

  return (
    <Router>
      <LayoutWrapper searchTerm={searchTerm} setSearchTerm={setSearchTerm} cartItemsCount={cartItemsCount}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/setting" element={<Settings />} />


          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <div style={{ textAlign: "center", padding: "50px" }}>
                404 - Page Not Found
              </div>
            }
          />
        </Routes>
      </LayoutWrapper>
    </Router>
  );
}

export default App;
