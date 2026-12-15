import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole, ROLE_LABELS, ROLES } from '../../utils/constants';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          RideFlow
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!isAuthenticated && (
            <>
              <Link to="/login" className="nav-link">
                Sign In
              </Link>
              <Link to="/register" className="nav-button">
                Register
              </Link>
            </>
          )}

          {isAuthenticated && user && (
            <>
              <Link to={getDashboardPathForRole(user.role)} className="nav-link">
                {ROLE_LABELS[user.role] || user.role} Dashboard
              </Link>
              {user.role === ROLES.RIDER && (
                <Link to="/driver/apply" className="nav-link">
                  Drive with RideFlow
                </Link>
              )}
              <span className="nav-user">{user.name}</span>
              <button
                type="button"
                className="nav-button secondary"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
