import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Common pages
import LoginPage from './pages/common/LoginPage';
import RegisterPage from './pages/common/RegisterPage';
import NotFoundPage from './pages/common/NotFoundPage';

// Customer pages
import HomePage from './pages/customer/HomePage';
import ProductsPage from './pages/customer/ProductsPage';
import ProductDetailsPage from './pages/customer/ProductDetailsPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import ProfilePage from './pages/customer/ProfilePage';
import VendorApplicationPage from './pages/customer/VendorApplicationPage';

// Vendor pages
import VendorDashboard from './pages/vendor/VendorDashboard';
import VendorProductsPage from './pages/vendor/VendorProductsPage';
import AddProductPage from './pages/vendor/AddProductPage';
import EditProductPage from './pages/vendor/EditProductPage';
import VendorOrdersPage from './pages/vendor/VendorOrdersPage';
import VendorProfilePage from './pages/vendor/VendorProfilePage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminVendorsPage from './pages/admin/AdminVendorsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              <Routes>
                {/* PUBLIC ROUTES */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />

                {/* PROTECTED CUSTOMER ROUTES */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <MyOrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/become-vendor"
                  element={
                    <ProtectedRoute>
                      <VendorApplicationPage />
                    </ProtectedRoute>
                  }
                />

                {/* PROTECTED VENDOR ROUTES */}
                <Route
                  path="/vendor"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <VendorDashboard />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/vendor/products"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <VendorProductsPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/vendor/products/add"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <AddProductPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/vendor/products/edit/:id"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <EditProductPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/vendor/orders"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <VendorOrdersPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/vendor/profile"
                  element={
                    <RoleRoute allowedRoles={['VENDOR']}>
                      <VendorProfilePage />
                    </RoleRoute>
                  }
                />

                {/* PROTECTED ADMIN ROUTES */}
                <Route
                  path="/admin"
                  element={
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/vendors"
                  element={
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminVendorsPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminOrdersPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminUsersPage />
                    </RoleRoute>
                  }
                />

                {/* 404 NOT FOUND */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
