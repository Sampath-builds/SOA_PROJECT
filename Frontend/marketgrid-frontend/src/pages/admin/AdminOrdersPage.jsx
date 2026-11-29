import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';

const ORDER_STATUSES = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const AdminOrdersPage = () => {
  const [searchId, setSearchId] = useState('');
  const [order, setOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setOrder(null);

    const id = parseInt(searchId, 10);
    if (isNaN(id) || id <= 0) {
      setError('Please enter a valid numeric Order ID.');
      return;
    }

    try {
      setLoading(true);
      // GET /api/orders/{id}
      const data = await orderService.getOrderById(id);
      setOrder(data);
      setNewStatus(data.status);
    } catch (err) {
      console.error('Failed to lookup order', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        `Order #${id} not found or failed to retrieve.`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!order || !newStatus) return;

    setError('');
    setSuccess('');

    try {
      setUpdating(true);
      // PUT /api/orders/{id}/status?status=...
      const updated = await orderService.updateOrderStatus(order.id, newStatus);
      setOrder(updated);
      setSuccess(`Order #${order.id} status successfully updated to ${newStatus}.`);
    } catch (err) {
      console.error('Failed to update status', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Failed to update order status.';
      setError(msg);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Order Administration</h1>
          <p style={{ color: 'var(--text-muted)' }}>Search customer orders and manage fulfillment stages</p>
        </div>
        <Link to="/admin" className="btn btn-secondary btn-sm">
          &larr; Back to Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Order Lookup Form */}
      <div className="card" style={{ padding: '1.5rem', maxWidth: '600px', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Find Order by ID</h3>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            type="number"
            min="1"
            className="form-control"
            placeholder="Enter Order ID (e.g. 1)"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            style={{ flex: 1 }}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Lookup Order'}
          </button>
        </form>
      </div>

      {/* Order Details and Status Management */}
      {order && (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid var(--border)',
              paddingBottom: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <h2 style={{ marginBottom: '0.2rem' }}>Order #{order.id}</h2>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Customer User ID: #{order.userId} &bull; Placed:{' '}
                {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div>
              <span className={`badge badge-${order.status?.toLowerCase() || 'pending'}`}>
                {order.status}
              </span>
            </div>
          </div>

          {/* Status Update Form */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '1.25rem',
              marginBottom: '1.5rem',
            }}
          >
            <h4 style={{ marginBottom: '0.75rem' }}>Update Order Status</h4>
            <form onSubmit={handleStatusUpdate} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <select
                className="form-control"
                style={{ maxWidth: '240px' }}
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={updating || newStatus === order.status}
              >
                {updating ? 'Saving...' : 'Save New Status'}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
                Delivery Address
              </span>
              <strong>{order.shippingAddress}</strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
                Total Paid Amount
              </span>
              <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>
                ₹{parseFloat(order.totalAmount || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          <h4>Purchased Items ({order.items?.length || 0})</h4>
          <div className="table-responsive" style={{ marginTop: '0.5rem' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Vendor ID</th>
                  <th style={{ textAlign: 'center' }}>Quantity</th>
                  <th style={{ textAlign: 'right' }}>Unit Price</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>#{item.productId}</td>
                    <td>Vendor #{item.vendorId}</td>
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

export default AdminOrdersPage;
