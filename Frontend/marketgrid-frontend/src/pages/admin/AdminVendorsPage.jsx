import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import vendorService from '../../services/vendorService';
import userService from '../../services/userService';

const AdminVendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Selected vendor for modal inspection
  const [inspectVendor, setInspectVendor] = useState(null);

  // Active filter: 'ALL' | 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [vendorsRes, usersRes] = await Promise.allSettled([
        vendorService.getAllVendors(),
        userService.getAllUsers(),
      ]);

      if (vendorsRes.status === 'fulfilled' && Array.isArray(vendorsRes.value)) {
        setVendors(vendorsRes.value);
      } else if (vendorsRes.status === 'rejected') {
        console.error('Vendor fetch error:', vendorsRes.reason);
        setError('Could not retrieve vendor list. Make sure Vendor Service is active.');
      }

      if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
        setUsers(usersRes.value);
      }
    } catch (err) {
      console.error('Failed to load admin vendor data', err);
      setError('An unexpected error occurred while loading vendor applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Map user ID to user object for quick lookup
  const userMap = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [users]);

  const handleApprove = async (id, businessName) => {
    const confirmApprove = window.confirm(
      `Are you sure you want to APPROVE "${businessName}"?\n\nThis will set the vendor status to ACTIVE and promote the applicant user account to VENDOR.`
    );
    if (!confirmApprove) return;

    try {
      setActionLoadingId(id);
      setError('');
      // PUT /api/vendors/{id}/activate -> triggers Vendor.status = ACTIVE and User.role = VENDOR in backend
      const updated = await vendorService.activateVendor(id);
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));

      // Refresh users to reflect updated role
      try {
        const refreshedUsers = await userService.getAllUsers();
        if (Array.isArray(refreshedUsers)) {
          setUsers(refreshedUsers);
        }
      } catch {
        // Non-fatal
      }

      setActionMessage(`Application for "${businessName}" APPROVED. Merchant is now ACTIVE with VENDOR role.`);
      setTimeout(() => setActionMessage(''), 4500);

      if (inspectVendor && inspectVendor.id === id) {
        setInspectVendor(updated);
      }
    } catch (err) {
      console.error('Failed to approve vendor', err);
      setError(`Failed to approve "${businessName}". ${err.response?.data?.message || err.message || ''}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSuspendOrReject = async (id, businessName, isPending) => {
    const actionName = isPending ? 'REJECT' : 'SUSPEND';
    const confirmAction = window.confirm(
      `Are you sure you want to ${actionName} "${businessName}"?\n\nThis will set the vendor account status to SUSPENDED.`
    );
    if (!confirmAction) return;

    try {
      setActionLoadingId(id);
      setError('');
      // PUT /api/vendors/{id}/suspend
      const updated = await vendorService.suspendVendor(id);
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      setActionMessage(`Vendor "${businessName}" has been set to SUSPENDED.`);
      setTimeout(() => setActionMessage(''), 4500);

      if (inspectVendor && inspectVendor.id === id) {
        setInspectVendor(updated);
      }
    } catch (err) {
      console.error('Failed to suspend vendor', err);
      setError(`Failed to suspend "${businessName}".`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const pendingCount = useMemo(() => vendors.filter((v) => v.status === 'PENDING').length, [vendors]);
  const activeCount = useMemo(() => vendors.filter((v) => v.status === 'ACTIVE').length, [vendors]);
  const suspendedCount = useMemo(() => vendors.filter((v) => v.status === 'SUSPENDED').length, [vendors]);

  const filteredVendors = useMemo(() => {
    if (statusFilter === 'ALL') return vendors;
    return vendors.filter((v) => v.status === statusFilter);
  }, [vendors, statusFilter]);

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <div className="page-header">
        <div>
          <h1>Vendor Management & Applications</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review merchant applications, approve pending stores, and moderate vendor statuses
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="button" onClick={fetchData} className="btn btn-secondary btn-sm" disabled={loading}>
            Refresh
          </button>
          <Link to="/admin" className="btn btn-secondary btn-sm">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setStatusFilter('ALL')}
        >
          All Applications ({vendors.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setStatusFilter('PENDING')}
        >
          Pending Review ({pendingCount})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'ACTIVE' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setStatusFilter('ACTIVE')}
        >
          Active Merchants ({activeCount})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'SUSPENDED' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setStatusFilter('SUSPENDED')}
        >
          Suspended ({suspendedCount})
        </button>
      </div>

      {loading ? (
        <div className="page-loading">Loading vendor applications...</div>
      ) : filteredVendors.length === 0 ? (
        <div className="card empty-state">
          <h3>No Vendors Found</h3>
          <p>There are no vendor records matching the "{statusFilter}" filter.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>App ID</th>
                <th>Business Name</th>
                <th>Applicant / User</th>
                <th>Contact</th>
                <th>Address</th>
                <th>Status</th>
                <th>Created</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((vendor) => {
                const isOperating = actionLoadingId === vendor.id;
                const applicant = userMap[vendor.userId];

                return (
                  <tr key={vendor.id}>
                    <td>#{vendor.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{vendor.businessName}</div>
                      {vendor.description && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {vendor.description}
                        </div>
                      )}
                    </td>
                    <td>
                      {applicant ? (
                        <div>
                          <div style={{ fontWeight: 500 }}>{applicant.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            ID: #{applicant.id} &bull; <span className="badge badge-sm">{applicant.role}</span>
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>User #{vendor.userId}</span>
                      )}
                    </td>
                    <td>
                      <div>{vendor.email || applicant?.email || 'N/A'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {vendor.phone || applicant?.phone || 'N/A'}
                      </div>
                    </td>
                    <td style={{ maxWidth: '180px', fontSize: '0.85rem' }}>
                      {vendor.address || 'N/A'}
                    </td>
                    <td>
                      <span className={`badge badge-${vendor.status?.toLowerCase() || 'pending'}`}>
                        {vendor.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setInspectVendor(vendor)}
                          title="View complete application details"
                        >
                          View
                        </button>

                        {vendor.status !== 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleApprove(vendor.id, vendor.businessName)}
                            className="btn btn-success btn-sm"
                            disabled={isOperating}
                            title="Approve application and promote user to VENDOR"
                          >
                            {isOperating ? 'Saving...' : 'Approve'}
                          </button>
                        )}

                        {vendor.status !== 'SUSPENDED' && (
                          <button
                            type="button"
                            onClick={() => handleSuspendOrReject(vendor.id, vendor.businessName, vendor.status === 'PENDING')}
                            className="btn btn-danger btn-sm"
                            disabled={isOperating}
                            title={vendor.status === 'PENDING' ? 'Reject application' : 'Suspend vendor'}
                          >
                            {isOperating ? 'Saving...' : vendor.status === 'PENDING' ? 'Reject' : 'Suspend'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* INSPECTION MODAL */}
      {inspectVendor && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
          onClick={() => setInspectVendor(null)}
        >
          <div
            className="card"
            style={{ maxWidth: '620px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Vendor Application Details</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setInspectVendor(null)}
              >
                &times; Close
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <span className={`badge badge-${inspectVendor.status?.toLowerCase() || 'pending'}`} style={{ fontSize: '0.9rem', padding: '0.35rem 0.75rem' }}>
                Status: {inspectVendor.status}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Application #{inspectVendor.id}
              </span>
            </div>

            <h4 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              Business Profile
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Business Name:</span>
                <div><strong>{inspectVendor.businessName}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Business Phone:</span>
                <div><strong>{inspectVendor.phone || 'N/A'}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Business Email:</span>
                <div><strong>{inspectVendor.email || 'N/A'}</strong></div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Submitted Date:</span>
                <div>
                  <strong>
                    {inspectVendor.createdAt ? new Date(inspectVendor.createdAt).toLocaleString() : 'N/A'}
                  </strong>
                </div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ color: 'var(--text-muted)' }}>Business Address:</span>
                <div><strong>{inspectVendor.address || 'N/A'}</strong></div>
              </div>
              {inspectVendor.description && (
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Description:</span>
                  <div style={{ marginTop: '0.25rem', backgroundColor: 'var(--bg-light)', padding: '0.75rem', borderRadius: '4px' }}>
                    {inspectVendor.description}
                  </div>
                </div>
              )}
            </div>

            <h4 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              Applicant Account Information
            </h4>
            {userMap[inspectVendor.userId] ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Account Name:</span>
                  <div><strong>{userMap[inspectVendor.userId].name}</strong></div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>User ID:</span>
                  <div><strong>#{userMap[inspectVendor.userId].id}</strong></div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Login Email:</span>
                  <div><strong>{userMap[inspectVendor.userId].email}</strong></div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Current Role:</span>
                  <div>
                    <span className="badge badge-sm">{userMap[inspectVendor.userId].role}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Associated User ID: #{inspectVendor.userId}
              </p>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setInspectVendor(null)}
              >
                Close
              </button>

              {inspectVendor.status !== 'ACTIVE' && (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => handleApprove(inspectVendor.id, inspectVendor.businessName)}
                  disabled={actionLoadingId === inspectVendor.id}
                >
                  Approve Application
                </button>
              )}

              {inspectVendor.status !== 'SUSPENDED' && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleSuspendOrReject(inspectVendor.id, inspectVendor.businessName, inspectVendor.status === 'PENDING')}
                  disabled={actionLoadingId === inspectVendor.id}
                >
                  {inspectVendor.status === 'PENDING' ? 'Reject Application' : 'Suspend Vendor'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVendorsPage;
