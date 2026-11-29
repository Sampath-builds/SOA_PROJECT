import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import orderService from '../../services/orderService';

const CheckoutPage = () => {
  const { items, totalAmount, clearCart } = useCart();
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  if (items.length === 0 && !placedOrder) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="card empty-state">
          <h3>Your cart is empty</h3>
          <p>You cannot proceed to checkout with an empty cart.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!shippingAddress.trim()) {
      setError('Please provide a complete delivery/shipping address.');
      return;
    }

    // Build the request body matching OrderRequest DTO
    const orderRequest = {
      shippingAddress: shippingAddress.trim(),
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    try {
      setSubmitting(true);
      // POST /api/orders
      const createdOrder = await orderService.placeOrder(orderRequest);
      setPlacedOrder(createdOrder);
      clearCart();
    } catch (err) {
      console.error('Failed to place order', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Order placement failed. Please verify product availability and try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmed State
  if (placedOrder) {
    return (
      <div className="container" style={{ maxWidth: '640px', margin: '2rem auto' }}>
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', color: 'var(--success)', marginBottom: '0.5rem' }}>✓</div>
          <h2>Order Placed Successfully!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Thank you for your purchase. Your order reference ID is <strong>#{placedOrder.id}</strong>.
          </p>

          <div
            style={{
              textAlign: 'left',
              backgroundColor: '#f8fafc',
              padding: '1rem',
              borderRadius: 'var(--radius)',
              marginBottom: '1.5rem',
              fontSize: '0.9rem',
            }}
          >
            <p>
              <strong>Status:</strong>{' '}
              <span className="badge badge-placed">{placedOrder.status}</span>
            </p>
            <p>
              <strong>Shipping Address:</strong> {placedOrder.shippingAddress}
            </p>
            <p>
              <strong>Total Amount:</strong> ₹{parseFloat(placedOrder.totalAmount || 0).toFixed(2)}
            </p>
            <p>
              <strong>Items Ordered:</strong> {placedOrder.items?.length || 0}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/orders" className="btn btn-primary">
              View My Orders
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <h1>Checkout</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-cols-2" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Shipping Form */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Shipping Information</h3>
          <form onSubmit={handlePlaceOrder}>
            <div className="form-group">
              <label className="form-label" htmlFor="shippingAddress">
                Delivery Address *
              </label>
              <textarea
                id="shippingAddress"
                className="form-control"
                rows="4"
                placeholder="Enter street name, house/apartment number, city, postal code"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
              style={{ marginTop: '1rem' }}
            >
              {submitting ? 'Placing Order...' : `Confirm & Pay ₹${totalAmount.toFixed(2)}`}
            </button>
          </form>
        </div>

        {/* Order Review */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Order Review</h3>
          <ul style={{ listStyle: 'none', marginBottom: '1rem', maxHeight: '240px', overflowY: 'auto' }}>
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.5rem 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: '0.9rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>{product.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    Qty: {quantity} &times; ₹{parseFloat(product.price).toFixed(2)}
                  </div>
                </div>
                <div style={{ fontWeight: 600 }}>
                  ₹{(parseFloat(product.price) * quantity).toFixed(2)}
                </div>
              </li>
            ))}
          </ul>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: '1.1rem',
              paddingTop: '0.5rem',
            }}
          >
            <span>Total Payable:</span>
            <span style={{ color: 'var(--primary)' }}>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
