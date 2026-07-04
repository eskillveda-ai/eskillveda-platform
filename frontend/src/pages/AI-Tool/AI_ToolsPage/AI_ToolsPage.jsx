/* eslint-disable react-refresh/only-export-components */
import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Mic,
  GitFork,
  Search,
  Edit3,
  PenTool,
  Film
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './AI_ToolsPage.css';

// --- DATA ---
const aiTools = [
  {
    id: 1,
    name: 'AI Resume Builder',
    description: 'Create a new AI-assisted resume from scratch using templates and smart suggestions.',
    skills: ['ATS Friendly', 'Professional Templates'],
    status: 'Active',
    path: '/resume-homepage',
    availableForRoles: ['all'],
    icon: FileText,
    category: 'Resume',
  },
  {
    id: 2,
    name: 'AI Resume Rewriter',
    description: 'Update an existing resume using AI and the latest template style.',
    skills: ['Rewrite', 'Template-aware', 'Preserve Structure'],
    status: 'Active',
    path: '/resume-homepage',
    availableForRoles: ['all'],
    icon: Edit3,
    category: 'Resume',
  },
  {
    id: 3,
    name: 'AI Blog Writer',
    description: 'Generate a full blog post draft to publish or refine with one click.',
    skills: ['Draft Creation', 'SEO Friendly'],
    status: 'Active',
    path: '/blogs/create',
    availableForRoles: ['all'],
    icon: PenTool,
    category: 'Writing',
  },
  {
    id: 4,
    name: 'Blog Publisher',
    description: 'Automate blog publishing to internal blogs and external partner platforms.',
    skills: ['Publish Automation', 'Platform Integration'],
    status: 'Coming Soon',
    path: '/blogs/create',
    availableForRoles: ['all'],
    icon: GitFork,
    category: 'Writing',
  },
  {
    id: 5,
    name: 'Mock Interview Coach',
    description: 'Prepare with an AI mock interviewer and get instant feedback.',
    skills: ['Interview Simulation', 'Performance Feedback'],
    status: 'Active',
    path: '/mock-interview',
    availableForRoles: ['all'],
    icon: Mic,
    category: 'Interview',
  },
  {
    id: 6,
    name: 'Study Plan Advisor',
    description: 'Get smart learning plans and study recommendations for students.',
    skills: ['Personalized Plan', 'Skill Mapping'],
    status: 'Coming Soon',
    path: '#',
    availableForRoles: ['student'],
    icon: Search,
    category: 'Study',
  },
  {
    id: 7,
    name: 'Mentor Feedback Assistant',
    description: 'Create structured mentor feedback and coaching notes quickly.',
    skills: ['Review Support', 'Feedback Automation'],
    status: 'Coming Soon',
    path: '#',
    availableForRoles: ['mentor'],
    icon: GitFork,
    category: 'Writing',
  },
  {
    id: 8,
    name: 'AI Reel Generator',
    description: 'Completely automate 9:16 vertical video creation using Gemini AI, high-quality TTS, and custom visual stitching.',
    skills: ['Scripting', 'Vocal Synthesis', 'Caption Burner'],
    status: 'Active',
    path: '/reel-generator',
    availableForRoles: ['all'],
    icon: Film,
    category: 'Video',
  }
];

const MotionDiv = motion.div;

const ToolCard = ({ tool, onUse, onPreview, isSelected }) => {
  const Icon = tool.icon;
  const isComingSoon = tool.status === 'Coming Soon';
  const roleLabel = tool.availableForRoles.includes('all') ? 'All roles' : tool.availableForRoles.join(', ');

  return (
    <MotionDiv
      className={`tool-card ${isSelected ? 'selected-tool' : ''}`}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      aria-label={`Tool: ${tool.name}`}
      onMouseEnter={() => onPreview(tool)}
      onFocus={() => onPreview(tool)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!isComingSoon) onUse(tool);
        }
      }}
    >
      <div className="tool-card-header">
        <div className="tool-icon">
          <Icon aria-hidden="true" />
        </div>
        <div className="tool-card-title-group">
          <div className="tool-title-row">
            <h3 className="tool-title">{tool.name}</h3>
            <span className={`tool-status-pill ${isComingSoon ? 'coming-soon' : 'active'}`}>
              {tool.status}
            </span>
          </div>
          <span className="tool-category">{tool.category}</span>
        </div>
      </div>

      <p className="tool-description">{tool.description}</p>

      <div className="tool-card-meta">
        <span className="tool-role-pill">{roleLabel}</span>
        <span className="tool-badge">Best for {tool.category.toLowerCase()}</span>
      </div>

      <div className="tool-skills">
        {tool.skills.map((skill, idx) => (
          <span key={`${tool.id}-skill-${idx}`} className="tool-skill-pill">
            {skill}
          </span>
        ))}
      </div>

      <button
        className={`tool-use-btn ${isComingSoon ? 'disabled' : ''}`}
        disabled={isComingSoon}
        onClick={e => {
          e.preventDefault();
          if (!isComingSoon) onUse(tool);
        }}
        aria-disabled={isComingSoon}
        title={isComingSoon ? `${tool.name} is coming soon` : `Open ${tool.name} workspace`}
      >
        {isComingSoon ? 'Coming Soon' : 'Open Workspace'}
      </button>
    </MotionDiv>
  );
};

const AI_ToolsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTool, setSelectedTool] = useState(null);
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const role = user?.role || 'student';

  const categories = ['All', 'Resume', 'Writing', 'Video', 'Interview', 'Study'];

  const availableTools = useMemo(
    () => aiTools.filter(tool => tool.availableForRoles.includes('all') || tool.availableForRoles.includes(role)),
    [role]
  );

  const filteredTools = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();

    return availableTools
      .filter(tool => selectedCategory === 'All' || tool.category === selectedCategory)
      .filter(tool => {
        return (
          tool.name.toLowerCase().includes(normalizedSearch) ||
          tool.description.toLowerCase().includes(normalizedSearch) ||
          tool.skills.some(skill => skill.toLowerCase().includes(normalizedSearch))
        );
      });
  }, [availableTools, searchTerm, selectedCategory]);

  const activeToolsCount = useMemo(
    () => availableTools.filter(tool => tool.status === 'Active').length,
    [availableTools]
  );

  const comingSoonCount = useMemo(
    () => availableTools.filter(tool => tool.status === 'Coming Soon').length,
    [availableTools]
  );

  const featuredTools = useMemo(
    () => filteredTools.filter(tool => tool.status === 'Active').slice(0, 4),
    [filteredTools]
  );

  useEffect(() => {
    if (!selectedTool || !availableTools.some(tool => tool.id === selectedTool.id)) {
      setSelectedTool(filteredTools[0] || availableTools[0] || null);
    }
  }, [availableTools, filteredTools, selectedTool]);

  const handleSelectTool = (tool) => {
    setSelectedTool(tool);
  };

  const handlePreviewTool = (tool) => {
    setSelectedTool(tool);
  };

  const handleUseTool = (tool) => {
    if (!token) {
      navigate('/auth');
      return;
    }

    if (tool.status !== 'Active') return;

    if (tool.path && tool.path !== '#') {
      if (tool.path.startsWith('http')) {
        window.open(tool.path, '_blank');
      } else {
        navigate(tool.path);
      }
    }
  };

  return (
    <div className="ai-tools-page">
      <aside className="ai-tools-sidebar">
        <div className="sidebar-card">
          <div className="sidebar-hero">
            <span className="sidebar-eyebrow">AI Creative Studio</span>
            <h2 className="sidebar-headline">Launch learning workflows with ease</h2>
            <p className="sidebar-copy">
              Discover the most powerful eSkillVeda AI tools, neatly organized for resume building, video creation, blogging, and interview prep.
            </p>
          </div>

          <div className="sidebar-stats">
            <div className="sidebar-stat-item">
              <span>Total tools</span>
              <strong>{availableTools.length}</strong>
            </div>
            <div className="sidebar-stat-item">
              <span>Active workflows</span>
              <strong>{activeToolsCount}</strong>
            </div>
            <div className="sidebar-stat-item">
              <span>Coming soon</span>
              <strong>{comingSoonCount}</strong>
            </div>
          </div>

          <div className="sidebar-filters">
            <h3 className="sidebar-section-title">Filter by category</h3>
            <div className="category-pill-group">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-note">
            Showing tools for role: <strong>{role}</strong>. Search or choose a category to find the best workflow quickly.
          </div>
        </div>
      </aside>

      <section className="ai-tools-main">
        <div className="ai-tools-main-header">
          <div className="hero-panel">
            <div>
              <div className="ai-tools-hero-badge">AI Studio • Tools optimized for career growth</div>
              <span className="eyebrow">Your Studio</span>
              <h1>Launch AI workflows with confidence</h1>
              <p>
                Quickly find the right tool for your goal, whether you are crafting a resume, writing content, practicing interviews, or creating a video.
              </p>
            </div>
            <div className="hero-actions">
              <button className="cta-button primary-cta" onClick={() => handleUseTool(aiTools[0])}>
                Build Resume
              </button>
              <button className="cta-button secondary-cta" onClick={() => handleUseTool(aiTools[7])}>
                Create Reel
              </button>
            </div>
          </div>

          <div className="search-panel">
            <div className="search-container">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search by tool name, capacity, or outcome..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="ai-tools-search"
                aria-label="Search AI tools"
              />
            </div>
          </div>
        </div>

        <div className="ai-tools-featured">
          <div className="section-heading">
            <span className="eyebrow">Featured workflows</span>
            <h2>Jump straight into your most powerful tools</h2>
          </div>
          <div className="wireframe-subtitle">
            Hover or tap a tool to preview its workflow, then launch the workspace instantly.
          </div>
          <div className="featured-cards">
            {featuredTools.length ? (
              featuredTools.map(tool => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.id}
                    className={`featured-card ${selectedTool?.id === tool.id ? 'selected' : ''}`}
                    onMouseEnter={() => handleSelectTool(tool)}
                    onClick={() => handleSelectTool(tool)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="featured-card-icon">
                      <Icon aria-hidden="true" />
                    </div>
                    <div className="featured-card-body">
                      <h3>{tool.name}</h3>
                      <p>{tool.description}</p>
                    </div>
                    <button className="featured-card-btn" onClick={(e) => { e.stopPropagation(); handleUseTool(tool); }}>
                      Open
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="ai-tools-empty">No active tools available for the selected filter.</div>
            )}
          </div>
        </div>

        {selectedTool && (
          <div className="ai-tools-preview">
            <div className="preview-card">
              <div className="preview-card-header">
                <div className="preview-icon">
                  {React.createElement(selectedTool.icon, { 'aria-hidden': true })}
                </div>
                <div className="preview-title-group">
                  <span className="eyebrow">Selected workflow</span>
                  <h3>{selectedTool.name}</h3>
                  <div className="preview-meta">
                    <span className={`tool-status-pill ${selectedTool.status === 'Coming Soon' ? 'coming-soon' : 'active'}`}>
                      {selectedTool.status}
                    </span>
                    <span className="tool-category">{selectedTool.category}</span>
                    <span className="tool-role-pill">
                      {selectedTool.availableForRoles.includes('all') ? 'All roles' : selectedTool.availableForRoles.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <p className="preview-description">{selectedTool.description}</p>

              <div className="preview-skills">
                {selectedTool.skills.map((skill, idx) => (
                  <span key={`${selectedTool.id}-preview-skill-${idx}`} className="tool-skill-pill preview-skill-pill">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="preview-actions">
                <button
                  className="featured-card-btn"
                  onClick={() => handleUseTool(selectedTool)}
                  disabled={selectedTool.status !== 'Active'}
                >
                  {selectedTool.status === 'Coming Soon' ? 'Coming Soon' : 'Open Workspace'}
                </button>
                <button
                  type="button"
                  className="select-tool-btn"
                  onClick={() => setSelectedTool(filteredTools[0] || availableTools[0] || selectedTool)}
                >
                  Explore another tool
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="ai-tools-list">
          {filteredTools.length ? (
            filteredTools.map(tool => (
              <ToolCard
                key={tool.id}
                tool={tool}
                onUse={handleUseTool}
                onPreview={handlePreviewTool}
                isSelected={selectedTool?.id === tool.id}
              />
            ))
          ) : (
            <div className="ai-tools-empty">
              No tools found matching your search or category.
            </div>
          )}
        </div>

        <div className="ai-tools-note ai-tools-footer-note">
          This dashboard keeps the existing eSkillVeda palette while shifting the page toward a studio-like tool management experience.
        </div>
      </section>
    </div>
  );
};

export default AI_ToolsPage;
