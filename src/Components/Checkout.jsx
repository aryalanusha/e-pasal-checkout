import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const navigate = useNavigate();

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      setCart(parsed);
    } else {
      // If cart is empty, redirect to cart page
      navigate('/cart');
    }
  }, [navigate]);

  // Calculate totals
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity || 0), 0);
  const deliveryFee = subtotal > 1000 ? 0 : 50; // Free delivery above Rs. 1000
  const total = subtotal + deliveryFee;

  const handlePaymentChange = (method) => {
    setSelectedPayment(method);
  };

  // Get user's location using Geolocation API
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    setIsGettingLocation(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });

        // Reverse geocode to get address
        try {
          const address = await reverseGeocode(latitude, longitude);
          setDeliveryAddress(address);
          setIsGettingLocation(false);
        } catch (error) {
          console.error('Reverse geocoding error:', error);
          // If reverse geocoding fails, use coordinates
          setDeliveryAddress(`${latitude}, ${longitude}`);
          setLocationError('Could not get full address. Please edit the coordinates manually.');
          setIsGettingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationError('Unable to get your location. Please enter address manually.');
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // Reverse geocode coordinates to address using OpenStreetMap Nominatim (free, no API key)
  const reverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'Pasal-Ecommerce-App' // Required by Nominatim
          }
        }
      );

      if (!response.ok) {
        throw new Error('Reverse geocoding failed');
      }

      const data = await response.json();
      
      if (data.address) {
        const addr = data.address;
        // Format address nicely
        const addressParts = [];
        if (addr.house_number) addressParts.push(addr.house_number);
        if (addr.road) addressParts.push(addr.road);
        if (addr.suburb || addr.neighbourhood) addressParts.push(addr.suburb || addr.neighbourhood);
        if (addr.city || addr.town || addr.village) addressParts.push(addr.city || addr.town || addr.village);
        if (addr.state) addressParts.push(addr.state);
        if (addr.postcode) addressParts.push(addr.postcode);
        if (addr.country) addressParts.push(addr.country);

        return addressParts.join(', ') || data.display_name || `${lat}, ${lon}`;
      }

      return data.display_name || `${lat}, ${lon}`;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      // Fallback to coordinates
      return `${lat}, ${lon}`;
    }
  };

  const handleConfirmPayment = async () => {
    // Validation
    if (!selectedPayment) {
      alert('Please select a payment method');
      return;
    }

    if (!deliveryAddress.trim()) {
      alert('Please enter your delivery address');
      return;
    }

    if (!phoneNumber.trim()) {
      alert('Please enter your phone number');
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      // Save order to localStorage (for order history)
      const order = {
        id: Date.now(),
        items: cart,
        total: total,
        paymentMethod: selectedPayment,
        deliveryAddress: deliveryAddress,
        phoneNumber: phoneNumber,
        date: new Date().toISOString(),
        status: 'confirmed'
      };

      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      orders.push(order);
      localStorage.setItem('orders', JSON.stringify(orders));

      // Clear cart
      localStorage.removeItem('cart');
      setCart([]);

      setIsProcessing(false);

      // Redirect to success page or home
      navigate('/home', { 
        state: { 
          orderSuccess: true, 
          orderId: order.id,
          total: total 
        } 
      });
    }, 2000);
  };

  if (cart.length === 0 && !isProcessing) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="checkout-container">
      <div className="checkout-page">
        <h2>Checkout</h2>

        <div className="checkout-content">
          {/* Order Summary Section */}
          <div className="checkout-section">
            <h3>Order Summary</h3>
            <div className="order-items">
              {cart.map((item) => (
                <div key={item.id} className="order-item">
                  <img src={item.image} alt={item.name} className="order-item-image" />
                  <div className="order-item-details">
                    <div className="order-item-name">{item.name}</div>
                    <div className="order-item-price">
                      Rs.{item.price} × {item.quantity} = Rs.{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-summary-totals">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>Rs.{subtotal}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>{deliveryFee === 0 ? 'Free' : `Rs.${deliveryFee}`}</span>
              </div>
              <div className="summary-row total-row">
                <span>Total:</span>
                <span>Rs.{total}</span>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="checkout-section">
            <h3>Delivery Information</h3>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label htmlFor="address">Delivery Address *</label>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={isGettingLocation}
                  className="location-btn"
                  style={{
                    padding: '8px 16px',
                    background: isGettingLocation ? '#ccc' : '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: isGettingLocation ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  {isGettingLocation ? '📍 Getting Location...' : '📍 Use My Location'}
                </button>
              </div>
              {locationError && (
                <div style={{
                  padding: '8px',
                  background: '#ffebee',
                  color: '#c62828',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  fontSize: '13px'
                }}>
                  {locationError}
                </div>
              )}
              {userLocation && (
                <div style={{
                  padding: '8px',
                  background: '#e8f5e9',
                  color: '#2e7d32',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  fontSize: '13px'
                }}>
                  ✓ Location detected: {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}
                </div>
              )}
              <textarea
                id="address"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter your complete delivery address or click 'Use My Location'"
                rows="3"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter your phone number"
                required
              />
            </div>
          </div>

          {/* Payment Options */}
          <div className="checkout-section">
            <h3>Payment Method *</h3>
            <div className="payment-options">
              <label className={`payment-option ${selectedPayment === 'cash' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={selectedPayment === 'cash'}
                  onChange={() => handlePaymentChange('cash')}
                />
                <div className="payment-option-content">
                  <span className="payment-icon">💵</span>
                  <span className="payment-label">Cash on Delivery</span>
                </div>
              </label>

              <label className={`payment-option ${selectedPayment === 'khalti' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="khalti"
                  checked={selectedPayment === 'khalti'}
                  onChange={() => handlePaymentChange('khalti')}
                />
                <div className="payment-option-content">
                  <span className="payment-icon">💳</span>
                  <span className="payment-label">Khalti</span>
                </div>
              </label>

              <label className={`payment-option ${selectedPayment === 'esewa' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="esewa"
                  checked={selectedPayment === 'esewa'}
                  onChange={() => handlePaymentChange('esewa')}
                />
                <div className="payment-option-content">
                  <span className="payment-icon">📱</span>
                  <span className="payment-label">eSewa</span>
                </div>
              </label>

              <label className={`payment-option ${selectedPayment === 'card' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={selectedPayment === 'card'}
                  onChange={() => handlePaymentChange('card')}
                />
                <div className="payment-option-content">
                  <span className="payment-icon">💳</span>
                  <span className="payment-label">Credit/Debit Card</span>
                </div>
              </label>
            </div>
          </div>

          {/* Confirm Payment Button */}
          <div className="checkout-actions">
            <button
              className="confirm-payment-btn"
              onClick={handleConfirmPayment}
              disabled={isProcessing || cart.length === 0}
            >
              {isProcessing ? 'Processing Payment...' : `Confirm Payment - Rs.${total}`}
            </button>
            <button
              className="back-to-cart-btn"
              onClick={() => navigate('/cart')}
              disabled={isProcessing}
            >
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

