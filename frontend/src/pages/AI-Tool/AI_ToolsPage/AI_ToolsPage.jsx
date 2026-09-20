import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Mic,
  Search,
  Edit3,
  PenTool,
  Film,
  Sparkles,
  ArrowRight,
  Bot,
  Zap,
  CheckCircle2,
  Lock,
  Compass,
  Briefcase,
  Play,
  X,
  ExternalLink,
  Layers,
  GraduationCap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import toast from 'react-hot-toast';
import './AI_ToolsPage.css';

// --- AI Tools Data with Categories ---
const aiToolsData = [
  // 1. Career & Resume Suite
  {
    id: 'resume-builder',
    name: 'AI Resume Builder',
    category: 'Career & Resume',
    categoryKey: 'resume',
    badge: 'Trending #1',
    description: 'Build modern, ATS-optimized resumes with AI-generated bullet points, impact metrics, and customizable templates.',
    features: [
      'ATS-Optimized Formatting',
      'Real-time AI Content Suggestions',
      'One-Click PDF Export',
      'Industry-Specific Keywords'
    ],
    skills: ['ATS Friendly', 'Gemini AI', 'PDF Generator', 'Smart Templates'],
    status: 'Active',
    path: '/resume-homepage',
    availableForRoles: ['all', 'student', 'job_seeker'],
    icon: FileText,
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    stats: '50k+ Resumes Built'
  },
  {
    id: 'resume-rewriter',
    name: 'AI Resume Optimizer & Rewriter',
    category: 'Career & Resume',
    categoryKey: 'resume',
    badge: 'Pro Tool',
    description: 'Transform your existing resume text to pass corporate ATS screens with stronger action verbs and quantifiable achievements.',
    features: [
      'Bullet Point Rewriting',
      'Structure Preservation',
      'Action Verb Enhancement',
      'Skill Gap Detection'
    ],
    skills: ['Grammar Polish', 'Action Verbs', 'ATS Scoring', 'Resume Revamp'],
    status: 'Active',
    path: '/resume-homepage',
    availableForRoles: ['all', 'job_seeker'],
    icon: Edit3,
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    stats: '94% ATS Match Rate'
  },

  // 2. Video & Media Studio
  {
    id: 'reel-generator',
    name: 'AI Reel & Short Video Generator',
    category: 'Video & Media',
    categoryKey: 'video',
    badge: 'New Release',
    description: 'Automate 9:16 vertical short-form video creation with Gemini scriptwriting, high-fidelity neural TTS, and automated caption burning.',
    features: [
      'Gemini Script Engine',
      'Neural Voiceover Synthesis',
      'Dynamic Word-by-Word Captions',
      'Auto-Stitched Visual Scenes'
    ],
    skills: ['9:16 Shorts', 'Neural TTS', 'Auto Captions', 'Gemini 2.0'],
    status: 'Active',
    path: '/reel-generator',
    availableForRoles: ['all', 'creator', 'mentor'],
    icon: Film,
    gradient: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
    stats: '10x Faster Creation'
  },

  // 3. Interview & Coaching
  {
    id: 'mock-interview',
    name: 'AI Mock Interview Coach',
    category: 'Interview & Prep',
    categoryKey: 'interview',
    badge: 'High Impact',
    description: 'Practice real-time technical and behavioral interviews with speech recognition, AI interviewer feedback, and detailed performance scorecards.',
    features: [
      'Real-Time Speech & Text Q&A',
      'STAR Method Behavioral Analysis',
      'Immediate Feedback & Scorecards',
      'Role-Specific Question Banks'
    ],
    skills: ['Speech Recognition', 'STAR Method', 'Instant Feedback', 'Scorecard'],
    status: 'Active',
    path: '/mock-interview',
    availableForRoles: ['all', 'student', 'job_seeker'],
    icon: Mic,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    stats: 'Real-time Voice/Text'
  },

  // 4. Content & Technical Writing
  {
    id: 'blog-writer',
    name: 'AI Technical Blog Writer',
    category: 'Content & Publishing',
    categoryKey: 'writing',
    badge: 'Popular',
    description: 'Draft SEO-optimized technical articles, deep dives, and tutorial posts with syntax-highlighted code blocks in seconds.',
    features: [
      'Full Article Outline & Drafting',
      'Markdown & Code Syntax Support',
      'SEO Keyword Optimization',
      'Instant Publication to Blog Feed'
    ],
    skills: ['Technical Drafting', 'SEO Keywords', 'Markdown Editor', 'Code Blocks'],
    status: 'Active',
    path: '/blogs/create',
    availableForRoles: ['all', 'mentor', 'creator'],
    icon: PenTool,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    stats: 'Instant SEO Drafts'
  },
  {
    id: 'blog-publisher',
    name: 'Omni-Channel Blog Publisher',
    category: 'Content & Publishing',
    categoryKey: 'writing',
    badge: 'Coming Soon',
    description: 'Syndicate your tech articles automatically to eSkillVeda Feed, Dev.to, Medium, and partner developer networks with one click.',
    features: [
      'Multi-Platform Syndication',
      'Canonical URL Preservation',
      'Social Share Generation',
      'Reader Analytics Dashboard'
    ],
    skills: ['Syndication', 'Dev.to & Medium', 'Analytics', 'Automated Push'],
    status: 'Coming Soon',
    path: '/blogs/create',
    availableForRoles: ['all', 'mentor'],
    icon: Compass,
    gradient: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
    stats: 'Multi-platform Sync'
  },
  {
    id: 'mentor-feedback',
    name: 'Mentor Feedback Assistant',
    category: 'Content & Publishing',
    categoryKey: 'writing',
    badge: 'Coming Soon',
    description: 'Generate structured assessment reports, student code review rubrics, and personalized mentorship guidance effortlessly.',
    features: [
      'Code Review Summaries',
      'Rubric-Based Scoring',
      'Constructive Action Points',
      'Mentorship Log Sync'
    ],
    skills: ['Code Review', 'Rubrics', 'Action Plans', 'Mentorship'],
    status: 'Coming Soon',
    path: '#',
    availableForRoles: ['mentor', 'admin'],
    icon: Briefcase,
    gradient: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    stats: 'For Certified Mentors'
  },

  // 5. Learning & Study Assistants
  {
    id: 'study-advisor',
    name: 'Adaptive Study & Roadmap Advisor',
    category: 'Learning & Study',
    categoryKey: 'study',
    badge: 'Smart Learning',
    description: 'Diagnose your current skills, identify knowledge gaps, and generate customized week-wise masterclass roadmaps with milestone tracking.',
    features: [
      'Skill Gap Assessment',
      'Week-by-Week Learning Paths',
      'Interactive Topic Checklists',
      'Curated Free/Paid Vetted Resources'
    ],
    skills: ['Personalized Roadmap', 'Skill Mapping', 'Milestone Tracker', 'roadmap.sh Sync'],
    status: 'Active',
    path: '/roadmap/rag-for-beginners',
    availableForRoles: ['all', 'student'],
    icon: GraduationCap,
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    stats: 'Week-Wise Mindmaps'
  },
  {
    id: 'course-ai-tutor',
    name: 'Interactive Course AI Tutor',
    category: 'Learning & Study',
    categoryKey: 'study',
    badge: 'Live on Roadmaps',
    description: 'A 24/7 AI tutor embedded inside course roadmaps to explain complex topics, test your knowledge with quizzes, and break down code.',
    features: [
      'Topic-Grounded Q&A',
      'Interactive Knowledge Quizzes',
      'Explain Like I am 5 (ELI5)',
      'Tavily Web-Grounded Answers'
    ],
    skills: ['RAG Grounded', 'Quiz Generator', 'ELI5 Mode', 'Code Debugging'],
    status: 'Active',
    path: '/roadmap/rag-for-beginners',
    availableForRoles: ['all', 'student'],
    icon: Bot,
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    stats: 'Embedded in Syllabus'
  }
];

const categoryTabs = [
  { id: 'all', label: 'All AI Tools', icon: Layers },
  { id: 'resume', label: 'Career & Resume', icon: FileText },
  { id: 'video', label: 'Video & Media', icon: Film },
  { id: 'interview', label: 'Interview & Prep', icon: Mic },
  { id: 'writing', label: 'Content & Writing', icon: PenTool },
  { id: 'study', label: 'Learning & Study', icon: GraduationCap }
];

const AI_ToolsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');
  const [activePreviewTool, setActivePreviewTool] = useState(null);

  const navigate = useNavigate();
  const { user, token } = useAuth();
  const userRole = user?.role || 'student';

  // Filter tools
  const filteredTools = useMemo(() => {
    return aiToolsData.filter((tool) => {
      // Search
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        tool.category.toLowerCase().includes(searchQuery.toLowerCase());

      // Category
      const matchesCat =
        selectedCategory === 'all' || tool.categoryKey === selectedCategory;

      // Role
      const matchesRole =
        selectedRole === 'all' ||
        tool.availableForRoles.includes('all') ||
        tool.availableForRoles.includes(selectedRole);

      return matchesSearch && matchesCat && matchesRole;
    });
  }, [searchQuery, selectedCategory, selectedRole]);

  // Featured Active tools
  const featuredTools = useMemo(() => {
    return aiToolsData.filter((t) => t.status === 'Active').slice(0, 4);
  }, []);

  const handleLaunchTool = (tool) => {
    if (tool.status !== 'Active') {
      toast(`${tool.name} is currently in closed testing. Check back soon!`, {
        icon: '⏳'
      });
      return;
    }

    if (!token && tool.path !== '/blogs/create') {
      toast('Please sign in to access AI workspaces', { icon: '🔐' });
      navigate('/auth');
      return;
    }

    if (tool.path && tool.path !== '#') {
      if (tool.path.startsWith('http')) {
        window.open(tool.path, '_blank');
      } else {
        navigate(tool.path);
      }
    }
  };

  return (
    <div className="ai-studio-container">
      {/* Ambient background lighting */}
      <div className="ai-ambient-glow glow-blue"></div>
      <div className="ai-ambient-glow glow-purple"></div>

      {/* Hero Header Section */}
      <header className="ai-studio-hero">
        <div className="ai-hero-content">
          <div className="ai-hero-badge">
            <Sparkles size={14} className="text-amber-400" />
            <span>eSkillVeda AI Studio • Career & Learning Intelligence</span>
          </div>

          <h1 className="ai-hero-title">
            Intelligent AI Tools for Modern Tech Careers
          </h1>
          <p className="ai-hero-subtitle">
            Launch specialized AI workspaces built for tech professionals. Craft ATS-friendly resumes, produce automated 9:16 reels, prepare with simulated mock interviewers, and generate adaptive learning roadmaps.
          </p>

          {/* Quick Stats Banner */}
          <div className="ai-hero-stats-row">
            <div className="ai-stat-card">
              <span className="ai-stat-number">{aiToolsData.length}</span>
              <span className="ai-stat-label">AI Workspaces</span>
            </div>
            <div className="ai-stat-card">
              <span className="ai-stat-number">{aiToolsData.filter(t => t.status === 'Active').length}</span>
              <span className="ai-stat-label">Active & Live</span>
            </div>
            <div className="ai-stat-card">
              <span className="ai-stat-number">100%</span>
              <span className="ai-stat-label">Cloud Integrated</span>
            </div>
            <div className="ai-stat-card">
              <span className="ai-stat-number">Gemini 2.0</span>
              <span className="ai-stat-label">AI Backbone</span>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Quick-Launch Bar */}
      <section className="ai-featured-section">
        <div className="ai-section-header">
          <div className="ai-section-header-title">
            <Zap size={18} color="#fbb03b" />
            <h2>Popular AI Workspaces</h2>
          </div>
          <span className="ai-section-header-subtitle">
            Instant 1-click access to the most used creative workflows
          </span>
        </div>

        <div className="ai-featured-grid">
          {featuredTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.id}
                className="ai-featured-card"
                onClick={() => handleLaunchTool(tool)}
                role="button"
                tabIndex={0}
              >
                <div className="ai-featured-card-top">
                  <div className="ai-featured-icon" style={{ background: tool.gradient }}>
                    <Icon size={22} color="#fff" />
                  </div>
                  <span className="ai-featured-badge">{tool.badge}</span>
                </div>

                <h3 className="ai-featured-title">{tool.name}</h3>
                <p className="ai-featured-desc">{tool.description}</p>

                <div className="ai-featured-footer">
                  <span className="ai-featured-meta">{tool.stats}</span>
                  <button className="ai-featured-btn">
                    Launch <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Control Hub */}
      <section className="ai-controls-section">
        {/* Search Bar */}
        <div className="ai-search-wrapper">
          <Search size={18} className="ai-search-icon" />
          <input
            type="text"
            placeholder="Search AI tools by name, capability (e.g. ATS, Voiceover, Mock Interview), or outcome..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ai-search-input"
          />
          {searchQuery && (
            <button className="ai-search-clear" onClick={() => setSearchQuery('')}>
              Clear
            </button>
          )}
        </div>

        {/* Category Pills Bar */}
        <div className="ai-category-tabs">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`ai-category-pill ${selectedCategory === tab.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Tools Catalog Grid */}
      <main className="ai-catalog-section">
        <div className="ai-catalog-meta">
          <span>
            Showing <strong>{filteredTools.length}</strong> AI workspaces
          </span>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              className="ai-reset-btn"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredTools.length > 0 ? (
          <div className="ai-tools-grid">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const isActive = tool.status === 'Active';

              return (
                <div
                  key={tool.id}
                  className={`ai-tool-card ${isActive ? 'active-tool' : 'locked-tool'}`}
                  onClick={() => setActivePreviewTool(tool)}
                  role="button"
                  tabIndex={0}
                >
                  {/* Card Header */}
                  <div className="ai-tool-header">
                    <div className="ai-tool-icon-wrap" style={{ background: tool.gradient }}>
                      <Icon size={24} color="#fff" />
                    </div>

                    <div className="ai-tool-header-info">
                      <div className="ai-tool-category-badge">{tool.category}</div>
                      <h3 className="ai-tool-name">{tool.name}</h3>
                    </div>

                    <div className={`ai-tool-status-pill ${isActive ? 'active' : 'coming-soon'}`}>
                      {isActive ? '● Active' : '⏳ Coming Soon'}
                    </div>
                  </div>

                  {/* Card Body */}
                  <p className="ai-tool-description">{tool.description}</p>

                  {/* Key Features Bullet Points */}
                  <div className="ai-tool-features-list">
                    {tool.features.slice(0, 3).map((feat, i) => (
                      <div key={i} className="ai-tool-feature-item">
                        <CheckCircle2 size={13} color="#22c55e" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Skills/Tags */}
                  <div className="ai-tool-tags-row">
                    {tool.skills.map((skill, i) => (
                      <span key={i} className="ai-tool-tag">
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Card Action Footer */}
                  <div className="ai-tool-footer" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`ai-tool-launch-btn ${isActive ? 'primary' : 'disabled'}`}
                      onClick={() => handleLaunchTool(tool)}
                      disabled={!isActive}
                    >
                      {isActive ? (
                        <>
                          <span>Open Workspace</span>
                          <ArrowRight size={15} />
                        </>
                      ) : (
                        <>
                          <Lock size={14} />
                          <span>Coming Soon</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="ai-tool-details-btn"
                      onClick={() => setActivePreviewTool(tool)}
                      title="View tool specs"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="ai-empty-state">
            <Bot size={48} color="#fbb03b" />
            <h3>No AI Tools Found</h3>
            <p>We couldn't find any AI tools matching your search criteria.</p>
            <button
              className="ai-reset-btn active"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Clear All Filters
            </button>
          </div>
        )}
      </main>

      {/* Tool Detail Inspector Modal */}
      <AnimatePresence>
        {activePreviewTool && (
          <div className="ai-modal-overlay" onClick={() => setActivePreviewTool(null)}>
            <motion.div
              className="ai-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              <button
                className="ai-modal-close"
                onClick={() => setActivePreviewTool(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

              <div className="ai-modal-header">
                <div
                  className="ai-modal-icon"
                  style={{ background: activePreviewTool.gradient }}
                >
                  {React.createElement(activePreviewTool.icon, { size: 28, color: '#fff' })}
                </div>
                <div>
                  <span className="ai-modal-category">{activePreviewTool.category}</span>
                  <h2 className="ai-modal-title">{activePreviewTool.name}</h2>
                  <div className="ai-modal-status-row">
                    <span
                      className={`ai-tool-status-pill ${
                        activePreviewTool.status === 'Active' ? 'active' : 'coming-soon'
                      }`}
                    >
                      {activePreviewTool.status}
                    </span>
                    <span className="ai-modal-roles">
                      Role Access: {activePreviewTool.availableForRoles.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="ai-modal-body">
                <p className="ai-modal-desc">{activePreviewTool.description}</p>

                <div className="ai-modal-section">
                  <h4>Core Capabilities & Architecture</h4>
                  <ul className="ai-modal-feature-list">
                    {activePreviewTool.features.map((feat, i) => (
                      <li key={i}>
                        <CheckCircle2 size={16} color="#22c55e" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ai-modal-section">
                  <h4>Associated Technology Stack</h4>
                  <div className="ai-modal-tags">
                    {activePreviewTool.skills.map((s, i) => (
                      <span key={i} className="ai-tool-tag">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="ai-modal-footer">
                <button
                  type="button"
                  className="ai-modal-launch-btn"
                  onClick={() => {
                    handleLaunchTool(activePreviewTool);
                    setActivePreviewTool(null);
                  }}
                  disabled={activePreviewTool.status !== 'Active'}
                >
                  {activePreviewTool.status === 'Active'
                    ? 'Launch Workspace Now'
                    : 'Notify When Available'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AI_ToolsPage;
