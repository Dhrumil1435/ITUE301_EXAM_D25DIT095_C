import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MediSlotLogo from './MediSlotLogo';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  const displayName = user?.name || user?.email || 'User';
  const initials = displayName
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-appointments' : '/'} className="brand-link">
          <MediSlotLogo size={38} showTagline />
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token ? (
            <>
              <Link to="/" className={isActive('/')}>
                Portal Login
              </Link>
              <span className="nav-status-pill">
                <span className="status-dot" />
                OPD Open · 09:00–12:30
              </span>
            </>
          ) : (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className={isActive('/doctor')}>
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <div className="user-chip">
              <span className="user-avatar" aria-hidden="true">
                {initials || 'MS'}
              </span>
              <span className="user-meta">
                <span className="user-name">{displayName}</span>
                {role && <span className="role-tag">{role}</span>}
              </span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
