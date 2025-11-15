import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import Categories from "./Landing/Categories";
import ProductGrid from "./Landing/ProductGrid";

// import ProductCard from "./Landing/ProductCard"; 
import { products, categories } from "./Landing/data";

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderInfo, setOrderInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Load search term from localStorage
  useEffect(() => {
    const savedSearchTerm = localStorage.getItem("searchTerm") || "";
    setSearchTerm(savedSearchTerm);
    
    // Listen for search term changes
    const handleStorageChange = () => {
      const newSearchTerm = localStorage.getItem("searchTerm") || "";
      setSearchTerm(newSearchTerm);
    };
    
    window.addEventListener("storage", handleStorageChange);
    // Also check periodically for same-tab updates
    const interval = setInterval(() => {
      const newSearchTerm = localStorage.getItem("searchTerm") || "";
      if (newSearchTerm !== searchTerm) {
        setSearchTerm(newSearchTerm);
      }
    }, 500);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Check for order success from checkout
  useEffect(() => {
    if (location.state?.orderSuccess) {
      setShowSuccess(true);
      setOrderInfo({
        orderId: location.state.orderId,
        total: location.state.total
      });
      // Clear the state to prevent showing on refresh
      window.history.replaceState({}, document.title);
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Filter products by category and search term
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch = !searchTerm || 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });


  const handleAddToCart = (product, quantity = 1) => {
    console.log("Home: handleAddToCart called for", product.name, "with quantity", quantity);

    // Load cart from localStorage
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    console.log("Home: Cart before update:", cart);

    // Check if product already exists
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity; 
      console.log("Home: Updated quantity for existing item:", product.name);
    } else {
      cart.push({ ...product, quantity: quantity }); 
      console.log("Home: Added new item to cart:", product.name);
    }

    // Save updated cart
    localStorage.setItem("cart", JSON.stringify(cart));
    console.log("Home: Cart saved to localStorage:", JSON.parse(localStorage.getItem("cart")));


    
  };

  const handleQuickView = (product) => {
  };


  return (
    <div className="min-h-screen bg-pink-50">
      {/* Success Notification */}
      {showSuccess && orderInfo && (
        <div 
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#4caf50',
            color: 'white',
            padding: '20px 30px',
            borderRadius: '10px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            zIndex: 1000,
            maxWidth: '400px',
            animation: 'slideIn 0.3s ease-out'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px' }}>✅</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Order Confirmed!</h3>
          </div>
          <p style={{ margin: '5px 0', fontSize: '14px' }}>
            Your order #{orderInfo.orderId} has been placed successfully.
          </p>
          <p style={{ margin: '5px 0', fontSize: '14px', fontWeight: '600' }}>
            Total: Rs.{orderInfo.total}
          </p>
          <button
            onClick={() => setShowSuccess(false)}
            style={{
              marginTop: '10px',
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid white',
              color: 'white',
              padding: '5px 15px',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Close
          </button>
        </div>
      )}
      
      <Categories
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
      <ProductGrid 
        products={filteredProducts} 
        addToCart={handleAddToCart} 
        onQuickView={handleQuickView}
      />
      
    </div>
  );
};

export default Home;