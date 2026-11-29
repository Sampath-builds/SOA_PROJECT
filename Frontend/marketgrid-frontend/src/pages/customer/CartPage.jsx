import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const CartPage = () => {
  const { items, totalAmount, totalCount, updateQuantity, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Shopping Cart</h1>
        </div>
        <div className="card empty-state">
          <h3>Your cart is currently empty</h3>
          <p>Explore our catalog to find great products from our vendors.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Shopping Cart ({totalCount} {totalCount === 1 ? 'item' : 'items'})</h1>
        <button onClick={clearCart} className="btn btn-secondary btn-sm">
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-3" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Cart items list (2 columns on desktop) */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th style={{ textAlign: 'center' }}>Quantity</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ product, quantity }) => {
                  const itemPrice = parseFloat(product.price || 0);
                  const itemSubtotal = itemPrice * quantity;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div
                            style={{
                              width: '50px',
                              height: '50px',
                              borderRadius: 'var(--radius)',
                              backgroundColor: '#f1f5f9',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'hidden',
                              flexShrink: 0,
                            }}
                          >
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.style.display = 'none';
                                }}
                              />
                            ) : (
                              '📦'
                            )}
                          </div>
                          <div>
                            <Link to={`/products/${product.id}`} style={{ fontWeight: 600 }}>
                              {product.name}
                            </Link>
                            {product.category && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {product.category}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>₹{itemPrice.toFixed(2)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => decreaseQuantity(product.id)}
                            title="Decrease quantity"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={product.stock || 99}
                            value={quantity}
                            onChange={(e) => updateQuantity(product.id, e.target.value)}
                            className="form-control"
                            style={{ width: '55px', textAlign: 'center', padding: '0.25rem' }}
                          />
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => increaseQuantity(product.id)}
                            disabled={product.stock != null && quantity >= product.stock}
                            title="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        ₹{itemSubtotal.toFixed(2)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--danger)', borderColor: '#fca5a5' }}
                          title="Remove item"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Link to="/products" className="btn btn-secondary btn-sm">
              &larr; Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary sidebar */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
            <span>Free</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: '1.15rem',
              borderTop: '1px solid var(--border)',
              paddingTop: '0.75rem',
              marginBottom: '1.25rem',
            }}
          >
            <span>Total</span>
            <span style={{ color: 'var(--primary)' }}>₹{totalAmount.toFixed(2)}</span>
          </div>

          {role === 'VENDOR' || role === 'ADMIN' ? (
            <div className="alert alert-error" style={{ fontSize: '0.85rem' }}>
              Orders can only be placed by Customer accounts. Please sign in as a Customer.
            </div>
          ) : (
            <button onClick={handleCheckoutClick} className="btn btn-primary btn-block">
              {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
