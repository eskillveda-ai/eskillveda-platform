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
  CheckCircle2, 
  ArrowRight,
  Bot
} from 'lucide-react';
import { Badge } from '../../../components/ui';
import { cn } from '../../../lib/utils';

const aiToolsData = [
  {
    id: 'ai-resume-builder',
    name: 'AI Resume Builder & ATS Scanner',
    tagline: 'Instant ATS-score optimization, role-specific bullet generation & PDF export.',
    category: 'Career & Resume',
    badge: 'Popular',
    icon: FileText,
    accentColor: '#0c53a0',
    capabilities: ['ATS Score > 90', 'Auto-Bullet Enhancer', 'Custom Formats'],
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
    capabilities: ['Voice Speech Recognition', 'Real-time Confidence Score', 'FAANG Bank'],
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
    accentColor: '#fcd00f',
    capabilities: ['Top 50 Reranking', 'JD Match Analyzer', 'Automated Scheduler'],
    route: '/hiring-platform',
    stats: '500+ Recruiter Matches'
  },
  {
    id: 'skill-gap-analyzer',
    name: 'Smart Skill Assessment Engine',
    tagline: 'Pinpoint precise curriculum gaps and receive individualized learning paths.',
    category: 'Analytics',
    badge: 'Adaptive',
    icon: Sparkles,
    accentColor: '#8b5cf6',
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
    capabilities: ['Multi-voice TTS', 'Animated Auto-Captions', 'Video Assembly'],
    route: '/reel-generator',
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
    capabilities: ['Markdown & Code Export', 'SEO Keywords Engine', '1-Click Publishing'],
    route: '/blogs/create',
    stats: '4.5k+ Articles Generated'
  },
  {
    id: 'ai-social-agent',
    name: 'AI Social Agent & Media Radar',
    tagline: 'Track @Eskillveda & @WISH_Academy369 YouTube channels, 9:16 shorts, and live AI tech news.',
    category: 'Social & Media',
    badge: 'Live Channels',
    icon: Bot,
    accentColor: '#f43f5e',
    capabilities: ['Channel Radar & Shorts', 'Automated Social Ads', 'Live Tech News Feed'],
    route: '/ai-tools/social-agent',
    stats: '150k+ Social Reach'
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
    <section className="py-6 sm:py-8 w-full" aria-label="AI Tools Slider">
      <div className="container-fluid">
        {/* Header Row */}
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              <Sparkles size={14} className="text-[var(--color-accent)]" />
              <span>AI Innovation Suite</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2">
              <Bot size={22} className="text-[var(--color-primary)]" />
              Empower Your Career with AI Tools
            </h2>
          </div>

          {/* Arrow Controls & View All */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/ai-tools')}
              className="text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-1 mr-1"
            >
              <span>All Tools</span>
              <ArrowRight size={14} />
            </button>

            <button 
              type="button"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Previous AI Tools"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              type="button"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Next AI Tools"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Slider Track */}
        <div 
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto py-2 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden" 
          ref={trackRef} 
          onScroll={checkScroll}
        >
          {aiToolsData.map((tool) => {
            const IconComp = tool.icon;
            return (
              <div 
                key={tool.id}
                className={cn(
                  'relative w-[280px] sm:w-[310px] md:w-[330px] shrink-0 rounded-[var(--radius-lg)] p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer select-none overflow-hidden',
                  'bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:border-[var(--color-primary)] hover:-translate-y-1 hover:shadow-lg',
                  'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
                )}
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
                {/* Glassmorphed Badge — absolute top-right */}
                <span className="absolute -top-0 -right-0 z-10 px-2 py-0.5 rounded-bl-lg rounded-tr-[var(--radius-lg)] text-[9px] font-bold uppercase tracking-wider text-white bg-[#0c53a0]/85 backdrop-blur-md border-b border-l border-white/20 shadow-sm select-none">
                  {tool.badge}
                </span>

                {/* Top Icon */}
                <div>
                  <div className="flex items-center mb-4">
                    <div 
                      className="h-11 w-11 rounded-[var(--radius-md)] flex items-center justify-center border border-white/10"
                      style={{ background: `${tool.accentColor}18`, color: tool.accentColor }}
                    >
                      <IconComp size={22} />
                    </div>
                  </div>

                  {/* Body */}
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    {tool.category}
                  </span>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)] mt-1 mb-2 tracking-tight line-clamp-1">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed line-clamp-2 mb-4">
                    {tool.tagline}
                  </p>

                  <div className="space-y-1.5 mb-5">
                    {tool.capabilities.slice(0, 2).map((cap, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                        <CheckCircle2 size={13} style={{ color: tool.accentColor }} className="shrink-0" />
                        <span className="truncate">{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[var(--color-text-muted)] font-medium">{tool.stats}</span>
                  <div className="inline-flex items-center gap-1 font-bold text-[var(--color-primary)] group-hover:underline">
                    <span>Launch</span>
                    <ArrowRight size={13} />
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
