import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import vendorService from '../../services/vendorService';
import productService from '../../services/productService';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendorData = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);

        // 1. Get vendor profile for this user ID
        const vendorProfile = await vendorService.getVendorByUserId(user.id);
        setVendor(vendorProfile);

        // 2. If vendor profile exists, get their products
        if (vendorProfile?.id) {
          const prods = await productService.getProductsByVendor(vendorProfile.id);
          setProducts(prods);
        }
      } catch (err) {
        console.warn('Vendor profile lookup error', err);
        // It could mean vendor profile is not yet created
        setVendor(null);
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [user]);

  if (loading) {
    return <div className="page-loading">Loading vendor dashboard...</div>;
  }

  // If vendor record is not registered yet
  if (!vendor) {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Vendor Dashboard</h1>
        </div>

        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3>Vendor Profile Incomplete</h3>
          <p style={{ color: 'var(--text-muted)', margin: '1rem 0' }}>
            Your account has the VENDOR role, but you have not yet registered your business profile in the Vendor Service.
          </p>
          <Link to="/vendor/profile" className="btn btn-primary">
            Complete Business Registration &rarr;
          </Link>
        </div>
      </div>
    );
  }

  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Vendor Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Welcome back, <strong>{vendor.businessName}</strong> (Status:{' '}
            <span className={`badge badge-${vendor.status?.toLowerCase() || 'pending'}`}>
              {vendor.status}
            </span>
            )
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/vendor/products/add" className="btn btn-primary btn-sm">
            + Add Product
          </Link>
          <Link to="/vendor/products" className="btn btn-secondary btn-sm">
            Manage Products
          </Link>
        </div>
      </div>

      {vendor.status === 'PENDING' && (
        <div className="alert alert-info">
          <strong>Account Pending Approval:</strong> Your vendor profile is currently under review by an Administrator.
        </div>
      )}

      {vendor.status === 'SUSPENDED' && (
        <div className="alert alert-error">
          <strong>Account Suspended:</strong> Your vendor profile has been suspended by an Administrator. Please contact support.
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{products.length}</div>
          <div className="stat-label">Total Listed Products</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{totalStock}</div>
          <div className="stat-label">Total Inventory Units</div>
        </div>

        <div className="stat-card">
          <div className="stat-value" style={{ textTransform: 'capitalize', fontSize: '1.4rem' }}>
            {vendor.status}
          </div>
          <div className="stat-label">Account Verification Status</div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-3">
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3>Product Catalog</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            View, edit, update stock, or remove products from your catalog.
          </p>
          <Link to="/vendor/products" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
            View Products &rarr;
          </Link>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <h3>Add New Product</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Publish a new item with price, stock, description, and image.
          </p>
          <Link to="/vendor/products/add" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
            Add Product &rarr;
          </Link>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <h3>Order Tracking</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Look up and inspect specific customer order details by order ID.
          </p>
          <Link to="/vendor/orders" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
            Track Orders &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
