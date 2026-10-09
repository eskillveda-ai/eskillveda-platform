import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Sun, 
  Moon, 
  Menu, 
  X, 
  User, 
  LogOut, 
  LayoutDashboard, 
  ChevronDown, 
  ChevronRight, 
  Layers, 
  Cpu, 
  Bot, 
  Atom, 
  FlaskConical, 
  Sparkles 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Button, Badge } from '../ui';
import { cn } from '../../lib/utils';

const courseDomains = [
  {
    id: 'all',
    label: 'All Masterclasses',
    desc: 'Browse complete tech & science curriculum',
    url: '/courses',
    icon: Layers,
    color: 'text-sky-500 bg-sky-500/10'
  },
  {
    id: 'ai',
    label: 'AI & Machine Learning',
    desc: 'Generative AI, LLMs, Computer Vision & Data',
    url: '/courses?domain=ai',
    icon: Cpu,
    color: 'text-indigo-500 bg-indigo-500/10'
  },
  {
    id: 'robotics',
    label: 'Robotics & Automation',
    desc: 'ROS 2, Autonomous Bots & Embedded AI',
    url: '/courses?domain=robotics',
    icon: Bot,
    color: 'text-amber-500 bg-amber-500/10'
  },
  {
    id: 'quantum',
    label: 'Quantum Computing',
    desc: 'Qiskit, Superposition & Quantum Algorithms',
    url: '/courses?domain=quantum',
    icon: Atom,
    color: 'text-purple-500 bg-purple-500/10'
  },
  {
    id: 'life-science',
    label: 'Life Science',
    desc: 'Cosmetics Science Formulation & Clinical Trials (Pharma MNCs)',
    url: '/courses?domain=life-science',
    icon: FlaskConical,
    color: 'text-emerald-500 bg-emerald-500/10',
    badge: 'NEW'
  }
];

const Navbar = ({ toggleTheme, theme }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesDropdownOpen, setCoursesDropdownOpen] = useState(false);
  const [mobileCoursesExpanded, setMobileCoursesExpanded] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navLinks = [
    { label: 'Home', url: '/' },
    { label: 'AI School', url: '/ai-school', badge: 'VidyAI', badgeVariant: 'ai' },
    { label: 'Courses', url: '/courses', hasDropdown: true },
    { label: 'Mentors', url: '/book-mentor', badge: '1:1', badgeVariant: 'pro' },
    { label: 'Hiring Platform', url: '/hiring-platform', badge: 'PRO', badgeVariant: 'pro' },
    { label: 'AI Tools', url: '/ai-tools', badgeVariant: 'default' },
    { label: 'Blogs', url: '/blogs' },
    { label: 'Contact', url: '/contact' },
  ];

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle ESC key and body scroll lock for mobile drawer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };

    if (mobileMenuOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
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

  const [isScrolled, setIsScrolled] = useState(false);

  // Detect scroll to transition from transparent to subtle blurred header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActiveRoute = (url) => {
    if (url === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(url);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300',
        isScrolled
          ? 'bg-[var(--color-bg-canvas)]/85 backdrop-blur-md border-b border-[var(--color-border-subtle)]/60 shadow-xs'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <nav
        className="container-fluid h-15 sm:h-16 flex items-center justify-between"
        role="navigation"
        aria-label="Main Navigation"
      >
        {/* Brand Logo & Name */}
        <Link
          to="/"
          className="flex items-center gap-2.5 select-none focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] rounded-[var(--radius-sm)]"
          aria-label="eSkillVeda Home"
        >
          <img
            src="/logo.png"
            alt="eSkillVeda Logo"
            className="h-8 w-8 sm:h-8.5 sm:w-8.5 object-contain drop-shadow-xs"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="flex items-baseline">
            <span className="font-aligarh italic text-xl sm:text-2xl font-black text-[var(--color-accent)] leading-none">
              e
            </span>
            <span className="font-platoon text-lg sm:text-xl font-bold uppercase tracking-tight text-[var(--color-text-primary)] leading-none">
              SkillVeda
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
          {navLinks.map((link) => {
            const active = isActiveRoute(link.url);
            if (link.hasDropdown) {
              return (
                <div
                  key={link.url}
                  className="relative shrink-0"
                  onMouseEnter={() => setCoursesDropdownOpen(true)}
                  onMouseLeave={() => setCoursesDropdownOpen(false)}
                >
                  <Link
                    to={link.url}
                    onClick={() => setCoursesDropdownOpen(false)}
                    className={cn(
                      'relative px-2.5 xl:px-3 py-1.5 text-xs xl:text-[13.5px] font-medium rounded-[var(--radius-md)] transition-colors inline-flex items-center gap-1 justify-center whitespace-nowrap shrink-0 select-none',
                      active
                        ? 'text-[var(--color-primary)] font-semibold bg-[var(--color-primary-subtle)] dark:text-sky-300 dark:bg-sky-500/20'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)] dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
                    )}
                  >
                    <span className="whitespace-nowrap">{link.label}</span>
                    <ChevronDown
                      size={13}
                      className={cn(
                        'transition-transform duration-200 text-[var(--color-text-muted)]',
                        coursesDropdownOpen && 'rotate-180 text-[var(--color-primary)]'
                      )}
                    />
                  </Link>

                  {/* Dropdown Menu */}
                  {coursesDropdownOpen && (
                    <div 
                      className="absolute top-full left-0 mt-1 w-84 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-xl p-2 z-50 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150"
                    >
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center justify-between border-b border-[var(--color-border-subtle)] mb-1">
                        <span>Select Learning Domain</span>
                        <Sparkles size={12} className="text-[var(--color-accent)]" />
                      </div>

                      <div className="flex flex-col gap-1">
                        {courseDomains.map((dom) => {
                          const IconComp = dom.icon;
                          return (
                            <Link
                              key={dom.id}
                              to={dom.url}
                              onClick={() => setCoursesDropdownOpen(false)}
                              className="flex items-start gap-3 p-2.5 rounded-[var(--radius-md)] hover:bg-[var(--color-bg-elevated)] transition-colors group/item"
                            >
                              <div className={cn('p-2 rounded-lg shrink-0 mt-0.5', dom.color)}>
                                <IconComp size={16} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-[var(--color-text-primary)] group-hover/item:text-[var(--color-primary)] transition-colors truncate">
                                    {dom.label}
                                  </span>
                                  {dom.badge && (
                                    <span className="px-1.5 py-0.2 text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 rounded-full">
                                      {dom.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[var(--color-text-muted)] leading-tight truncate mt-0.5">
                                  {dom.desc}
                                </p>
                              </div>
                              <ChevronRight size={13} className="text-[var(--color-text-muted)] opacity-0 group-hover/item:opacity-100 transition-opacity self-center shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.url}
                to={link.url}
                className={cn(
                  'relative px-2.5 xl:px-3 py-1.5 text-xs xl:text-[13.5px] font-medium rounded-[var(--radius-md)] transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 select-none',
                  active
                    ? 'text-[var(--color-primary)] font-semibold bg-[var(--color-primary-subtle)] dark:text-sky-300 dark:bg-sky-500/20'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)] dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
                )}
              >
                <span className="whitespace-nowrap">{link.label}</span>
                {link.badge && (
                  <span
                    className={cn(
                      'absolute -top-1 -right-0.5 px-1 py-[0.5px] text-[8px] xl:text-[8.5px] font-black uppercase tracking-wider rounded-full shadow-xs leading-none pointer-events-none select-none whitespace-nowrap',
                      link.badgeVariant === 'ai'
                        ? 'bg-gradient-to-r from-[#0c53a0] to-[#0284c7] text-white border border-sky-300/40 shadow-[0_1px_4px_rgba(12,83,160,0.35)]'
                        : link.badgeVariant === 'pro'
                        ? 'bg-gradient-to-r from-[#fcd00f] to-[#e6bd05] text-slate-950 border border-amber-300/60 shadow-[0_1px_4px_rgba(252,208,15,0.4)]'
                        : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    )}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Navbar Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="h-9 w-9 flex items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] shrink-0"
            aria-label={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
          >
            {theme === 'light' ? (
              <Moon size={18} className="text-slate-700" />
            ) : (
              <Sun size={18} className="text-amber-400" />
            )}
          </button>

          {/* Desktop Auth */}
          <div className="hidden sm:flex items-center gap-1.5 xl:gap-2 shrink-0">
            {isAuthenticated && (user?.role === 'mentor' || user?.email?.toLowerCase().includes('mentor')) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/mentor-studio')}
                className="inline-flex border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10 font-bold whitespace-nowrap text-xs"
                leftIcon={<Sparkles size={13} />}
              >
                Mentor Studio
              </Button>
            )}
            {isAuthenticated ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/dashboard')}
                leftIcon={<User size={15} />}
                className="whitespace-nowrap text-xs"
              >
                {user?.name ? user.name.split(' ')[0] : 'Account'}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/auth')}
                className="whitespace-nowrap text-xs"
              >
                Login / Register
              </Button>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden h-9 w-9 flex items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-[var(--color-bg-overlay)] backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-out Drawer */}
      <aside
        className={cn(
          'fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[var(--color-bg-surface)] border-l border-[var(--color-border-subtle)] z-50 p-6 flex flex-col gap-6 lg:hidden transition-transform duration-200 ease-out shadow-2xl',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-label="Mobile Navigation Drawer"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border-subtle)]">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2"
          >
            <img src="/logo.png" alt="Logo" className="h-7 w-7 object-contain" />
            <span className="font-bold text-lg text-[var(--color-text-primary)]">
              eSkillVeda
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] cursor-pointer"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <div className="flex flex-col gap-1 overflow-y-auto flex-1">
          {navLinks.map((link) => {
            const active = isActiveRoute(link.url);
            if (link.hasDropdown) {
              return (
                <div key={link.url} className="flex flex-col">
                  <div className="flex items-center justify-between min-h-[48px] rounded-[var(--radius-md)]">
                    <button
                      type="button"
                      onClick={() => handleMobileNavClick(link.url)}
                      className={cn(
                        'flex-1 text-left px-4 py-3 text-sm font-medium transition-colors',
                        active
                          ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold dark:bg-sky-500/20 dark:text-sky-300'
                          : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] dark:text-slate-200 dark:hover:bg-slate-800'
                      )}
                    >
                      <span>{link.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileCoursesExpanded(!mobileCoursesExpanded)}
                      className="px-3 py-3 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                      aria-label="Toggle domains submenu"
                    >
                      <ChevronDown
                        size={16}
                        className={cn(
                          'transition-transform duration-200',
                          mobileCoursesExpanded && 'rotate-180'
                        )}
                      />
                    </button>
                  </div>

                  {mobileCoursesExpanded && (
                    <div className="pl-3 pr-1 py-1 flex flex-col gap-1 border-l-2 border-[var(--color-primary)]/40 ml-4 mb-1">
                      {courseDomains.map((dom) => {
                        const IconComp = dom.icon;
                        return (
                          <button
                            key={dom.id}
                            type="button"
                            onClick={() => handleMobileNavClick(dom.url)}
                            className="text-left px-3 py-2 rounded-[var(--radius-md)] text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-between cursor-pointer"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <IconComp size={14} className="text-[var(--color-primary)] shrink-0" />
                              <span className="truncate font-medium">{dom.label}</span>
                            </div>
                            {dom.badge && (
                              <span className="px-1.5 py-0.2 text-[8px] font-bold bg-emerald-500/20 text-emerald-500 rounded-full">
                                {dom.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={link.url}
                type="button"
                onClick={() => handleMobileNavClick(link.url)}
                className={cn(
                  'w-full text-left px-4 py-3 min-h-[48px] rounded-[var(--radius-md)] text-sm font-medium flex items-center justify-between transition-colors',
                  active
                    ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold dark:bg-sky-500/20 dark:text-sky-300'
                    : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] dark:text-slate-200 dark:hover:bg-slate-800'
                )}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span
                    className={cn(
                      'px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full shadow-xs',
                      link.badgeVariant === 'ai'
                        ? 'bg-gradient-to-r from-[#0c53a0] to-[#0284c7] text-white border border-sky-300/40'
                        : link.badgeVariant === 'pro'
                        ? 'bg-gradient-to-r from-[#fcd00f] to-[#e6bd05] text-slate-950 border border-amber-300/60'
                        : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    )}
                  >
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Drawer Auth & Profile */}
        <div className="pt-4 border-t border-[var(--color-border-subtle)] flex flex-col gap-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 px-2 py-1 text-sm text-[var(--color-text-secondary)]">
                <User size={18} className="text-[var(--color-primary)]" />
                <span className="truncate font-medium">{user?.name || user?.email}</span>
              </div>
              <Button
                variant="secondary"
                className="w-full justify-start gap-2"
                onClick={() => handleMobileNavClick('/dashboard')}
                leftIcon={<LayoutDashboard size={16} />}
              >
                Dashboard
              </Button>
              {(user?.role === 'mentor' || user?.email?.toLowerCase().includes('mentor')) && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 border-[var(--color-accent)] text-[var(--color-accent)]"
                  onClick={() => handleMobileNavClick('/mentor-studio')}
                  leftIcon={<Sparkles size={16} />}
                >
                  Mentor Studio
                </Button>
              )}
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 text-[var(--color-error)] hover:text-red-700"
                onClick={handleLogout}
                leftIcon={<LogOut size={16} />}
              >
                Logout
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              className="w-full"
              onClick={() => handleMobileNavClick('/auth')}
            >
              Login / Register
            </Button>
          )}
        </div>
      </aside>
    </header>
  );
};

export default Navbar;