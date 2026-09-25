import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import ScrollToTop from '../ScrolltoTop';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';

export const AppShell = ({ children, className }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  // Paths that should not display the footer
  const noFooterPaths = ['/auth', '/dashboard', '/resume-builder', '/ai-school', '/vidyai'];
  const shouldShowFooter = !noFooterPaths.some((path) => location.pathname.startsWith(path));

  return (
    <div
      className={cn(
        'min-h-dvh flex flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] w-full overflow-x-clip transition-colors duration-200',
        className
      )}
    >
      <ScrollToTop />
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-1 w-full flex flex-col overflow-x-clip">
        {children}
      </main>
      {shouldShowFooter && <Footer theme={theme} />}
    </div>
  );
};

export default AppShell;
