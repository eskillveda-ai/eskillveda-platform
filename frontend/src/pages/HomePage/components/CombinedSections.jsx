import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Calendar, BookOpen, BrainCircuit, Target, Users, Award, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

const CombinedSections = () => {
    const navigate = useNavigate();

    const learningPillars = [
        {
            title: "Career-Focused Roadmaps", 
            description: "Follow curated learning trajectories built with verified industry syllabi and real job requirements.",
            icon: Target,
            badge: "Job Ready",
            actionText: "Explore Paths",
            onClick: () => navigate('/courses'),
        },
        {
            title: "Real-World Capstone Projects",
            description: "Build deployable full-stack systems, AI agents, and production architectures with mentor code reviews.",
            icon: BookOpen,
            badge: "Hands-on",
            actionText: "View Projects",
            onClick: () => navigate('/courses'),
        },
        {
            title: "Globally Recognized Certificates",
            description: "Earn cryptographic, shareable credentials for your LinkedIn profile and resume upon mastery.",
            icon: Award,
            badge: "Verified",
            actionText: "Learn More",
            onClick: () => navigate('/courses'),
        },
    ];

    const communityHighlights = [
        {
            title: "Peer-to-Peer Cohort Groups",
            description: "Collaborate in real-time study spaces with thousands of active tech learners across India.",
            icon: Users,
            badge: "Live Community",
            actionText: "Join Groups",
            onClick: () => navigate('/community'),
        },
        {
            title: "Expert Q&A & Technical Forums",
            description: "Get prompt unblocking and architectural feedback directly from senior engineers and peers.",
            icon: MessageSquare,
            badge: "24/7 Support",
            actionText: "Browse Forums",
            onClick: () => navigate('/community'),
        },
        {
            title: "1:1 Live Mock & Mentorship",
            description: "Book customized resume reviews, technical mock interviews, and career navigation sessions.",
            icon: Calendar,
            badge: "1:1 Sessions",
            actionText: "Book Mentor",
            onClick: () => navigate('/contact'),
        },
    ];

    return (
        <section className="ott-ecosystem-section" aria-label="Learning Ecosystem & Community">
            <div className="ott-ecosystem-header" style={{ padding: '0 4%', marginBottom: '1.25rem' }}>
                <div className="ott-section-title-wrap">
                    <span className="ott-section-subtitle">Comprehensive Ecosystem</span>
                    <h2 className="ott-section-title">
                        <ShieldCheck size={24} color="#fbb03b" />
                        Premium Learning Experience & Thriving Tech Community
                    </h2>
                </div>
            </div>

            <div className="ott-ecosystem-grid-container" style={{ padding: '0 4%' }}>
                {/* Column 1: Learning Excellence */}
                <div className="ott-ecosystem-column">
                    <div className="ott-ecosystem-col-header">
                        <Sparkles size={16} color="#3b82f6" />
                        <h3>Smart Learning Experience</h3>
                    </div>

                    <div className="ott-ecosystem-list">
                        {learningPillars.map((item, idx) => {
                            const IconComponent = item.icon;
                            return (
                                <div 
                                    key={idx} 
                                    className="ott-ecosystem-item"
                                    onClick={item.onClick}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.onClick(); } }}
                                >
                                    <div className="ott-ecosystem-icon-wrap" style={{ color: '#3b82f6', background: 'rgba(59, 130, 246, 0.12)' }}>
                                        <IconComponent size={20} />
                                    </div>
                                    <div className="ott-ecosystem-text">
                                        <div className="ott-ecosystem-item-title-row">
                                            <h4>{item.title}</h4>
                                            <span className="ott-ecosystem-badge">{item.badge}</span>
                                        </div>
                                        <p>{item.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Column 2: Career & Community */}
                <div className="ott-ecosystem-column">
                    <div className="ott-ecosystem-col-header">
                        <Users size={16} color="#fbb03b" />
                        <h3>Career-First Community</h3>
                    </div>

                    <div className="ott-ecosystem-list">
                        {communityHighlights.map((item, idx) => {
                            const IconComponent = item.icon;
                            return (
                                <div 
                                    key={idx} 
                                    className="ott-ecosystem-item"
                                    onClick={item.onClick}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.onClick(); } }}
                                >
                                    <div className="ott-ecosystem-icon-wrap" style={{ color: '#fbb03b', background: 'rgba(251, 176, 59, 0.12)' }}>
                                        <IconComponent size={20} />
                                    </div>
                                    <div className="ott-ecosystem-text">
                                        <div className="ott-ecosystem-item-title-row">
                                            <h4>{item.title}</h4>
                                            <span className="ott-ecosystem-badge gold">{item.badge}</span>
                                        </div>
                                        <p>{item.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CombinedSections;
