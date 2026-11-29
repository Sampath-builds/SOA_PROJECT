import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import vendorService from '../../services/vendorService';

const VendorApplicationPage = () => {
  const { user, role, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [existingVendor, setExistingVendor] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(true);

  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 1. Check if user already has an application or is already a vendor
  useEffect(() => {
    let isMounted = true;

    const checkExistingApplication = async () => {
      if (!user || !user.id) {
        setCheckingStatus(false);
        return;
      }

      try {
        setCheckingStatus(true);
        const vendorData = await vendorService.getVendorByUserId(user.id);
        if (isMounted && vendorData) {
          setExistingVendor(vendorData);
          // If already active, refresh user context in case role changed
          if (vendorData.status === 'ACTIVE' && role !== 'VENDOR') {
            await refreshUser();
          }
        }
      } catch {
        // 404/not found is expected if the user has not submitted an application yet
        if (isMounted) {
          setExistingVendor(null);
        }
      } finally {
        if (isMounted) {
          setCheckingStatus(false);
        }
      }
    };

    checkExistingApplication();

    return () => {
      isMounted = false;
    };
  }, [user, role, refreshUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.businessName.trim()) {
      errors.businessName = 'Business name is required.';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Contact phone number is required.';
    }
    if (!formData.address.trim()) {
      errors.address = 'Business address is required.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      // Payload contains only allowed business details; userId and status are backend-controlled
      const payload = {
        businessName: formData.businessName.trim(),
        description: formData.description.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      const created = await vendorService.registerVendor(payload);
      setExistingVendor(created);
      setSuccessMessage('Your vendor application has been submitted successfully!');
    } catch (err) {
      console.error('Vendor application error:', err);
      const msg = err.response?.data?.message || err.response?.data || err.message || 'Failed to submit application.';
      setServerError(typeof msg === 'string' ? msg : 'Failed to submit vendor application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <div className="page-loading">Checking your vendor application status...</div>
      </div>
    );
  }

  // If user is already active vendor or role is VENDOR
  if (role === 'VENDOR' || (existingVendor && existingVendor.status === 'ACTIVE')) {
    return (
      <div className="container" style={{ maxWidth: '640px', paddingTop: '2.5rem' }}>
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
          <h2 style={{ marginBottom: '0.5rem', color: 'var(--success)' }}>Vendor Account Active</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Congratulations! Your vendor account <strong>"{existingVendor?.businessName || 'Your Store'}"</strong> is active. You can now manage your catalog, products, and customer orders.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                await refreshUser();
                navigate('/vendor');
              }}
            >
              Go to Vendor Dashboard &rarr;
            </button>
            <Link to="/products" className="btn btn-secondary">
              Browse Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If user already has a pending or suspended application
  if (existingVendor) {
    const isPending = existingVendor.status === 'PENDING';
    const isSuspended = existingVendor.status === 'SUSPENDED';

    return (
      <div className="container" style={{ maxWidth: '680px', paddingTop: '2.5rem' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ marginBottom: '0.25rem' }}>Vendor Application Status</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Application reference ID: #{existingVendor.id}
              </p>
            </div>
            <span
              className={`badge badge-${isPending ? 'pending' : isSuspended ? 'danger' : 'active'}`}
              style={{ fontSize: '0.95rem', padding: '0.4rem 0.8rem' }}
            >
              {existingVendor.status}
            </span>
          </div>

          <div
            className={`alert ${isPending ? 'alert-info' : 'alert-error'}`}
            style={{ marginBottom: '1.5rem' }}
          >
            {isPending && (
              <>
                <strong>Application Under Review:</strong> Your vendor application is waiting for administrator approval. You will receive merchant access once approved.
              </>
            )}
            {isSuspended && (
              <>
                <strong>Application Suspended:</strong> Your vendor account or application is currently suspended or declined. Please contact administration support.
              </>
            )}
          </div>

          <div style={{ backgroundColor: 'var(--bg-light)', padding: '1.25rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Submitted Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Business Name:</span>
                <div><strong>{existingVendor.businessName}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Contact Phone:</span>
                <div><strong>{existingVendor.phone || 'N/A'}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Account Email:</span>
                <div><strong>{existingVendor.email || user?.email}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Registered At:</span>
                <div>
                  <strong>
                    {existingVendor.createdAt ? new Date(existingVendor.createdAt).toLocaleString() : 'Recently'}
                  </strong>
                </div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ color: 'var(--text-muted)' }}>Business Address:</span>
                <div><strong>{existingVendor.address || 'N/A'}</strong></div>
              </div>
              {existingVendor.description && (
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Description:</span>
                  <div>{existingVendor.description}</div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                setCheckingStatus(true);
                try {
                  const updated = await vendorService.getVendorByUserId(user.id);
                  setExistingVendor(updated);
                  if (updated.status === 'ACTIVE') {
                    await refreshUser();
                  }
                } catch {
                  // Ignore
                } finally {
                  setCheckingStatus(false);
                }
              }}
            >
              Refresh Status
            </button>
            <Link to="/" className="btn btn-primary">
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Clean form for customer to apply
  return (
    <div className="container" style={{ maxWidth: '680px', paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div className="card" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Become a MarketGrid Vendor</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Expand your reach by selling directly to customers across our multi-vendor commerce platform. Fill in your business details below to submit your application for administrator review.
          </p>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="businessName" className="form-label">
              Business Name <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              type="text"
              id="businessName"
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="e.g. Apex Electronics Ltd"
              className={`form-control ${formErrors.businessName ? 'is-invalid' : ''}`}
              disabled={submitting}
              required
            />
            {formErrors.businessName && <div className="form-error">{formErrors.businessName}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Business Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your store, products, and specialties..."
              rows={3}
              className="form-control"
              disabled={submitting}
            />
          </div>

          <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Contact Phone <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className={`form-control ${formErrors.phone ? 'is-invalid' : ''}`}
                disabled={submitting}
                required
              />
              {formErrors.phone && <div className="form-error">{formErrors.phone}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Account Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                className="form-control"
                disabled
                title="Linked automatically to your authenticated account"
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Securely linked to your account
              </small>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Business Address / Location <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Store / Warehouse street address, City, State"
              className={`form-control ${formErrors.address ? 'is-invalid' : ''}`}
              disabled={submitting}
              required
            />
            {formErrors.address && <div className="form-error">{formErrors.address}</div>}
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <Link to="/" className="btn btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting Application...' : 'Submit Vendor Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VendorApplicationPage;
