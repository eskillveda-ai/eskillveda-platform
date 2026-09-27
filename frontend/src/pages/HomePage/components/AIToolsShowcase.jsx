import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Mic, 
  Briefcase, 
  Sparkles, 
  Film, 
  PenTool, 
  ArrowRight, 
  TrendingUp, 
  CheckCircle2, 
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
    accentColor: '#0c53a0',
    gradient: 'linear-gradient(135deg, rgba(12, 83, 160, 0.15) 0%, rgba(10, 68, 132, 0.05) 100%)',
    borderGlow: 'rgba(12, 83, 160, 0.4)',
    capabilities: ['ATS Score > 90', 'Auto-Bullet Enhancer', 'Custom LaTeX / Modern Formats'],
    route: '/resume-homepage',
    stats: '15k+ Resumes Built'
  },
  {
    id: 'mock-interview-coach',
    name: 'AI Mock Interview Coach',
    tagline: 'Real-time AI voice interviewer with instant technical & behavioral scoring.',
    category: 'Interview Prep',
    badge: 'Interactive AI',
    icon: Mic,
    accentColor: '#10b981',
    gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%)',
    borderGlow: 'rgba(16, 185, 129, 0.4)',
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
    accentColor: '#fcd00f',
    gradient: 'linear-gradient(135deg, rgba(252, 208, 15, 0.15) 0%, rgba(230, 189, 5, 0.05) 100%)',
    borderGlow: 'rgba(252, 208, 15, 0.4)',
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
    gradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(124, 58, 237, 0.05) 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.4)',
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
    gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, rgba(219, 39, 119, 0.05) 100%)',
    borderGlow: 'rgba(236, 72, 153, 0.4)',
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
    gradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(8, 145, 178, 0.05) 100%)',
    borderGlow: 'rgba(6, 182, 212, 0.4)',
    capabilities: ['Markdown & Code Export', 'SEO Keywords Engine', '1-Click Publishing'],
    route: '/blogs/create',
    stats: '4.5k+ Articles Generated'
  }
];

const AIToolsShowcase = () => {
  const navigate = useNavigate();

  return (
    <section className="ott-ai-tools-showcase" aria-label="AI Tools Suite">
      <div className="ott-section-header-row" style={{ padding: '0 4%', marginBottom: '1.25rem' }}>
        <div className="ott-section-title-wrap">
          <div className="ott-ai-section-pill">
            <Sparkles size={14} className="text-[#fcd00f]" />
            <span>AI Innovation Suite</span>
          </div>
          <h2 className="ott-section-title">
            <Bot size={24} color="#fcd00f" />
            Empower Your Career with Next-Gen AI Tools
          </h2>
          <p className="ott-ai-section-desc">
            Industry-leading intelligent agents for resume engineering, voice mock interviews, automated candidate matching, and automated lesson creators.
          </p>
        </div>

        <button 
          type="button"
          onClick={() => navigate('/ai-tools')}
          className="ott-view-all-tools-btn"
        >
          <span>Explore All Tools</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* AI Tools Grid */}
      <div className="ott-ai-tools-grid-container">
        {aiToolsData.map((tool) => {
          const IconComp = tool.icon;
          return (
            <div 
              key={tool.id}
              className="ott-ai-tool-card relative overflow-hidden"
              style={{
                background: tool.gradient,
                '--tool-border-glow': tool.borderGlow,
                '--tool-accent': tool.accentColor,
                position: 'relative',
                overflow: 'hidden'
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
              {/* Glassmorphed Badge — absolute top-right */}
              <span className="absolute -top-0 -right-0 z-10 px-2 py-0.5 rounded-bl-lg rounded-tr-[var(--radius-lg)] text-[9px] font-bold uppercase tracking-wider text-white bg-[#0c53a0]/85 backdrop-blur-md border-b border-l border-white/20 shadow-sm select-none">
                {tool.badge}
              </span>

              {/* Card Header */}
              <div className="ott-ai-card-top" style={{ marginBottom: '1rem' }}>
                <div 
                  className="ott-ai-icon-box"
                  style={{ background: `rgba(255, 255, 255, 0.08)`, color: tool.accentColor, borderColor: tool.borderGlow }}
                >
                  <IconComp size={22} />
                </div>
              </div>

              {/* Title & Tagline */}
              <div className="ott-ai-card-body">
                <span className="ott-ai-category">{tool.category}</span>
                <h3 className="ott-ai-title">{tool.name}</h3>
                <p className="ott-ai-tagline">{tool.tagline}</p>

                {/* Capabilities list */}
                <div className="ott-ai-capabilities">
                  {tool.capabilities.map((cap, i) => (
                    <div key={i} className="ott-ai-cap-item">
                      <CheckCircle2 size={13} color={tool.accentColor} />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer Action */}
              <div className="ott-ai-card-footer">
                <span className="ott-ai-stat-text">{tool.stats}</span>
                <div className="ott-ai-launch-btn">
                  <span>Launch Tool</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AIToolsShowcase;
