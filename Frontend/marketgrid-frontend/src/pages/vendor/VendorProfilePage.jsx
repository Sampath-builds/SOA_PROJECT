import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import vendorService from '../../services/vendorService';

const VendorProfilePage = () => {
  const { user } = useAuth();

  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    address: '',
    phone: '',
  });

  const loadProfile = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      setError('');
      // GET /api/vendors/by-user/{userId}
      const data = await vendorService.getVendorByUserId(user.id);
      setVendor(data);
      setFormData({
        businessName: data.businessName || '',
        description: data.description || '',
        address: data.address || '',
        phone: data.phone || user.phone || '',
      });
    } catch (err) {
      console.warn('Vendor profile not found for user', err);
      setVendor(null);
      setFormData({
        businessName: '',
        description: '',
        address: '',
        phone: user?.phone || '',
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterVendor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.businessName.trim()) {
      setError('Business name is required.');
      return;
    }

    try {
      setSubmitting(true);
      // POST /api/vendors/register
      const payload = {
        email: user.email,
        businessName: formData.businessName.trim(),
        description: formData.description.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
      };
      const created = await vendorService.registerVendor(payload);
      setVendor(created);
      setSuccess('Vendor profile registered successfully! Status is set to PENDING for admin review.');
    } catch (err) {
      console.error('Registration failed', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Failed to register vendor profile.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateVendor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.businessName.trim()) {
      setError('Business name is required.');
      return;
    }

    try {
      setSubmitting(true);
      // PUT /api/vendors/{id}
      const payload = {
        ...vendor,
        businessName: formData.businessName.trim(),
        description: formData.description.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        email: user.email,
      };
      const updated = await vendorService.updateVendor(vendor.id, payload);
      setVendor(updated);
      setSuccess('Vendor profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Update failed', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Failed to update vendor profile.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading vendor profile...</div>;
  }

  return (
    <div className="container" style={{ maxWidth: '680px' }}>
      <div className="page-header">
        <div>
          <h1>Vendor Profile</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {vendor ? 'Manage your commercial business credentials' : 'Register your business on MarketGrid'}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* If already registered */}
      {vendor ? (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ marginBottom: '0.25rem' }}>{vendor.businessName}</h2>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Vendor ID: #{vendor.id} &bull; Linked Account: {user?.email}
              </span>
            </div>
            <div>
              <span className={`badge badge-${vendor.status?.toLowerCase() || 'pending'}`}>
                {vendor.status}
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdateVendor}>
            <div className="form-group">
              <label className="form-label" htmlFor="businessName">
                Business / Store Name *
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                className="form-control"
                value={formData.businessName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">
                Contact Phone
              </label>
              <input
                id="phone"
                name="phone"
                type="text"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="address">
                Physical / Business Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                className="form-control"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">
                Company Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="4"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
              style={{ marginTop: '1rem' }}
            >
              {submitting ? 'Saving Changes...' : 'Update Business Details'}
            </button>
          </form>
        </div>
      ) : (
        /* If registering new vendor record */
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Complete Vendor Registration</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Provide your merchant information to start listing products on MarketGrid.
          </p>

          <form onSubmit={handleRegisterVendor}>
            <div className="form-group">
              <label className="form-label" htmlFor="businessName">
                Business / Store Name *
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                className="form-control"
                placeholder="e.g. Apex Electronics Ltd."
                value={formData.businessName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">
                Contact Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="text"
                className="form-control"
                placeholder="+1 555-0144"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="address">
                Operating Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                className="form-control"
                placeholder="123 Market St, Suite 400"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">
                Store Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="3"
                className="form-control"
                placeholder="Describe your catalog, warranty policies, or business background..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
              style={{ marginTop: '1rem' }}
            >
              {submitting ? 'Submitting Registration...' : 'Register Vendor Profile'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default VendorProfilePage;
