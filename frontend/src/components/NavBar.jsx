import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-appointments' : '/'} className="brand-link">
          MediSlot
        </Link>
      </div>
      <div className="navbar-links">
        {token && (
          <Link to="/book" className="nav-link">
            Book Appointment
          </Link>
        )}
        {token && (
          <Link to="/my-appointments" className="nav-link">
            My Appointments
          </Link>
        )}
        {token && role === 'doctor' && (
          <Link to="/doctor" className="nav-link">
            Doctor Panel
          </Link>
        )}
        {token && (
          <span className="role-pill">{role}</span>
        )}
        {token ? (
          <button type="button" onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        ) : (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
