import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, User, Sparkles, Flame } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import './Navbar.css';

const Navbar = ({ toggleTheme, theme }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navLinks = [
    { label: 'Home', url: '/' },
    { label: 'Courses', url: '/courses' },
    { label: 'Hiring Platform', url: '/hiring-platform', badge: 'PRO' },
    { label: 'AI Tools', url: '/ai-tools', badge: 'AI' },
    { label: 'Blogs', url: '/blogs' },
    { label: 'Contact', url: '/contact' }
  ];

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
      {/* Brand Logo - Clickable Link with larger, distinct logo */}
      <Link to="/" className="navbar-brand-link" aria-label="eSkillVeda Home">
        <div className="navbar-brand-container">
          <img 
            src="/logo.png" 
            alt="eSkillVeda Logo" 
            className="navbar-brand-img"
          />
          <div className="navbar-brand-text-group">
            <span className="navbar-brand-e">e</span>
            <span className="navbar-brand-skillveda" style={{ color: theme === 'dark' ? '#ffffff' : '#0c53a0' }}>
              SkillVeda
            </span>
          </div>
        </div>
      </Link>

      {/* Desktop Navigation Links with Active State & Badges */}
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
                <span className={`nav-link-badge ${link.badge.toLowerCase()}`}>
                  {link.badge === 'AI' && <Sparkles size={10} />}
                  {link.badge === 'PRO' && <Flame size={10} />}
                  <span>{link.badge}</span>
                </span>
              )}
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
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Desktop Auth CTA */}
        <div className="desktop-auth">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="profile-icon-btn"
              title={`Dashboard (${user?.name || user?.email})`}
            >
              <User size={18} />
              <span className="profile-name-snippet">{user?.name ? user.name.split(' ')[0] : 'Account'}</span>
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
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Backdrop Overlay */}
      {mobileMenuOpen && (
        <div 
          className={`mobile-overlay ${mobileMenuOpen ? 'active' : ''}`}
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Slide-out Drawer */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-header">
          <div className="navbar-brand-container">
            <img src="/logo.png" alt="eSkillVeda Logo" className="navbar-brand-img" style={{ height: '2rem', width: '2rem' }} />
            <div className="navbar-brand-text-group">
              <span className="navbar-brand-e">e</span>
              <span className="navbar-brand-skillveda">SkillVeda</span>
            </div>
          </div>
          <button onClick={closeMobileMenu} className="mobile-close-btn" aria-label="Close Menu">
            <X size={22} />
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
                  <span className={`nav-link-badge ${link.badge.toLowerCase()}`}>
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
                  className="mobile-dashboard-btn"
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="mobile-logout-btn"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => handleMobileNavClick('/auth')}
                className="mobile-login-btn"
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