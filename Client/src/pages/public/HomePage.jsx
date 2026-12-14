import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, getHealthStatus } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole, ROLE_LABELS } from '../../utils/constants';

export function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [health, setHealth] = useState({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    getHealthStatus(controller.signal)
      .then((data) => {
        setHealth({ loading: false, data, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setHealth({
          loading: false,
          data: null,
          error: error.message || 'Unable to reach backend server',
        });
      });

    return () => controller.abort();
  }, []);

  const handleRecheck = async () => {
    setHealth((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await getHealthStatus();
      setHealth({ loading: false, data, error: null });
    } catch (error) {
      setHealth({
        loading: false,
        data: null,
        error: error.message || 'Unable to reach backend server',
      });
    }
  };

  return (
    <main className="page-center">
      <section className="panel wide-panel">
        <span className="eyebrow">RideFlow • Transportation Platform</span>
        <h1>Local Rides &amp; Bus Reservations</h1>
        <p className="muted-text">
          Book bikes, autos, and cabs for local trips, or search routes and reserve bus seats.
        </p>

        <div className="action-row">
          {isAuthenticated && user ? (
            <Link to={getDashboardPathForRole(user.role)} className="primary-button">
              Open {ROLE_LABELS[user.role] || user.role} Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="primary-button">
                Sign In
              </Link>
              <Link to="/register" className="secondary-button">
                Create Rider Account
              </Link>
            </>
          )}
        </div>

        <div className="divider" />

        <div className="health-section" aria-live="polite">
          <div className="health-header">
            <h2>Backend Connection Status</h2>
            <button
              type="button"
              className="secondary-button small"
              onClick={handleRecheck}
              disabled={health.loading}
            >
              {health.loading ? 'Checking...' : 'Re-check'}
            </button>
          </div>
          <p className="subtitle">
            API Base URL: <code>{API_BASE_URL}</code>
          </p>

          {health.loading && (
            <div className="status-box status-loading">
              <strong>Checking backend connection...</strong>
            </div>
          )}

          {!health.loading && health.data?.success && (
            <div className="status-box status-ok">
              <strong>{health.data.message}</strong>
              <dl className="status-details">
                <div>
                  <dt>Server Status</dt>
                  <dd>{health.data.status}</dd>
                </div>
                <div>
                  <dt>Database</dt>
                  <dd>{health.data.database}</dd>
                </div>
              </dl>
            </div>
          )}

          {!health.loading && health.error && (
            <div className="status-box status-error">
              <strong>Backend Connection Failed</strong>
              <p>{health.error}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
