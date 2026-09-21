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
    Sparkles,
    ArrowUpRight
} from 'lucide-react';
import './Footer.css';

const Footer = ({ theme }) => {
    const currentYear = new Date().getFullYear();

    const platformLinks = [
        { name: 'AI School (VidyAI)', path: '/ai-school', badge: 'New' },
        { name: 'AI Tools Suite', path: '/tools' },
        { name: 'AI Resume Builder', path: '/resume-homepage' },
        { name: 'AI Short Reel Studio', path: '/reel-generator' },
        { name: 'AI Mock Interview', path: '/mock-interview' }
    ];

    const exploreLinks = [
        { name: 'Explore Courses', path: '/courses' },
        { name: 'Hiring Platform', path: '/hiring-platform' },
        { name: 'Tech & AI Blogs', path: '/blogs' },
        { name: 'Platform Features', path: '/features' },
        { name: 'Contact Support', path: '/contact' }
    ];

    const socialLinks = [
        { icon: Facebook, href: 'https://facebook.com', name: 'Facebook' },
        { icon: Twitter, href: 'https://twitter.com', name: 'Twitter' },
        { icon: Linkedin, href: 'https://www.linkedin.com/company/eskillveda-edtech-private-limited/', name: 'LinkedIn' },
        { icon: Instagram, href: 'https://www.instagram.com/eskillveda.ai', name: 'Instagram' }
    ];

    return (
        <footer className={`footer ${theme || 'dark'}`} id="main-footer">
            <div className="footer-content">
                {/* 1. Brand Column */}
                <div className="company-info">
                    <Link to="/" className="footer-logo">
                        <img 
                            src="/logo.png" 
                            alt="eSkillVeda Logo" 
                            className="footer-logo-img"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                        <div className="footer-brand-title">
                            <span className="font-aligarh italic text-es-yellow leading-tight">e</span>
                            <span className="font-platoon text-es-white leading-tight uppercase">SkillVeda</span>
                        </div>
                    </Link>

                    <p className="company-description">
                        Empowering Northeast schools and learners with next-gen AI education, Socratic tutors, and industry-grade skill development.
                    </p>

                    <div className="social-links">
                        {socialLinks.map((link, index) => (
                            <a
                                key={index}
                                href={link.href}
                                className="social-link"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={link.name}
                                title={link.name}
                            >
                                <link.icon size={16} />
                            </a>
                        ))}
                    </div>
                </div>

                {/* 2. AI Learning & Tools Column */}
                <div className="footer-section">
                    <h4>AI Learning Suite</h4>
                    <ul className="footer-links">
                        {platformLinks.map((link, index) => (
                            <li key={index}>
                                <Link to={link.path}>
                                    <span>{link.name}</span>
                                    {link.badge && <span className="footer-badge">{link.badge}</span>}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* 3. Explore & Company Column */}
                <div className="footer-section">
                    <h4>Explore Platform</h4>
                    <ul className="footer-links">
                        {exploreLinks.map((link, index) => (
                            <li key={index}>
                                <Link to={link.path}>
                                    <span>{link.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* 4. Contact Information Column */}
                <div className="contact-info">
                    <h4>Get in Touch</h4>
                    <div className="contact-items">
                        <div className="contact-item">
                            <MapPin size={16} className="contact-icon" />
                            <span>
                                Ground Floor, Vedant Complex<br />
                                Sontola, Assam, India
                            </span>
                        </div>
                        <div className="contact-item">
                            <Phone size={16} className="contact-icon" />
                            <a href="tel:8792179152">8792179152</a>
                        </div>
                        <div className="contact-item">
                            <Mail size={16} className="contact-icon" />
                            <a href="mailto:contact@eskillveda.com">contact@eskillveda.com</a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Standard Footer Bottom Bar */}
            <div className="footer-bottom">
                <div className="footer-bottom-content">
                    <div className="copyright">
                        <p>
                            © {currentYear} <strong>eSkillVeda Edtech Private Limited</strong>. All rights reserved.
                        </p>
                    </div>
                    <div className="footer-bottom-links">
                        <Link to="/features">Privacy</Link>
                        <span>•</span>
                        <Link to="/features">Terms</Link>
                        <span>•</span>
                        <Link to="/contact">Support</Link>
                    </div>
                    <div className="made-with-love">
                        <span>Made with</span>
                        <Heart size={14} />
                        <span>for Northeast India</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
