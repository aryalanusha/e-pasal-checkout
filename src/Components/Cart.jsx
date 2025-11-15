//Cart.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './../App.css';
import './Cart.css';

const CartPage = () => {
  const [cart, setCart] = useState([]);
  const [savedCart, setSavedCart] = useState([]); // store original data from localStorage
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCart, setFilteredCart] = useState([]);
  const navigate = useNavigate();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCartData = localStorage.getItem('cart');
    if (savedCartData) {
      const parsed = JSON.parse(savedCartData);
      setCart(parsed);
      setSavedCart(parsed);
      setFilteredCart(parsed);
    }
  }, []);

  // Load and sync search term from localStorage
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

  // Filter cart items based on search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredCart(cart);
    } else {
      const filtered = cart.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCart(filtered);
    }
  }, [searchTerm, cart]);

  // Sync cart changes to localStorage 
  useEffect(() => {

    if (cart.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart]);

  const cartTotal = cart.reduce(
    (total, item) => total + (item.price * item.quantity || 0),
    0
  );

  const displayCart = searchTerm ? filteredCart : cart;

  const handleQuantityChange = (id, delta) => {
    const updatedCart = cart.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    );
    setCart(updatedCart);
  };

  const handleRemoveItem = (id) => {
    const updatedCart = cart.filter(item => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart)); 
  };

  // "Clear Cart" 

const handleClearCart = () => {
  setCart([]); // clear state
  localStorage.removeItem('cart'); 
};
 
  return (
    <div className="cart-page-container">
      <div className="cart-page">
        <h2>Your Shopping Cart</h2>

        {cart.length === 0 ? (
          <p className="empty-cart">
            🛒 Your cart is empty.
          </p>
        ) : displayCart.length === 0 && searchTerm ? (
          <p className="empty-cart">
            🔍 No items found matching "{searchTerm}". 
            <button 
              onClick={() => {
                localStorage.setItem("searchTerm", "");
                setSearchTerm("");
              }}
              style={{
                marginLeft: "10px",
                padding: "5px 15px",
                background: "#4caf50",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer"
              }}
            >
              Clear Search
            </button>
          </p>
        ) : (
          <>
            {searchTerm && (
              <div style={{
                marginBottom: "15px",
                padding: "10px",
                background: "#e8f5e9",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <span>Showing {displayCart.length} of {cart.length} items for "{searchTerm}"</span>
                <button 
                  onClick={() => {
                    localStorage.setItem("searchTerm", "");
                    setSearchTerm("");
                  }}
                  style={{
                    padding: "5px 15px",
                    background: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer"
                  }}
                >
                  Clear Search
                </button>
              </div>
            )}
            <div className="cart-grid">
              {displayCart.map(item => (
                <div key={item.id} className="cart-item-card">
                  <img src={item.image} alt={item.name} className="cart-item-image" />

                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>

                    <div className="cart-item-price">
                      Rs.{item.price} × {item.quantity} = <strong>Rs.{item.price * item.quantity}</strong>
                    </div>

                    <div className="cart-quantity-control">
                      <button
                        className="qty-btn"
                        onClick={() => handleQuantityChange(item.id, -1)}
                      >−</button>
                      <div className="qty-display">{item.quantity}</div>
                      <button
                        className="qty-btn"
                        onClick={() => handleQuantityChange(item.id, 1)}
                      >+</button>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveItem(item.id)}
                    >Remove</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-total">
              <h3>Total: Rs.{cartTotal}</h3>
            </div>

            <div className="cart-buttons">
              <button
                className="checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Checkout
              </button>

              <button
                className="clear-cart-btn"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;
