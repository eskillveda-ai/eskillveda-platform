import React from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Mail,
  Phone,
  MapPin,
  Heart,
} from 'lucide-react';
import { Badge } from '../ui';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const platformLinks = [
    { name: 'AI School (VidyAI)', path: '/ai-school', badge: 'New' },
    { name: 'AI Tools Suite', path: '/ai-tools' },
    { name: 'AI Resume Builder', path: '/resume-homepage' },
    { name: 'AI Short Reel Studio', path: '/reel-generator' },
    { name: 'AI Mock Interview', path: '/mock-interview' },
  ];

  const exploreLinks = [
    { name: 'Explore Courses', path: '/courses' },
    { name: 'Hiring Platform', path: '/hiring-platform' },
    { name: 'Tech & AI Blogs', path: '/blogs' },
    { name: 'Platform Features', path: '/features' },
    { name: 'Contact Support', path: '/contact' },
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com', name: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com', name: 'Twitter' },
    {
      icon: Linkedin,
      href: 'https://www.linkedin.com/company/eskillveda-edtech-private-limited/',
      name: 'LinkedIn',
    },
    { icon: Instagram, href: 'https://www.instagram.com/eskillveda.ai', name: 'Instagram' },
  ];

  return (
    <footer
      className="w-full mt-auto bg-[var(--color-bg-surface)] border-t border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] transition-colors duration-200"
      id="main-footer"
      role="contentinfo"
    >
      <div className="container-fluid py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* 1. Brand Column */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2.5 select-none inline-flex">
              <img
                src="/logo.png"
                alt="eSkillVeda Logo"
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="flex items-baseline">
                <span className="font-aligarh italic text-2xl sm:text-3xl font-black text-[var(--color-accent)] leading-none">
                  e
                </span>
                <span className="font-platoon text-xl sm:text-2xl font-bold uppercase tracking-tight text-[var(--color-text-primary)] leading-none">
                  SkillVeda
                </span>
              </div>
            </Link>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-muted)] max-w-sm">
              Empowering Northeast schools and learners with next-generation AI education, Socratic tutors, and industry-grade career skills.
            </p>

            <div className="flex items-center gap-3 pt-2">
              {socialLinks.map((item, index) => (
                <a
                  key={index}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  className="h-10 w-10 flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all hover:-translate-y-0.5"
                >
                  <item.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* 2. AI Learning & Tools Column */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--color-text-primary)] m-0">
              AI Learning Suite
            </h4>
            <ul className="flex flex-col gap-2.5 p-0 m-0 list-none text-sm sm:text-[15px]">
              {platformLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    <span>{link.name}</span>
                    {link.badge && (
                      <Badge variant="ai" size="sm">
                        {link.badge}
                      </Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Explore & Company Column */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--color-text-primary)] m-0">
              Explore Platform
            </h4>
            <ul className="flex flex-col gap-2.5 p-0 m-0 list-none text-sm sm:text-[15px]">
              {exploreLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Contact Information Column */}
          <div className="flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--color-text-primary)] m-0">
              Get in Touch
            </h4>
            <div className="flex flex-col gap-3 text-sm sm:text-[15px] text-[var(--color-text-muted)]">
              <div className="flex items-start gap-2.5">
                <MapPin size={18} className="text-[var(--color-primary)] shrink-0 mt-0.5" />
                <span>
                  Ground Floor, Vedant Complex,
                  <br />
                  Sontola, Assam, India
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={18} className="text-[var(--color-primary)] shrink-0" />
                <a
                  href="tel:8792179152"
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  8792179152
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={18} className="text-[var(--color-primary)] shrink-0" />
                <a
                  href="mailto:contact@eskillveda.com"
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  contact@eskillveda.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]/60">
        <div className="container-fluid py-6 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[var(--color-text-muted)]">
          <p className="m-0 text-center sm:text-left">
            © {currentYear} <strong className="text-[var(--color-text-primary)]">eSkillVeda Edtech Private Limited</strong>. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <Link to="/features" className="hover:text-[var(--color-primary)] transition-colors">
              Privacy
            </Link>
            <span>•</span>
            <Link to="/features" className="hover:text-[var(--color-primary)] transition-colors">
              Terms
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-[var(--color-primary)] transition-colors">
              Support
            </Link>
          </div>

          <div className="flex items-center gap-1.5 text-center sm:text-right">
            <span>Made with</span>
            <Heart size={15} className="text-red-500 fill-red-500" />
            <span>for Northeast India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
