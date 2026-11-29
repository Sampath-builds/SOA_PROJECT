import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import ProductCard from '../../components/ProductCard';
import { useAuth } from '../../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeatured = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await productService.getAllProducts();
        setProducts(data.slice(0, 8)); // Top 8 products
      } catch (err) {
        console.error('Failed to load products', err);
        setError('Could not connect to backend services via API Gateway. Please ensure services are running.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, [isAuthenticated]);

  return (
    <div className="container">
      {/* Hero Banner */}
      <section
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '2.5rem 2rem',
          marginBottom: '2rem',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: '2.2rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
          Welcome to MarketGrid Commerce
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--secondary)', maxWidth: '650px', margin: '0 auto 1.5rem auto' }}>
          A unified multi-vendor e-commerce platform built on Spring Boot microservices and React.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
          <Link to="/cart" className="btn btn-secondary">
            View Shopping Cart
          </Link>
        </div>
      </section>

      {/* Featured Products Header */}
      <div className="page-header">
        <div>
          <h2>Featured Products</h2>
          <p style={{ color: 'var(--text-muted)' }}>Explore our latest verified products from certified vendors</p>
        </div>
        {isAuthenticated && (
          <Link to="/products" className="btn btn-secondary btn-sm">
            View All &rarr;
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!isAuthenticated ? (
        <div className="card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', backgroundColor: '#ffffff' }}>
          <h3>Sign In to Browse Products</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.75rem auto 1.5rem auto', maxWidth: '480px' }}>
            The platform microservices require an authenticated user session to view catalog items and vendor details.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary">
              Sign In
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Create Account
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="page-loading">Loading featured products...</div>
      ) : products.length === 0 ? (
        <div className="card empty-state">
          <h3>No Products Available</h3>
          <p>Vendors have not added any products yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
