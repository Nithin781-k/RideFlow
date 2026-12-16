import { Link } from 'react-router-dom';
import { RideFlowLogo } from '../../components/common/RideFlowLogo';
import { IndiaMobilityMap } from '../../components/common/IndiaMobilityMap';

export function LoginTypeSelectionPage() {
  return (
    <main className="rf-auth-page">
      <div className="rf-auth-shell">
        <aside className="rf-auth-showcase" aria-label="RideFlow portal information">
          <div className="rf-auth-showcase-head">
            <RideFlowLogo variant="full" size="md" />
            <h2>Choose the portal built for your RideFlow account</h2>
            <p className="muted-text">
              Riders, Drivers, and Bus Operators sign in through User Login. Administrators sign
              in through the dedicated Admin Login portal.
            </p>
          </div>

          <IndiaMobilityMap compact />

          <ul className="rf-auth-highlights">
            <li>
              <span className="rf-check-badge" aria-hidden="true">
                &#10003;
              </span>
              <span>Your account permissions are verified securely on the RideFlow server</span>
            </li>
            <li>
              <span className="rf-check-badge" aria-hidden="true">
                &#10003;
              </span>
              <span>One User Login portal automatically opens your Rider, Driver, or Operator dashboard</span>
            </li>
          </ul>
        </aside>

        <section className="rf-auth-card" aria-labelledby="login-select-heading">
          <div className="rf-back-row">
            <Link to="/" className="secondary-button small">
              &larr; Back to Home
            </Link>
          </div>

          <div>
            <span className="eyebrow">RideFlow Sign In</span>
            <h1 id="login-select-heading">How would you like to log in?</h1>
            <p className="muted-text">
              Select your login portal below to continue to RideFlow.
            </p>
          </div>

          <div className="rf-login-options" role="group" aria-label="Login type options">
            <Link to="/login/user" className="rf-login-option rf-login-option--user">
              <div className="rf-login-option-top">
                <span className="rf-mode-pill rf-mode-pill--bike">Rider &bull; Driver &bull; Operator</span>
                <span className="rf-login-option-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </div>
              <h2>User Login</h2>
              <p className="muted-text">
                For Rider, Driver and Bus Operator accounts.
              </p>
              <span className="rf-login-option-cta">Continue to User Login</span>
            </Link>

            <Link to="/login/admin" className="rf-login-option rf-login-option--admin">
              <div className="rf-login-option-top">
                <span className="rf-mode-pill rf-mode-pill--cab">Restricted Portal</span>
                <span className="rf-login-option-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </div>
              <h2>Admin Login</h2>
              <p className="muted-text">
                For existing Admin accounts only.
              </p>
              <span className="rf-login-option-cta">Continue to Admin Login</span>
            </Link>
          </div>

          <div className="rf-role-note">
            Public registration creates a Rider account only. Drivers and Bus Operators submit
            verification applications after signing in. Admin accounts cannot be registered
            publicly.
          </div>

          <div className="rf-auth-links">
            <p className="auth-footer">
              New to RideFlow? <Link to="/register">Create a rider account</Link>
            </p>
            <p className="auth-footer">
              Looking for bus routes? <Link to="/buses">Browse public schedules</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
