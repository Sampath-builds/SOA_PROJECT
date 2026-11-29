import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import vendorService from '../../services/vendorService';
import productService from '../../services/productService';

const VendorProductsPage = () => {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      setError('');
      const vendorProfile = await vendorService.getVendorByUserId(user.id);
      setVendor(vendorProfile);

      if (vendorProfile?.id) {
        const prodList = await productService.getProductsByVendor(vendorProfile.id);
        setProducts(prodList);
      }
    } catch (err) {
      console.error('Failed to load products', err);
      setError('Could not load vendor products. Please make sure your vendor profile is active.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete product "${productName}"?`)) {
      return;
    }

    try {
      await productService.deleteProduct(productId);
      setSuccess(`Product "${productName}" deleted successfully.`);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Failed to delete product', err);
      setError('Failed to delete product. Please try again.');
    }
  };

  if (loading) {
    return <div className="page-loading">Loading vendor products...</div>;
  }

  if (!vendor) {
    return (
      <div className="container">
        <div className="card empty-state">
          <h3>Vendor Profile Required</h3>
          <p>You need to register your vendor profile before managing products.</p>
          <Link to="/vendor/profile" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Go to Vendor Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>My Products</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your inventory items and product listings</p>
        </div>
        <Link to="/vendor/products/add" className="btn btn-primary">
          + Add New Product
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {products.length === 0 ? (
        <div className="card empty-state">
          <h3>No Products in Your Catalog</h3>
          <p>You have not added any products yet.</p>
          <Link to="/vendor/products/add" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
            Add Your First Product
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>#{product.id}</td>
                  <td>
                    <div
                      style={{
                        width: '45px',
                        height: '45px',
                        backgroundColor: '#f1f5f9',
                        borderRadius: 'var(--radius)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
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
                  </td>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{product.category || 'General'}</td>
                  <td style={{ fontWeight: 600 }}>₹{parseFloat(product.price || 0).toFixed(2)}</td>
                  <td>
                    {product.stock > 0 ? (
                      <span className="badge badge-active">{product.stock} in stock</span>
                    ) : (
                      <span className="badge badge-suspended">Out of stock</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <Link to={`/vendor/products/edit/${product.id}`} className="btn btn-secondary btn-sm">
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VendorProductsPage;
