import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constants';
import {
  getDriverApplications,
  verifyDriverApplication,
} from '../../services/adminService';

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('pending');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadApplications = useCallback(async (filterStatus, signal) => {
    try {
      const response = await getDriverApplications({
        status: filterStatus,
        page: 1,
        limit: 20,
        signal,
      });
      if (signal?.aborted) return;
      setApplications(response?.data?.applications || []);
      setError('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load driver applications.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getDriverApplications({ status: statusFilter, page: 1, limit: 20, signal: controller.signal })
      .then((response) => {
        setApplications(response?.data?.applications || []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load driver applications.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [statusFilter]);

  const handleDecision = async (profileId, decision) => {
    setError('');
    setMessage('');

    const reason = (rejectionReasons[profileId] || '').trim();
    if (decision === 'rejected' && reason.length < 3) {
      setError('Please enter a rejection reason (at least 3 characters).');
      return;
    }

    setBusyId(profileId);
    try {
      const res = await verifyDriverApplication(profileId, {
        status: decision,
        ...(decision === 'rejected' && { rejectionReason: reason }),
      });
      setMessage(res?.message || `Driver application ${decision}.`);
      await loadApplications(statusFilter);
    } catch (err) {
      setError(err.message || 'Failed to update driver verification status.');
    } finally {
      setBusyId('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <section className="panel">
          <div className="dashboard-header">
            <div>
              <span className="eyebrow">{ROLE_LABELS[user?.role] || user?.role} Portal</span>
              <h1>Administrator Dashboard</h1>
              <p className="muted-text">
                Signed in as <strong>{user?.name}</strong> ({user?.email})
              </p>
            </div>
            <div className="action-row">
              <button
                type="button"
                className="secondary-button small"
                onClick={() => {
                  setLoading(true);
                  loadApplications(statusFilter);
                }}
                disabled={loading}
              >
                Refresh
              </button>
              <button type="button" className="primary-button small" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="health-header">
            <div>
              <span className="eyebrow">Driver Verification</span>
              <h2>Driver Applications</h2>
            </div>
            <div className="preset-row">
              {['pending', 'verified', 'rejected', ''].map((tab) => (
                <button
                  key={tab || 'all'}
                  type="button"
                  className={statusFilter === tab ? 'primary-button small' : 'secondary-button small'}
                  onClick={() => {
                    setLoading(true);
                    setStatusFilter(tab);
                  }}
                >
                  {tab ? tab.toUpperCase() : 'ALL'}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="alert alert-success" role="status">
              {message}
            </div>
          )}

          {loading && <p className="muted-text">Loading applications...</p>}

          {!loading && applications.length === 0 && (
            <div className="status-box">
              <strong>No applications found</strong>
              <p className="muted-text">No driver applications match this filter.</p>
            </div>
          )}

          {!loading && applications.length > 0 && (
            <ul className="ride-list">
              {applications.map((appItem) => (
                <li key={appItem.id} className="ride-item">
                  <div className="ride-item-top">
                    <strong>
                      {appItem.applicant?.name || 'Applicant'} ({appItem.applicant?.email})
                    </strong>
                    <span className={`status-pill status-${appItem.verificationStatus}`}>
                      {appItem.verificationStatus}
                    </span>
                  </div>
                  <p className="muted-text">
                    Role: {appItem.applicant?.role || 'unknown'} • Phone:{' '}
                    {appItem.applicant?.phone} • Licence: {appItem.licenseNumberMasked} • Expires:{' '}
                    {new Date(appItem.licenseExpiry).toLocaleDateString()}
                  </p>
                  {appItem.vehicles?.map((v) => (
                    <p key={v.id} className="ride-route">
                      Vehicle: {v.vehicleType.toUpperCase()} • {v.make} {v.model} ({v.color}) •{' '}
                      <code>{v.plateNumber}</code>
                    </p>
                  ))}

                  {appItem.verificationStatus === 'pending' &&
                    String(appItem.applicant?.id) === String(user?._id) && (
                      <p className="muted-text">
                        Own application — another administrator must review this request.
                      </p>
                    )}

                  {appItem.verificationStatus === 'pending' &&
                    String(appItem.applicant?.id) !== String(user?._id) && (
                    <div className="auth-form">
                      <div className="field">
                        <label htmlFor={`reject-${appItem.id}`}>
                          Rejection Reason (required if rejecting)
                        </label>
                        <input
                          id={`reject-${appItem.id}`}
                          type="text"
                          placeholder="e.g. Invalid licence details"
                          value={rejectionReasons[appItem.id] || ''}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({
                              ...prev,
                              [appItem.id]: e.target.value,
                            }))
                          }
                          disabled={busyId === appItem.id}
                        />
                      </div>
                      <div className="action-row">
                        <button
                          type="button"
                          className="primary-button small"
                          onClick={() => handleDecision(appItem.id, 'verified')}
                          disabled={busyId === appItem.id}
                        >
                          Approve Driver
                        </button>
                        <button
                          type="button"
                          className="secondary-button small"
                          onClick={() => handleDecision(appItem.id, 'rejected')}
                          disabled={busyId === appItem.id}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
