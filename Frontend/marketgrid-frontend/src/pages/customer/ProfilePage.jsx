import React from 'react';
import { useAuth } from '../../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="container" style={{ maxWidth: '600px' }}>
      <div className="page-header">
        <h1>My Account Profile</h1>
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#eff6ff',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ marginBottom: '0.2rem' }}>{user?.name || 'Customer'}</h2>
            <span className="badge badge-active">{user?.role}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
              User ID
            </span>
            <strong>#{user?.id}</strong>
          </div>

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
              Email Address
            </span>
            <strong>{user?.email}</strong>
          </div>

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
              Phone Number
            </span>
            <strong>{user?.phone || 'Not provided'}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.85rem' }}>
              Account Type
            </span>
            <strong>{user?.role}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
