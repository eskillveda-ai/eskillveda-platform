import React, { useState, useMemo } from 'react';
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
  Layers,
  GraduationCap,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent, CardFooter } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '../../../components/ui/Modal';
import { cn } from '../../../lib/utils';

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
    gradient: 'from-blue-600 to-indigo-600',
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
    gradient: 'from-sky-500 to-cyan-600',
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
    gradient: 'from-pink-500 to-purple-600',
    stats: '10x Faster Creation'
  },
  {
    id: 'social-agent',
    name: 'AI Social Agent & Media Hub',
    category: 'Video & Media',
    categoryKey: 'video',
    badge: 'Live Channels',
    description: 'Explore eSkillVeda and WISH Academy official video streams, 9:16 viral shorts, breaking AI tech news, and automated social marketing insights.',
    features: [
      'Official YouTube Channels Hub (@Eskillveda & @WISH_Academy369)',
      '9:16 Viral Shorts Player & Discovery',
      'Live Tech & AI News Radar Feed',
      'Cross-Platform Social Ads & Analytics'
    ],
    skills: ['YouTube Shorts', 'Social Marketing', 'Tech News Feed', 'Video Radar'],
    status: 'Active',
    path: '/ai-tools/social-agent',
    availableForRoles: ['all', 'student', 'creator', 'mentor'],
    icon: Bot,
    gradient: 'from-amber-500 to-rose-600',
    stats: '150k+ Views Tracked'
  },

  // 3. Interview & Coaching
  {
    id: 'mock-interview',
    name: 'AI Mock Interview Simulator',
    category: 'Interview & Prep',
    categoryKey: 'interview',
    badge: 'High Impact',
    description: 'Conduct realistic, role-adaptive technical and behavioral interviews with real-time speech synthesis and Gemini evaluation rubrics.',
    features: [
      'Role & Experience Calibration',
      'Speech-to-Text & Neural Audio',
      'STAR Method Rubric Scoring',
      'Detailed Performance Report'
    ],
    skills: ['Voice AI', 'STAR Framework', 'Live Feedback', 'Tech Interviews'],
    status: 'Active',
    path: '/mock-interview',
    availableForRoles: ['all', 'student', 'job_seeker'],
    icon: Mic,
    gradient: 'from-amber-500 to-orange-600',
    stats: '12k+ Sessions Completed'
  },

  // 4. Content & Writing
  {
    id: 'tech-blog-writer',
    name: 'AI Tech Blog & Article Studio',
    category: 'Content & Writing',
    categoryKey: 'writing',
    badge: 'Popular',
    description: 'Draft authoritative engineering blog posts, system design breakdowns, and tutorials with automated code snippets and SEO keywords.',
    features: [
      'Outline & Architecture Generator',
      'Syntax Highlighting Snippets',
      'SEO & Readability Scoring',
      'Direct Markdown / HTML Export'
    ],
    skills: ['Markdown', 'Code Explainer', 'SEO Optimized', 'Tech Content'],
    status: 'Active',
    path: '/blogs/create',
    availableForRoles: ['all', 'mentor', 'creator'],
    icon: PenTool,
    gradient: 'from-emerald-500 to-teal-600',
    stats: '8k+ Articles Drafted'
  },

  // 5. Adaptive Learning & Study
  {
    id: 'smart-study-companion',
    name: 'VidyAI K-12 Smart Study Classroom',
    category: 'Learning & Study',
    categoryKey: 'study',
    badge: 'Flagship',
    description: 'CBSE, ICSE & State Board interactive curriculum tutor with real-time Tavily search syllabus groundings, homework solver, and quizzes.',
    features: [
      'Socratic Dialogue AI Tutor',
      'Multimodal Homework Vision Solver',
      'Interactive Canvas SmartBoard',
      'Sarvam Multilingual Engine'
    ],
    skills: ['CBSE/ICSE', 'Vision OCR', 'SmartBoard', 'Sarvam AI'],
    status: 'Active',
    path: '/aischool',
    availableForRoles: ['all', 'student', 'mentor'],
    icon: GraduationCap,
    gradient: 'from-indigo-600 to-violet-700',
    stats: '100% Board Aligned'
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
  const [activePreviewTool, setActivePreviewTool] = useState(null);

  const navigate = useNavigate();
  const { token } = useAuth();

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

      return matchesSearch && matchesCat;
    });
  }, [searchQuery, selectedCategory]);

  // Featured Active tools
  const featuredTools = useMemo(() => {
    return aiToolsData.filter((t) => t.status === 'Active').slice(0, 4);
  }, []);

  const handleLaunchTool = (tool) => {
    if (tool.status !== 'Active') {
      toast(`${tool.name} is currently in closed testing. Check back soon!`);
      return;
    }

    if (!token && tool.path !== '/blogs/create') {
      toast('Please sign in to access AI workspaces');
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
    <div className="min-h-dvh bg-bg-page text-text-primary px-4 sm:px-6 lg:px-8 py-10 relative overflow-x-clip">
      {/* Ambient background lighting */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-brand-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Hero Header Section */}
      <header className="max-w-4xl mx-auto text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 text-amber-500 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-5">
          <Sparkles size={14} className="text-amber-500" />
          <span>eSkillVeda AI Studio • Career & Learning Intelligence</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 text-text-primary">
          Intelligent AI Tools for Modern Tech Careers
        </h1>
        <p className="text-base sm:text-lg text-text-secondary max-w-3xl mx-auto mb-8 leading-relaxed">
          Launch specialized AI workspaces built for tech professionals. Craft ATS-friendly resumes, produce automated 9:16 reels, prepare with simulated mock interviewers, and generate adaptive learning roadmaps.
        </p>

        {/* Quick Stats Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          <div className="bg-bg-card border border-border-subtle rounded-xl p-4 text-center shadow-xs">
            <span className="block text-2xl font-bold text-brand-blue-500">{aiToolsData.length}</span>
            <span className="text-xs text-text-muted font-medium">AI Workspaces</span>
          </div>
          <div className="bg-bg-card border border-border-subtle rounded-xl p-4 text-center shadow-xs">
            <span className="block text-2xl font-bold text-brand-gold-500">{aiToolsData.filter(t => t.status === 'Active').length}</span>
            <span className="text-xs text-text-muted font-medium">Active & Live</span>
          </div>
          <div className="bg-bg-card border border-border-subtle rounded-xl p-4 text-center shadow-xs">
            <span className="block text-2xl font-bold text-emerald-500">100%</span>
            <span className="text-xs text-text-muted font-medium">Cloud Integrated</span>
          </div>
          <div className="bg-bg-card border border-border-subtle rounded-xl p-4 text-center shadow-xs">
            <span className="block text-2xl font-bold text-purple-500">Gemini 2.0</span>
            <span className="text-xs text-text-muted font-medium">AI Backbone</span>
          </div>
        </div>
      </header>

      {/* Featured Quick-Launch Bar */}
      <section className="max-w-7xl mx-auto mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Zap size={20} className="text-amber-500" />
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Popular AI Workspaces</h2>
        </div>
        <p className="text-sm text-text-secondary mb-6">
          Instant 1-click access to the most used creative workflows
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card
                key={tool.id}
                interactive
                onClick={() => handleLaunchTool(tool)}
                className="flex flex-col justify-between h-full group"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${tool.gradient} text-white shadow-md group-hover:scale-105 transition-transform`}>
                      <Icon size={24} />
                    </div>
                    <Badge variant="accent" size="sm">{tool.badge}</Badge>
                  </div>

                  <h3 className="text-lg font-bold text-text-primary mb-2 group-hover:text-brand-blue-500 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed mb-4">
                    {tool.description}
                  </p>
                </CardContent>

                <div className="px-6 pb-6 pt-0 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-xs text-text-muted font-medium">{tool.stats}</span>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight size={14} />}
                    className="group-hover:translate-x-0.5 transition-transform whitespace-nowrap"
                  >
                    Launch
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Control Hub */}
      <section className="max-w-7xl mx-auto mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search AI tools by name, capability (e.g. ATS, Voiceover), or outcome..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-16 py-3 rounded-xl bg-bg-card border border-border-subtle focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 text-text-primary text-sm placeholder:text-text-muted outline-hidden transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-primary px-2 py-1 rounded-md"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center justify-center gap-2 flex-wrap py-2">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-brand-blue-600 text-white shadow-md shadow-brand-blue-600/20'
                    : 'bg-bg-card text-text-secondary border border-border-subtle hover:border-brand-blue-500/40 hover:text-text-primary'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Tools Catalog Grid */}
      <main className="max-w-7xl mx-auto mb-16">
        <div className="flex items-center justify-between mb-6 text-sm text-text-muted">
          <span>
            Showing <strong className="text-text-primary">{filteredTools.length}</strong> AI workspaces
          </span>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="text-xs text-brand-blue-500 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const isActive = tool.status === 'Active';

              return (
                <Card
                  key={tool.id}
                  interactive
                  className="flex flex-col justify-between h-full relative overflow-hidden"
                >
                  {/* Glassmorphed Badge — absolute top-right */}
                  <span
                    className={cn(
                      'absolute top-0 right-0 z-10 px-2.5 py-0.5 rounded-bl-lg text-[9px] font-bold uppercase tracking-wider select-none backdrop-blur-md border-b border-l shadow-sm',
                      isActive
                        ? 'text-white bg-emerald-600/85 border-emerald-400/30'
                        : 'text-slate-300 bg-slate-700/80 border-white/20'
                    )}
                  >
                    {isActive ? 'Active' : 'Coming Soon'}
                  </span>

                  <CardContent className="p-6">
                    {/* Card Header */}
                    <div className="flex items-start gap-4 mb-4 pr-16">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${tool.gradient} text-white shrink-0 shadow-md`}>
                        <Icon size={24} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-semibold text-brand-blue-500 uppercase tracking-wider block mb-1">
                          {tool.category}
                        </span>
                        <h3 className="text-base font-bold text-text-primary truncate">
                          {tool.name}
                        </h3>
                      </div>
                    </div>

                    {/* Card Body */}
                    <p className="text-xs text-text-secondary leading-relaxed mb-4 line-clamp-3">
                      {tool.description}
                    </p>

                    {/* Key Features Bullet Points */}
                    <div className="space-y-1.5 mb-4">
                      {tool.features.slice(0, 3).map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
                          <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Skills/Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {tool.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-bg-surface border border-border-subtle text-text-muted"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </CardContent>

                  {/* Card Action Footer */}
                  <CardFooter className="px-6 py-4 border-t border-border-subtle flex items-center justify-between gap-3">
                    <Button
                      variant={isActive ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => handleLaunchTool(tool)}
                      disabled={!isActive}
                      className="flex-1 whitespace-nowrap"
                      leftIcon={!isActive ? <Lock size={13} /> : undefined}
                      rightIcon={isActive ? <ArrowRight size={14} /> : undefined}
                    >
                      {isActive ? 'Open Workspace' : 'Coming Soon'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActivePreviewTool(tool)}
                      className="whitespace-nowrap"
                    >
                      Inspect
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-bg-card border border-border-subtle rounded-2xl p-8 max-w-lg mx-auto">
            <Bot size={48} className="text-brand-gold-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-2">No AI Tools Found</h3>
            <p className="text-sm text-text-secondary mb-6">
              We couldn't find any AI tools matching your search criteria.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </main>

      {/* Tool Detail Inspector Modal */}
      <Modal
        isOpen={!!activePreviewTool}
        onClose={() => setActivePreviewTool(null)}
        size="lg"
      >
        {activePreviewTool && (
          <>
            <ModalHeader>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${activePreviewTool.gradient} text-white shadow-md`}>
                  {React.createElement(activePreviewTool.icon, { size: 20 })}
                </div>
                <div>
                  <span className="text-xs text-brand-blue-500 font-semibold block">
                    {activePreviewTool.category}
                  </span>
                  <ModalTitle>{activePreviewTool.name}</ModalTitle>
                </div>
              </div>
            </ModalHeader>

            <ModalBody className="space-y-6">
              <div className="flex items-center gap-3">
                <Badge variant={activePreviewTool.status === 'Active' ? 'success' : 'neutral'}>
                  {activePreviewTool.status}
                </Badge>
                <span className="text-xs text-text-muted">
                  Role Access: {activePreviewTool.availableForRoles.join(', ')}
                </span>
              </div>

              <p className="text-sm text-text-secondary leading-relaxed">
                {activePreviewTool.description}
              </p>

              <div>
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-3">
                  Core Capabilities & Architecture
                </h4>
                <ul className="space-y-2">
                  {activePreviewTool.features.map((feat, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-3">
                  Associated Technology Stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activePreviewTool.skills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-bg-surface border border-border-subtle text-text-secondary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="primary"
                onClick={() => {
                  handleLaunchTool(activePreviewTool);
                  setActivePreviewTool(null);
                }}
                disabled={activePreviewTool.status !== 'Active'}
                className="w-full"
              >
                {activePreviewTool.status === 'Active'
                  ? 'Launch Workspace Now'
                  : 'Notify When Available'}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AI_ToolsPage;
