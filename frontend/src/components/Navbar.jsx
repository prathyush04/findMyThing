import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Search, Menu, X } from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-header">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <Search size={24} />
          FindMyThing
        </Link>
        <div className="flex items-center gap-3">
          {user && (
            <div className="mobile-only-notification">
              <NotificationsDropdown />
            </div>
          )}
          <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      <div className={`navbar-nav ${isMenuOpen ? 'active' : ''}`}>
        <Link to="/" className="nav-link" onClick={closeMenu}>Home</Link>
        {user ? (
          <>
            <div className="desktop-only-notification">
              <NotificationsDropdown />
            </div>
            <Link to="/report" className="nav-link" onClick={closeMenu}>Report Item</Link>
            {user.role === 'Admin' && (
              <Link to="/admin" className="nav-link" onClick={closeMenu}>Admin Dashboard</Link>
            )}
            <span className="nav-link" style={{ opacity: 0.8 }}>Welcome, {user.username}</span>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link" onClick={closeMenu}>Login</Link>
            <Link to="/register" className="btn btn-light" style={{ padding: '0.4rem 1.2rem', marginLeft: '0.5rem' }} onClick={closeMenu}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

