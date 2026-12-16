import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, getHealthStatus } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole, ROLE_LABELS, ROLES } from '../../utils/constants';
import { IndiaMobilityMap } from '../../components/common/IndiaMobilityMap';
import {
  BikeIllustration,
  BusIllustration,
  CabIllustration,
} from '../../components/common/TransportIllustrations';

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

  const canBookRide = isAuthenticated && user?.role === ROLES.RIDER;

  return (
    <main className="rf-landing">
      {/* Hero Section with Indian Map Preview */}
      <section className="rf-hero-section">
        <div className="rf-container rf-hero-grid">
          <div className="rf-hero-copy">
            <span className="rf-hero-badge">Indian City &amp; Intercity Mobility</span>
            <h1 className="rf-hero-title">
              Every Journey, <span className="rf-hero-title-highlight">One Flow.</span>
            </h1>
            <p className="rf-hero-desc">
              Book quick bike rides, everyday city cabs, and intercity bus seats across India —
              all inside one simple, dependable transportation platform.
            </p>

            <div className="rf-mode-pills" aria-label="Available RideFlow modes">
              <span className="rf-mode-pill rf-mode-pill--bike">Bike Rides</span>
              <span className="rf-mode-pill rf-mode-pill--cab">Cab Rides</span>
              <span className="rf-mode-pill rf-mode-pill--bus">Bus Reservations</span>
            </div>

            {/* Illustrative Pickup -> Destination Preview Strip */}
            <div className="rf-preview-strip" aria-label="Illustrative sample route preview">
              <div className="rf-preview-stop">
                <small>Sample Pickup</small>
                <strong>Nellore</strong>
              </div>
              <span className="rf-preview-arrow" aria-hidden="true">
                &#8594;
              </span>
              <div className="rf-preview-stop">
                <small>Sample Destination</small>
                <strong>Chennai</strong>
              </div>
            </div>

            <div className="rf-hero-actions">
              {isAuthenticated && user ? (
                <>
                  <Link to={getDashboardPathForRole(user.role)} className="primary-button">
                    Open {ROLE_LABELS[user.role] || user.role} Dashboard
                  </Link>
                  <Link to="/buses" className="secondary-button">
                    Search Buses
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="primary-button">
                    Create Account
                  </Link>
                  <Link to="/login" className="secondary-button">
                    Sign In
                  </Link>
                  <Link to="/buses" className="secondary-button">
                    Explore Bus Routes
                  </Link>
                </>
              )}
            </div>
          </div>

          <IndiaMobilityMap />
        </div>
      </section>

      {/* Three Transportation Modes: Bike + Cab + Bus */}
      <section className="rf-section">
        <div className="rf-container">
          <div className="rf-section-head">
            <span className="eyebrow">Bike + Cab + Bus = RideFlow</span>
            <h2>Three Ways to Move Across Town and State</h2>
            <p className="muted-text">
              Whether you need a quick solo commute or a reserved intercity coach seat, pick the
              mode built for your trip.
            </p>
          </div>

          <div className="rf-services-grid">
            <article className="rf-service-card rf-service-card--bike">
              <div className="rf-service-card-top">
                <BikeIllustration size={56} />
                <span className="rf-service-badge rf-service-badge--bike">Bike</span>
              </div>
              <h3>Fast City Bike Rides</h3>
              <p className="muted-text">
                Beat busy Indian traffic for solo commutes, metro connectors, and affordable short
                hops with transparent fare estimates.
              </p>
              <Link
                to={canBookRide ? '/rider' : isAuthenticated ? getDashboardPathForRole(user?.role) : '/register'}
                className="rf-service-cta"
              >
                {canBookRide ? 'Book a Bike Ride →' : 'Get Started with Bike →'}
              </Link>
            </article>

            <article className="rf-service-card rf-service-card--cab">
              <div className="rf-service-card-top">
                <CabIllustration size={56} />
                <span className="rf-service-badge rf-service-badge--cab">Cab</span>
              </div>
              <h3>Comfortable Everyday Cabs</h3>
              <p className="muted-text">
                Point-to-point city cars and autos for family errands, station drops, and airport
                transfers with live trip tracking.
              </p>
              <Link
                to={canBookRide ? '/rider' : isAuthenticated ? getDashboardPathForRole(user?.role) : '/register'}
                className="rf-service-cta"
              >
                {canBookRide ? 'Book a Cab Ride →' : 'Book Local Cabs →'}
              </Link>
            </article>

            <article className="rf-service-card rf-service-card--bus">
              <div className="rf-service-card-top">
                <BusIllustration size={56} />
                <span className="rf-service-badge rf-service-badge--bus">Bus</span>
              </div>
              <h3>Reserved Intercity Buses</h3>
              <p className="muted-text">
                Search city pairs, inspect real-time seat layouts, hold your seats for 5 minutes,
                and confirm tickets securely.
              </p>
              <Link to="/buses" className="rf-service-cta">
                Search Bus Schedules &#8594;
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Live Backend Connection Diagnostics Strip */}
      <section className="rf-platform-strip">
        <div className="rf-container">
          <div className="rf-health-card" aria-live="polite">
            <div className="health-header">
              <div>
                <span className="eyebrow">System Health</span>
                <h3>Platform Connectivity Status</h3>
              </div>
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
        </div>
      </section>
    </main>
  );
}
