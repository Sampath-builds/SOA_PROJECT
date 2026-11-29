import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, role, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          MarketGrid
        </Link>

        <nav>
          <ul className="navbar-nav">
            {/* PUBLIC & CUSTOMER NAVIGATION */}
            {(!isAuthenticated || role === 'CUSTOMER') && (
              <>
                <li>
                  <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end>
                    Home
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/products" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Products
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Cart {totalCount > 0 && <span className="nav-badge">{totalCount}</span>}
                  </NavLink>
                </li>
              </>
            )}

            {/* CUSTOMER ONLY NAVIGATION */}
            {isAuthenticated && role === 'CUSTOMER' && (
              <>
                <li>
                  <NavLink to="/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    My Orders
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/profile" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Profile
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/become-vendor"
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                    style={{ fontWeight: 600, color: 'var(--primary)' }}
                  >
                    Become a Vendor
                  </NavLink>
                </li>
              </>
            )}

            {/* VENDOR NAVIGATION */}
            {isAuthenticated && role === 'VENDOR' && (
              <>
                <li>
                  <NavLink to="/vendor" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vendor/products" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    My Products
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vendor/products/add" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Add Product
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vendor/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Orders
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vendor/profile" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Profile
                  </NavLink>
                </li>
              </>
            )}

            {/* ADMIN NAVIGATION */}
            {isAuthenticated && role === 'ADMIN' && (
              <>
                <li>
                  <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/vendors" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Vendors
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Orders
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Users
                  </NavLink>
                </li>
              </>
            )}

            {/* AUTH ACTIONS */}
            {!isAuthenticated ? (
              <>
                <li>
                  <NavLink to="/login" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    Login
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/register" className="btn btn-primary btn-sm">
                    Register
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li>
                  <span className="user-tag">
                    {user?.name || 'User'} (<strong>{role}</strong>)
                  </span>
                </li>
                <li>
                  <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Sign out">
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
