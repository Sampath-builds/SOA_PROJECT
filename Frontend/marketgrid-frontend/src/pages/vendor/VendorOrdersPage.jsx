import React, { useState } from 'react';
import orderService from '../../services/orderService';

const VendorOrdersPage = () => {
  const [searchOrderId, setSearchOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    const id = parseInt(searchOrderId, 10);
    if (isNaN(id) || id <= 0) {
      setError('Please enter a valid numeric Order ID.');
      return;
    }

    try {
      setLoading(true);
      // Real backend endpoint: GET /api/orders/{id}
      const data = await orderService.getOrderById(id);
      setOrder(data);
    } catch (err) {
      console.error('Order lookup error', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        `Could not retrieve Order #${id}. Please verify the Order ID or check your access permissions.`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Vendor Orders</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Look up and inspect customer orders using verified order references
          </p>
        </div>
      </div>

      <div className="alert alert-info">
        <strong>Microservices Order Architecture:</strong> The backend Order Service stores customer orders and provides direct order lookup via <code>GET /api/orders/:id</code>. Enter an Order ID below to inspect order fulfillment details.
      </div>

      {/* Order Lookup Form */}
      <div className="card" style={{ padding: '1.5rem', maxWidth: '600px', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Order Verification Lookup</h3>
        <form onSubmit={handleLookup} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            type="number"
            min="1"
            className="form-control"
            placeholder="Enter Order ID (e.g. 1)"
            value={searchOrderId}
            onChange={(e) => setSearchOrderId(e.target.value)}
            style={{ flex: 1 }}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Lookup Order'}
          </button>
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Order Result Display */}
      {order && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="card-header" style={{ margin: '-1.5rem -1.5rem 1.5rem -1.5rem' }}>
            <div>
              <h3>Order #{order.id}</h3>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Customer User ID: #{order.userId}
              </span>
            </div>
            <div>
              <span className={`badge badge-${order.status?.toLowerCase() || 'pending'}`}>
                {order.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3" style={{ gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Order Total:</span>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
                ₹{parseFloat(order.totalAmount || 0).toFixed(2)}
              </div>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)' }}>Placed Date:</span>
              <div>
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleString()
                  : 'N/A'}
              </div>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)' }}>Delivery Destination:</span>
              <div>{order.shippingAddress}</div>
            </div>
          </div>

          <h4 style={{ marginBottom: '0.5rem' }}>Order Items</h4>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Vendor ID</th>
                  <th style={{ textAlign: 'center' }}>Quantity</th>
                  <th style={{ textAlign: 'right' }}>Unit Price</th>
                  <th style={{ textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>#{item.productId}</td>
                    <td>#{item.vendorId}</td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>₹{parseFloat(item.price || 0).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      ₹{(parseFloat(item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorOrdersPage;
