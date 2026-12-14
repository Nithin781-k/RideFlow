import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constants';

export function RoleDashboardPage({ title, description }) {
  const { user, logout, refreshUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setBusy(true);
    setStatusNote('');
    try {
      const updated = await refreshUser();
      setStatusNote(updated ? 'Session verified with backend.' : 'Session expired.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-center">
      <section className="panel wide-panel">
        <span className="eyebrow">{ROLE_LABELS[user?.role] || user?.role} Portal</span>
        <h1>{title}</h1>
        <p className="muted-text">{description}</p>

        {statusNote && (
          <div className="alert alert-success" role="status">
            {statusNote}
          </div>
        )}

        <div className="profile-card">
          <h2>Authenticated Profile</h2>
          <dl className="status-details">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user?.phone}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{ROLE_LABELS[user?.role] || user?.role}</dd>
            </div>
            <div>
              <dt>Account Status</dt>
              <dd>{user?.isActive ? 'Active' : 'Suspended'}</dd>
            </div>
          </dl>
        </div>

        <div className="action-row">
          <button
            type="button"
            className="secondary-button"
            onClick={handleRefresh}
            disabled={busy}
          >
            Verify Session
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={handleLogout}
            disabled={busy}
          >
            {busy ? 'Signing out...' : 'Logout'}
          </button>
        </div>
      </section>
    </main>
  );
}
