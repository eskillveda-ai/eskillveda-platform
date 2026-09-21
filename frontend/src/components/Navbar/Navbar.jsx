import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import './Navbar.css';

const Navbar = ({ toggleTheme, theme }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navLinks = [
    { label: 'Home', url: '/' },
    { label: 'AI School', url: '/ai-school', badge: 'VidyAI' },
    { label: 'Courses', url: '/courses' },
    { label: 'Hiring Platform', url: '/hiring-platform', badge: 'PRO' },
    { label: 'AI Tools', url: '/ai-tools', badge: 'AI' },
    { label: 'Blogs', url: '/blogs' },
    { label: 'Contact', url: '/contact' }
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };

    if (mobileMenuOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.classList.add('mobile-menu-open');
    } else {
      document.body.classList.remove('mobile-menu-open');
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('mobile-menu-open');
    };
  }, [mobileMenuOpen]);

  const handleMobileNavClick = (url) => {
    setMobileMenuOpen(false);
    navigate(url);
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const isActiveRoute = (url) => {
    if (url === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(url);
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main Navigation">
      {/* Brand Logo & Name */}
      <Link to="/" className="navbar-brand" aria-label="eSkillVeda Home">
        <img 
          src="/logo.png" 
          alt="eSkillVeda Logo" 
          className="brand-logo-img"
        />
        <div className="brand-text-wrap">
          <span className="brand-e">e</span>
          <span className="brand-name">SkillVeda</span>
        </div>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="desktop-nav">
        {navLinks.map((link) => {
          const active = isActiveRoute(link.url);
          return (
            <Link 
              key={link.url} 
              to={link.url} 
              className={`nav-link ${active ? 'active' : ''}`}
            >
              <span>{link.label}</span>
              {link.badge && (
                <span className={`nav-badge ${link.badge.toLowerCase()}`}>
                  {link.badge}
                </span>
              )}
              {active && <span className="nav-active-bar" />}
            </Link>
          );
        })}
      </div>

      {/* Right Navbar Actions */}
      <div className="navbar-actions">
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme} 
          className="theme-toggle-btn"
          aria-label={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
          title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        {/* Desktop Auth */}
        <div className="desktop-auth">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="profile-btn"
              title={`Dashboard (${user?.name || user?.email})`}
            >
              <User size={16} />
              <span className="profile-name">{user?.name ? user.name.split(' ')[0] : 'Account'}</span>
            </button>
          ) : (
            <button onClick={() => navigate('/auth')} className="login-btn">
              Login / Register
            </button>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={toggleMobileMenu}
          className="mobile-menu-btn"
          aria-label="Toggle mobile navigation menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="mobile-overlay"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Slide-out Drawer */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-header">
          <Link to="/" onClick={closeMobileMenu} className="navbar-brand">
            <img src="/logo.png" alt="eSkillVeda Logo" className="brand-logo-img" style={{ height: '28px', width: '28px' }} />
            <div className="brand-text-wrap">
              <span className="brand-e">e</span>
              <span className="brand-name">SkillVeda</span>
            </div>
          </Link>
          <button onClick={closeMobileMenu} className="mobile-close-btn" aria-label="Close Menu">
            <X size={20} />
          </button>
        </div>

        {/* Mobile Nav Links */}
        <div className="mobile-nav-links">
          {navLinks.map((link) => {
            const active = isActiveRoute(link.url);
            return (
              <button
                key={link.url}
                onClick={() => handleMobileNavClick(link.url)}
                className={`mobile-nav-link ${active ? 'active' : ''}`}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className={`nav-badge ${link.badge.toLowerCase()}`}>
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Mobile Auth Actions */}
        <div className="mobile-auth">
          {isAuthenticated && (
            <div className="mobile-user-info">
              <User size={16} />
              <span>{user?.name || user?.email}</span>
            </div>
          )}
          
          <div className="mobile-auth-buttons">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => handleMobileNavClick('/dashboard')}
                  className="mobile-btn-primary"
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="mobile-btn-danger"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => handleMobileNavClick('/auth')}
                className="mobile-btn-primary"
              >
                Login / Register
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;