import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import productService from '../../services/productService';
import vendorService from '../../services/vendorService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { role } = useAuth();

  const [product, setProduct] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [vendorLoading, setVendorLoading] = useState(false);
  const [vendorError, setVendorError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    const fetchProductAndVendor = async () => {
      try {
        setLoading(true);
        setError('');
        const prodData = await productService.getProductById(id);
        setProduct(prodData);

        // Fetch vendor details using real backend endpoint: GET /api/vendors/{id}
        if (prodData && prodData.vendorId) {
          setVendorLoading(true);
          try {
            const vendorData = await vendorService.getVendorById(prodData.vendorId);
            setVendor(vendorData);
          } catch (vErr) {
            console.warn('Vendor details lookup note:', vErr);
            // In case vendor API is role-restricted or vendor profile is not found
            setVendorError('Vendor information restricted or unavailable.');
          } finally {
            setVendorLoading(false);
          }
        }
      } catch (err) {
        console.error('Failed to load product details', err);
        setError('Product not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProductAndVendor();
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 3000);
  };

  if (loading) {
    return <div className="page-loading">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <Link to="/products" className="btn btn-secondary">
          &larr; Back to Products
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock == null || product.stock <= 0;

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/products" className="btn btn-secondary btn-sm">
          &larr; Back to Catalog
        </Link>
      </div>

      {addedNotice && (
        <div className="alert alert-success">
          Added {quantity} &times; "{product.name}" to your cart!{' '}
          <Link to="/cart" style={{ textDecoration: 'underline', fontWeight: 600 }}>
            View Cart
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Left: Product Image */}
        <div
          className="card"
          style={{
            minHeight: '360px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f8fafc',
          }}
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ maxHeight: '360px', width: '100%', objectFit: 'contain' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<div style="font-size: 4rem; color: #94a3b8;">📦</div>';
              }}
            />
          ) : (
            <div style={{ fontSize: '4rem', color: '#94a3b8' }}>📦</div>
          )}
        </div>

        {/* Right: Product Details & Purchase Actions */}
        <div>
          {product.category && <span className="badge badge-secondary">{product.category}</span>}
          <h1 style={{ marginTop: '0.5rem', marginBottom: '0.75rem' }}>{product.name}</h1>

          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
            ₹{parseFloat(product.price || 0).toFixed(2)}
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>Availability:</span>
            {isOutOfStock ? (
              <span className="badge badge-suspended">Out of Stock</span>
            ) : (
              <span className="badge badge-active">{product.stock} units available</span>
            )}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Description</h4>
            <p style={{ whiteSpace: 'pre-line', color: 'var(--text-main)' }}>
              {product.description || 'No description provided for this product.'}
            </p>
          </div>

          {/* Cart Actions */}
          {role !== 'VENDOR' && role !== 'ADMIN' && (
            <div
              className="card"
              style={{
                padding: '1.25rem',
                backgroundColor: '#ffffff',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <label htmlFor="quantity" style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                  Quantity:
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                  >
                    -
                  </button>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    max={product.stock || 1}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) {
                        setQuantity(Math.min(Math.max(1, val), product.stock || 1));
                      }
                    }}
                    className="form-control"
                    style={{ width: '70px', textAlign: 'center' }}
                    disabled={isOutOfStock}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                    disabled={quantity >= (product.stock || 1) || isOutOfStock}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="btn btn-primary btn-block"
              >
                {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
            </div>
          )}

          {/* Vendor Details Section (Required Feature) */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              Vendor Information
            </h3>

            {vendorLoading ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading vendor information...</p>
            ) : vendor ? (
              <div style={{ fontSize: '0.9rem' }}>
                <p>
                  <strong>Business Name:</strong> {vendor.businessName}
                </p>
                {vendor.description && (
                  <p>
                    <strong>About Vendor:</strong> {vendor.description}
                  </p>
                )}
                {vendor.address && (
                  <p>
                    <strong>Location:</strong> {vendor.address}
                  </p>
                )}
                {vendor.email && (
                  <p>
                    <strong>Contact Email:</strong> {vendor.email}
                  </p>
                )}
                {vendor.phone && (
                  <p>
                    <strong>Phone:</strong> {vendor.phone}
                  </p>
                )}
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`badge badge-${vendor.status?.toLowerCase() || 'pending'}`}>
                    {vendor.status}
                  </span>
                </p>
              </div>
            ) : (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <p>
                  <strong>Vendor ID:</strong> #{product.vendorId}
                </p>
                {vendorError && <p style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>{vendorError}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
