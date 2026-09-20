import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Mic, 
  Briefcase, 
  Sparkles, 
  Film, 
  PenTool, 
  ChevronLeft, 
  ChevronRight, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  Bot
} from 'lucide-react';

const aiToolsData = [
  {
    id: 'ai-resume-builder',
    name: 'AI Resume Builder & ATS Scanner',
    tagline: 'Instant ATS-score optimization, role-specific bullet generation & PDF export.',
    category: 'Career & Resume',
    badge: 'Popular',
    icon: FileText,
    accentColor: '#3b82f6',
    gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(59, 130, 246, 0.45)',
    capabilities: ['ATS Score > 90', 'Auto-Bullet Enhancer', 'Custom LaTeX / Modern Formats'],
    route: '/resume-homepage',
    stats: '15k+ Resumes Built'
  },
  {
    id: 'mock-interview-coach',
    name: 'AI Mock Interview Coach',
    tagline: 'Real-time AI voice interviewer with instant technical & behavioral scoring.',
    category: 'Interview Prep',
    badge: 'Voice AI',
    icon: Mic,
    accentColor: '#10b981',
    gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(16, 185, 129, 0.45)',
    capabilities: ['Voice Speech Recognition', 'Real-time Confidence Score', 'FAANG Question Bank'],
    route: '/mock-interview',
    stats: '8.4k+ Sessions Completed'
  },
  {
    id: 'ai-hiring-agent',
    name: 'AI Hiring & Candidate Matcher',
    tagline: 'Automated candidate ranking, resume chunking, and Top 50 talent leaderboard.',
    category: 'Hiring & Jobs',
    badge: 'Enterprise AI',
    icon: Briefcase,
    accentColor: '#f59e0b',
    gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.45)',
    capabilities: ['Top 50 Reranking', 'JD Match Analyzer', 'Automated Scheduler'],
    route: '/hiring-platform',
    stats: '500+ Recruiter Matches'
  },
  {
    id: 'ai-gap-analyzer',
    name: 'AI Career Gap & Roadmap Engine',
    tagline: 'Identify missing skills for target job descriptions and get custom roadmap modules.',
    category: 'Skill Intelligence',
    badge: 'Smart Engine',
    icon: TrendingUp,
    accentColor: '#8b5cf6',
    gradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.45)',
    capabilities: ['Skill Heatmap', 'Career Pathway Generator', 'Prerequisite Matching'],
    route: '/ai-tools',
    stats: '12k+ Skills Mapped'
  },
  {
    id: 'ai-reel-generator',
    name: 'AI Reel & Lesson Creator',
    tagline: 'Automated 9:16 video generation using Gemini AI, high-clarity TTS, and captions.',
    category: 'Creative & Learning',
    badge: 'Gemini Powered',
    icon: Film,
    accentColor: '#ec4899',
    gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(236, 72, 153, 0.45)',
    capabilities: ['Multi-voice TTS', 'Animated Auto-Captions', 'Automated Video Assembly'],
    route: '/ai-reel-generator',
    stats: '3.2k+ Reels Produced'
  },
  {
    id: 'ai-blog-writer',
    name: 'AI Technical Blog & Article Writer',
    tagline: 'Draft in-depth technical blogs, study notes, and tutorials with verified code blocks.',
    category: 'Content Studio',
    badge: 'SEO Optimized',
    icon: PenTool,
    accentColor: '#06b6d4',
    gradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.18) 0%, rgba(15, 23, 42, 0.95) 100%)',
    borderGlow: 'rgba(6, 182, 212, 0.45)',
    capabilities: ['Markdown & Code Export', 'SEO Keywords Engine', '1-Click Publishing'],
    route: '/blogs/create',
    stats: '4.5k+ Articles Generated'
  }
];

const AIToolsSlider = () => {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const navigate = useNavigate();

  const checkScroll = () => {
    if (!trackRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <section className="ott-ai-tools-section" aria-label="AI Tools Slider">
      {/* Header Row */}
      <div className="ott-section-header-row" style={{ padding: '0 4%', marginBottom: '0.85rem' }}>
        <div className="ott-section-title-wrap">
          <div className="ott-ai-section-pill">
            <Sparkles size={13} className="text-amber-400" />
            <span>AI Innovation Suite</span>
          </div>
          <h2 className="ott-section-title">
            <Bot size={22} color="#fbb03b" />
            Empower Your Career with AI Tools
          </h2>
        </div>

        {/* Arrow Controls & View All */}
        <div className="ott-row-controls">
          <button 
            type="button"
            onClick={() => navigate('/ai-tools')}
            className="ott-view-all-tools-link"
          >
            <span>All Tools</span>
            <ArrowRight size={14} />
          </button>

          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous AI Tools"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Next AI Tools"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Slider Track */}
      <div className="ott-slider-container" style={{ padding: '0 4%' }}>
        <div 
          className="ott-slider-track ott-ai-slider-track" 
          ref={trackRef} 
          onScroll={checkScroll}
        >
          {aiToolsData.map((tool) => {
            const IconComp = tool.icon;
            return (
              <div 
                key={tool.id}
                className="ott-ai-slider-card"
                style={{
                  background: tool.gradient,
                  '--tool-border-glow': tool.borderGlow,
                  '--tool-accent': tool.accentColor
                }}
                onClick={() => navigate(tool.route)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(tool.route);
                  }
                }}
              >
                {/* Top Badge & Icon */}
                <div className="ott-ai-card-top">
                  <div 
                    className="ott-ai-icon-box"
                    style={{ background: 'rgba(255, 255, 255, 0.08)', color: tool.accentColor, borderColor: tool.borderGlow }}
                  >
                    <IconComp size={22} />
                  </div>
                  <span className="ott-ai-badge" style={{ borderColor: tool.borderGlow, color: tool.accentColor }}>
                    {tool.badge}
                  </span>
                </div>

                {/* Body */}
                <div className="ott-ai-card-body">
                  <span className="ott-ai-category">{tool.category}</span>
                  <h3 className="ott-ai-title">{tool.name}</h3>
                  <p className="ott-ai-tagline">{tool.tagline}</p>

                  <div className="ott-ai-capabilities">
                    {tool.capabilities.slice(0, 2).map((cap, i) => (
                      <div key={i} className="ott-ai-cap-item">
                        <CheckCircle2 size={13} color={tool.accentColor} />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="ott-ai-card-footer">
                  <span className="ott-ai-stat-text">{tool.stats}</span>
                  <div className="ott-ai-launch-btn">
                    <span>Launch</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AIToolsSlider;
