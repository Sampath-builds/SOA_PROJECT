import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import userService from '../../services/userService';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError('');
        // Real backend endpoint: GET /api/users
        const data = await userService.getAllUsers();
        setUsers(data);
      } catch (err) {
        console.error('Failed to load users', err);
        setError('Could not retrieve user directory. Please ensure User Service is active.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const getRoleBadge = (role) => {
    if (role === 'ADMIN') return <span className="badge badge-shipped">ADMIN</span>;
    if (role === 'VENDOR') return <span className="badge badge-pending">VENDOR</span>;
    return <span className="badge badge-active">CUSTOMER</span>;
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>User Directory</h1>
          <p style={{ color: 'var(--text-muted)' }}>All accounts registered across the MarketGrid platform</p>
        </div>
        <Link to="/admin" className="btn btn-secondary btn-sm">
          &larr; Back to Dashboard
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loading">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="card empty-state">
          <h3>No Users Found</h3>
          <p>There are no registered user records in the database.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone || 'N/A'}</td>
                  <td>{getRoleBadge(u.role)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
