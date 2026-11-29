import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import vendorService from '../services/vendorService';

const ProductCard = ({ product, vendorName: propVendorName }) => {
  const { addToCart } = useCart();
  const { role } = useAuth();
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [vendorName, setVendorName] = useState(propVendorName || '');

  // Resolve vendor name if not provided in props
  useEffect(() => {
    if (propVendorName) {
      setVendorName(propVendorName);
      return;
    }
    if (product?.vendorId && !vendorName) {
      let isMounted = true;
      vendorService
        .getVendorById(product.vendorId)
        .then((vData) => {
          if (isMounted && vData) {
            setVendorName(vData.businessName || vData.name || '');
          }
        })
        .catch(() => {
          // If unauthenticated or vendor not found, vendorName remains empty
        });
      return () => {
        isMounted = false;
      };
    }
  }, [propVendorName, product?.vendorId]);

  const isOutOfStock = product.stock == null || product.stock <= 0;

  // Format price into Indian Rupee locale (e.g. ₹74,999)
  const formattedPrice = Number(product.price || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <div className="card product-card">
      <div className="product-img-wrapper">
        {product.imageUrl && !imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="product-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="product-img-placeholder">📦</div>
        )}
        {product.category && (
          <span className="product-category-badge">{product.category}</span>
        )}
      </div>

      <div className="product-card-body">
        <Link to={`/products/${product.id}`} className="product-title-link">
          <h3 className="product-title" title={product.name}>
            {product.name}
          </h3>
        </Link>

        {/* Vendor Information */}
        {vendorName && (
          <div className="product-vendor">
            Sold by: <strong className="vendor-name-highlight">{vendorName}</strong>
          </div>
        )}

        {/* Price Tag */}
        <div className="product-price-wrap">
          <span className="product-price">₹{formattedPrice}</span>
        </div>

        {/* Stock Status */}
        <div className="product-stock">
          {isOutOfStock ? (
            <span className="stock-out">● Out of stock</span>
          ) : (
            <span className="stock-in">● In stock ({product.stock})</span>
          )}
        </div>

        {/* Actions */}
        <div className="product-actions">
          <Link
            to={`/products/${product.id}`}
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
          >
            Details
          </Link>
          {role !== 'VENDOR' && role !== 'ADMIN' && (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`btn btn-sm ${added ? 'btn-success' : 'btn-primary'} btn-add-cart`}
              title="Add to cart"
            >
              {added ? '✓ Added' : '🛒 Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
