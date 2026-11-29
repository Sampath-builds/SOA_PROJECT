import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import vendorService from '../../services/vendorService';
import userService from '../../services/userService';
import productService from '../../services/productService';

const AdminDashboard = () => {
  const [vendorCount, setVendorCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [pendingVendors, setPendingVendors] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError('');

        const [vendors, users, products] = await Promise.allSettled([
          vendorService.getAllVendors(),
          userService.getAllUsers(),
          productService.getAllProducts(),
        ]);

        if (vendors.status === 'fulfilled' && Array.isArray(vendors.value)) {
          setVendorCount(vendors.value.length);
          setPendingVendors(vendors.value.filter((v) => v.status === 'PENDING').length);
        }

        if (users.status === 'fulfilled' && Array.isArray(users.value)) {
          setUserCount(users.value.length);
        }

        if (products.status === 'fulfilled' && Array.isArray(products.value)) {
          setProductCount(products.value.length);
        }

        const warnings = [];
        if (vendors.status === 'rejected') warnings.push('Vendor Service not responding.');
        if (products.status === 'rejected') warnings.push('Product Service not responding.');
        if (users.status === 'rejected') warnings.push('User Service not responding.');
        if (warnings.length > 0) {
          setError(`Service notice: ${warnings.join(' ')}`);
        }
      } catch (err) {
        console.error('Failed to load admin metrics', err);
        setError('Error loading administration metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Administration Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>System overview, vendor moderation, and platform management</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {pendingVendors > 0 && (
        <div className="alert alert-info">
          <strong>Action Required:</strong> You have {pendingVendors} vendor {pendingVendors === 1 ? 'profile' : 'profiles'} waiting for activation review.{' '}
          <Link to="/admin/vendors" style={{ fontWeight: 600, textDecoration: 'underline' }}>
            Review Vendors &rarr;
          </Link>
        </div>
      )}

      {loading ? (
        <div className="page-loading">Gathering system metrics...</div>
      ) : (
        <>
          <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
            <div className="stat-card">
              <div className="stat-value">{userCount}</div>
              <div className="stat-label">Registered Users</div>
            </div>

            <div className="stat-card">
              <div className="stat-value">{vendorCount}</div>
              <div className="stat-label">Merchant Vendors</div>
            </div>

            <div className="stat-card">
              <div className="stat-value">{productCount}</div>
              <div className="stat-label">Total Catalog Products</div>
            </div>

            <div className="stat-card">
              <div className="stat-value" style={{ color: pendingVendors > 0 ? 'var(--warning)' : 'var(--success)' }}>
                {pendingVendors}
              </div>
              <div className="stat-label">Pending Approvals</div>
            </div>
          </div>

          <div className="grid grid-cols-3">
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3>Vendor Management</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Review registered merchants, approve pending applications, and manage activation statuses.
              </p>
              <Link to="/admin/vendors" className="btn btn-primary btn-sm">
                Manage Vendors &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3>Order Administration</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Look up order details and update shipping/fulfillment statuses (PLACED, SHIPPED, DELIVERED, etc.).
              </p>
              <Link to="/admin/orders" className="btn btn-primary btn-sm">
                Manage Orders &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3>User Directory</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Browse all registered user accounts, contact information, and assigned security roles.
              </p>
              <Link to="/admin/users" className="btn btn-primary btn-sm">
                View Users &rarr;
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
