import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        // GET /api/orders/my-orders
        const data = await orderService.getMyOrders();
        // Sort newest first
        setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (err) {
        console.error('Failed to load orders', err);
        setError('Unable to load your orders. Please check your network or try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    const normalized = (status || '').toLowerCase();
    return <span className={`badge badge-${normalized}`}>{status}</span>;
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>My Orders</h1>
          <p style={{ color: 'var(--text-muted)' }}>Review your past purchases and track order status</p>
        </div>
        <Link to="/products" className="btn btn-secondary btn-sm">
          Browse Products
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loading">Loading your order history...</div>
      ) : orders.length === 0 ? (
        <div className="card empty-state">
          <h3>No Orders Placed Yet</h3>
          <p>You have not placed any orders so far. Items you purchase will appear here.</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => {
            const dateStr = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'N/A';

            return (
              <div key={order.id} className="card">
                <div className="card-header">
                  <div>
                    <span style={{ fontWeight: 600 }}>Order #{order.id}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '0.75rem' }}>
                      Placed on {dateStr}
                    </span>
                  </div>
                  <div>{getStatusBadge(order.status)}</div>
                </div>

                <div className="card-body">
                  <div className="grid grid-cols-3" style={{ gap: '1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Total Amount:</span>
                      <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>
                        ₹{parseFloat(order.totalAmount || 0).toFixed(2)}
                      </div>
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Shipping Address:</span>
                      <div>{order.shippingAddress}</div>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--secondary)' }}>
                        Items ({order.items.length})
                      </h4>
                      <div className="table-responsive">
                        <table className="table" style={{ fontSize: '0.85rem' }}>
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
                            {order.items.map((item, idx) => {
                              const unitPrice = parseFloat(item.price || 0);
                              const subtotal = unitPrice * (item.quantity || 1);
                              return (
                                <tr key={item.id || idx}>
                                  <td>
                                    <Link to={`/products/${item.productId}`}>
                                      Product #{item.productId}
                                    </Link>
                                  </td>
                                  <td>Vendor #{item.vendorId}</td>
                                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                                  <td style={{ textAlign: 'right' }}>₹{unitPrice.toFixed(2)}</td>
                                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                                    ₹{subtotal.toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
