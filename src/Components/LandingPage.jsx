import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Categories from "./Landing/Categories";
import ProductGrid from "./Landing/ProductGrid";
import Navbar from "./Navbar";
import { products, categories } from "./Landing/data";

const LandingPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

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
  }, [searchTerm]);

  // Filter products by category and search term
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch = !searchTerm || 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchTerm]);

  const handleAddToCart = () => {
    navigate("/signin");
  };

  return (
    <div className="min-h-screen bg-pink-50">
      {/* Pass isLandingPage prop here */}
      <Navbar 
        isLandingPage={true} 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        cartItemsCount={0}
      />

      <Categories
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
      {filteredProducts.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'white',
          margin: '20px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔍</div>
          <h3 style={{ fontSize: '24px', color: '#333', marginBottom: '10px' }}>
            No products found
          </h3>
          <p style={{ color: '#777', marginBottom: '20px' }}>
            {searchTerm 
              ? `No products match "${searchTerm}"${selectedCategory !== 'all' ? ` in ${categories.find(c => c.id === selectedCategory)?.name || selectedCategory}` : ''}`
              : `No products in ${categories.find(c => c.id === selectedCategory)?.name || selectedCategory} category`
            }
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              localStorage.setItem('searchTerm', '');
              setSearchTerm('');
            }}
            style={{
              padding: '12px 30px',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => e.target.style.background = '#45a049'}
            onMouseOut={(e) => e.target.style.background = '#4caf50'}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {(searchTerm || selectedCategory !== 'all') && (
            <div style={{
              padding: '15px 20px',
              background: '#e8f5e9',
              margin: '20px',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <span style={{ color: '#2e7d32', fontWeight: '600' }}>
                Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                {searchTerm && ` for "${searchTerm}"`}
                {selectedCategory !== 'all' && ` in ${categories.find(c => c.id === selectedCategory)?.name || selectedCategory}`}
              </span>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  localStorage.setItem('searchTerm', '');
                  setSearchTerm('');
                }}
                style={{
                  padding: '8px 20px',
                  background: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Clear All
              </button>
            </div>
          )}
          <ProductGrid products={filteredProducts} addToCart={handleAddToCart} />
        </>
      )}
    </div>
  );
};

export default LandingPage;
