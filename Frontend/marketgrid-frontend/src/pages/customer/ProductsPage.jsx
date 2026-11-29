import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import vendorService from '../../services/vendorService';
import ProductCard from '../../components/ProductCard';
import { useAuth } from '../../context/AuthContext';

// Standard price presets
const PRICE_PRESETS = [
  { id: 'under-10k', label: 'Under ₹10,000', min: 0, max: 10000 },
  { id: '10k-25k', label: '₹10,000 – ₹25,000', min: 10000, max: 25000 },
  { id: '25k-50k', label: '₹25,000 – ₹50,000', min: 25000, max: 50000 },
  { id: 'above-50k', label: 'Above ₹50,000', min: 50000, max: Infinity },
];

const ProductsPage = () => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [vendorsMap, setVendorsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sliderMaxPrice, setSliderMaxPrice] = useState(100000);
  const [selectedPresets, setSelectedPresets] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('price-asc');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch vendors for all unique vendorIds found in products
  const fetchVendorsForProducts = async (prodList) => {
    const uniqueVendorIds = [
      ...new Set(prodList.map((p) => p.vendorId).filter(Boolean)),
    ];
    if (uniqueVendorIds.length === 0) return;

    try {
      const results = await Promise.allSettled(
        uniqueVendorIds.map(async (vid) => {
          const vData = await vendorService.getVendorById(vid);
          return {
            id: vid,
            name: vData.businessName || vData.name || `Vendor #${vid}`,
          };
        })
      );
      const newMap = {};
      results.forEach((res) => {
        if (res.status === 'fulfilled' && res.value?.name) {
          newMap[res.value.id] = res.value.name;
        }
      });
      setVendorsMap((prev) => ({ ...prev, ...newMap }));
    } catch (vErr) {
      console.warn('Vendor lookup notice:', vErr);
    }
  };

  // Fetch live products strictly from backend Product Service via API Gateway
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productService.getAllProducts();
      const loadedProducts = Array.isArray(data) ? data : [];
      setProducts(loadedProducts);
      if (loadedProducts.length > 0) {
        fetchVendorsForProducts(loadedProducts);
      }
    } catch (err) {
      console.error('Products fetch error:', err);
      if (err.response?.status === 401) {
        setError('Please sign in to view products.');
      } else {
        setError('Failed to load products from Product Service. Please ensure backend services are running.');
      }
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Dynamically compile categories strictly from actual products in database
  const allCategories = useMemo(() => {
    const dynamicCats = new Set();
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        dynamicCats.add(p.category.trim());
      }
    });
    return Array.from(dynamicCats).sort();
  }, [products]);

  // Toggle category checkbox
  const handleCategoryToggle = (category) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        return prev.filter((c) => c !== category);
      } else {
        return [...prev, category];
      }
    });
  };

  // Toggle price preset checkbox
  const handlePresetToggle = (presetId) => {
    setSelectedPresets((prev) => {
      if (prev.includes(presetId)) {
        return prev.filter((id) => id !== presetId);
      } else {
        return [...prev, presetId];
      }
    });
  };

  // Clear all filters
  const handleClearAll = () => {
    setSearchTerm('');
    setSelectedCategories([]);
    setSliderMaxPrice(100000);
    setSelectedPresets([]);
    setInStockOnly(false);
    setSortBy('price-asc');
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedCategories.length > 0 ||
    sliderMaxPrice < 100000 ||
    selectedPresets.length > 0 ||
    inStockOnly;

  // Filter and sort products strictly operating on real backend products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const price = Number(product.price || 0);

        // 1. Search term match on product name and description
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase();
          const matchName = product.name && product.name.toLowerCase().includes(query);
          const matchDesc = product.description && product.description.toLowerCase().includes(query);
          if (!matchName && !matchDesc) return false;
        }

        // 2. Category match
        if (selectedCategories.length > 0) {
          if (!product.category || !selectedCategories.includes(product.category.trim())) {
            return false;
          }
        }

        // 3. Price slider match
        if (sliderMaxPrice < 100000 && price > sliderMaxPrice) {
          return false;
        }

        // 4. Price Presets match
        if (selectedPresets.length > 0) {
          const matchesAnyPreset = selectedPresets.some((presetId) => {
            const preset = PRICE_PRESETS.find((p) => p.id === presetId);
            if (!preset) return false;
            return price >= preset.min && price < preset.max;
          });
          if (!matchesAnyPreset) return false;
        }

        // 5. Stock availability match
        if (inStockOnly && (product.stock == null || product.stock <= 0)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = Number(a.price || 0);
        const priceB = Number(b.price || 0);

        switch (sortBy) {
          case 'price-asc':
            return priceA - priceB;
          case 'price-desc':
            return priceB - priceA;
          case 'name-asc':
            return (a.name || '').localeCompare(b.name || '');
          case 'name-desc':
            return (b.name || '').localeCompare(a.name || '');
          case 'newest':
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
          default:
            return 0;
        }
      });
  }, [products, searchTerm, selectedCategories, sliderMaxPrice, selectedPresets, inStockOnly, sortBy]);

  return (
    <div className="container catalog-container">
      {/* Mobile Filter Toggle Button */}
      <div className="catalog-mobile-bar">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
        >
          {mobileFilterOpen ? '✕ Close Filters' : '⚙ Filters & Categories'}
          {hasActiveFilters && <span className="filter-active-dot" />}
        </button>
        <span className="catalog-result-count-sm">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      <div className="catalog-layout">
        {/* ========================================================= */}
        {/* LEFT SIDEBAR: FILTERS                                     */}
        {/* ========================================================= */}
        <aside className={`catalog-sidebar ${mobileFilterOpen ? 'open' : ''}`}>
          <div className="sidebar-card">
            <div className="sidebar-header">
              <h2 className="sidebar-main-title">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="filter-reset-link"
                  title="Clear all applied filters"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* CATEGORIES FILTER */}
            {allCategories.length > 0 && (
              <div className="filter-group">
                <h3 className="filter-title">Categories</h3>
                <div className="filter-checkbox-list">
                  {allCategories.map((cat) => {
                    const isChecked = selectedCategories.includes(cat);
                    const count = products.filter((p) => (p.category || '').trim() === cat).length;
                    return (
                      <label key={cat} className="filter-checkbox-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleCategoryToggle(cat)}
                          className="filter-checkbox-input"
                        />
                        <span className="checkbox-custom" />
                        <span className="filter-label-text">{cat}</span>
                        <span className="filter-count-badge">{count}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STOCK AVAILABILITY FILTER */}
            <div className="filter-group">
              <h3 className="filter-title">Availability</h3>
              <label className="filter-checkbox-label">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="filter-checkbox-input"
                />
                <span className="checkbox-custom" />
                <span className="filter-label-text">In Stock Only</span>
              </label>
            </div>

            {/* PRICE RANGE SLIDER */}
            <div className="filter-group">
              <div className="filter-title-row">
                <h3 className="filter-title">Price</h3>
                <span className="filter-slider-val">
                  {sliderMaxPrice >= 100000
                    ? 'Up to ₹1,00,000+'
                    : `Up to ₹${sliderMaxPrice.toLocaleString('en-IN')}`}
                </span>
              </div>

              <div className="slider-limits-indicator">
                <span>₹0</span>
                <span className="slider-dots">─────────</span>
                <span>₹1,00,000</span>
              </div>

              <div className="price-slider-wrap">
                <input
                  type="range"
                  min="5000"
                  max="100000"
                  step="2500"
                  value={sliderMaxPrice}
                  onChange={(e) => setSliderMaxPrice(Number(e.target.value))}
                  className="price-range-slider"
                  aria-label="Filter products by maximum price"
                />
              </div>
            </div>

            {/* PRICE PRESET CHECKBOXES */}
            <div className="filter-group">
              <h3 className="filter-title">Price Ranges</h3>
              <div className="filter-checkbox-list">
                {PRICE_PRESETS.map((preset) => {
                  const isChecked = selectedPresets.includes(preset.id);
                  return (
                    <label key={preset.id} className="filter-checkbox-label">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handlePresetToggle(preset.id)}
                        className="filter-checkbox-input"
                      />
                      <span className="checkbox-custom" />
                      <span className="filter-label-text">{preset.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Active Filters Summary Chips */}
            {hasActiveFilters && (
              <div className="filter-group active-filters-box">
                <div className="active-filters-title">Active Filters:</div>
                <div className="active-chips">
                  {searchTerm && (
                    <span className="active-chip" onClick={() => setSearchTerm('')}>
                      "{searchTerm}" ✕
                    </span>
                  )}
                  {selectedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="active-chip"
                      onClick={() => handleCategoryToggle(cat)}
                    >
                      {cat} ✕
                    </span>
                  ))}
                  {inStockOnly && (
                    <span
                      className="active-chip"
                      onClick={() => setInStockOnly(false)}
                    >
                      In Stock ✕
                    </span>
                  )}
                  {sliderMaxPrice < 100000 && (
                    <span
                      className="active-chip"
                      onClick={() => setSliderMaxPrice(100000)}
                    >
                      &le; ₹{sliderMaxPrice.toLocaleString('en-IN')} ✕
                    </span>
                  )}
                  {selectedPresets.map((pid) => {
                    const pr = PRICE_PRESETS.find((p) => p.id === pid);
                    return (
                      <span
                        key={pid}
                        className="active-chip"
                        onClick={() => handlePresetToggle(pid)}
                      >
                        {pr?.label} ✕
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT AREA: SEARCH BAR, SORTING & PRODUCT GRID            */}
        {/* ========================================================= */}
        <main className="catalog-main">
          {/* Top Bar with Search & Sort */}
          <div className="catalog-top-panel">
            <div className="catalog-header-row">
              <h1 className="catalog-page-title">Products</h1>
              <span className="catalog-count-pill">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="catalog-controls-row">
              {/* Search Bar */}
              <div className="search-bar-wrap">
                <span className="search-icon-prefix">🔍</span>
                <input
                  type="text"
                  className="search-bar-input"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Sort Selector */}
              <div className="sort-control-wrap">
                <label htmlFor="product-sort" className="sort-label">
                  Sort:
                </label>
                <div className="sort-select-wrapper">
                  <select
                    id="product-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="name-asc">Name: A → Z</option>
                    <option value="name-desc">Name: Z → A</option>
                    <option value="newest">Newest First</option>
                  </select>
                  <span className="sort-arrow">▼</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid Area */}
          {loading ? (
            <div className="catalog-loading">
              <div className="loading-spinner-ring" />
              <p>Loading catalog products...</p>
            </div>
          ) : error ? (
            <div className="catalog-empty-card">
              <div className="empty-card-icon">⚠️</div>
              <h3>{error}</h3>
              {!isAuthenticated && (
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1rem' }}>
                  <Link to="/login" className="btn btn-primary btn-sm">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-secondary btn-sm">
                    Register
                  </Link>
                </div>
              )}
            </div>
          ) : products.length === 0 ? (
            /* EMPTY DATABASE STATE */
            <div className="catalog-empty-card">
              <div className="empty-card-icon">📦</div>
              <h3>No products available yet.</h3>
              <p>Our marketplace vendors have not listed any products yet.</p>
              <Link
                to="/become-vendor"
                className="btn btn-primary"
                style={{ marginTop: '1rem', display: 'inline-block' }}
              >
                Become a Vendor
              </Link>
            </div>
          ) : filteredProducts.length === 0 ? (
            /* ACTIVE FILTER YIELDED ZERO MATCHES */
            <div className="catalog-empty-card">
              <div className="empty-card-icon">🔍</div>
              <h3>No matching products found</h3>
              <p>Try adjusting your search keywords, price range, or category filters.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: '0.75rem' }}
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            /* REAL PRODUCTS GRID */
            <div className="grid catalog-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  vendorName={vendorsMap[product.vendorId]}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductsPage;
