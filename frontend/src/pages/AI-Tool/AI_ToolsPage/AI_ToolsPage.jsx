/* eslint-disable react-refresh/only-export-components */
import React, { useState, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { FileText, Mic, GitFork, Search, Edit3, PenTool, Film } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext'; // Adjusted path for consistency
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
  },
  {
    id: 6,
    name: 'Study Plan Advisor',
    description: 'Get smart learning plans and study recommendations for students.',
    skills: ['Personalized Plan', 'Skill Mapping'],
    status: 'Active',
    path: '/ai-tools',
    availableForRoles: ['student'],
    icon: Search,
  },
  {
    id: 7,
    name: 'Mentor Feedback Assistant',
    description: 'Create structured mentor feedback and coaching notes quickly.',
    skills: ['Review Support', 'Feedback Automation'],
    status: 'Active',
    path: '/ai-tools',
    availableForRoles: ['mentor'],
    icon: GitFork,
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
  }
];

// --- TOOL CARD COMPONENT ---
const ToolCard = ({ tool, onUse }) => {
  const Icon = tool.icon;
  const isComingSoon = tool.status === 'Coming Soon';

  return (
    <motion.div
      className="tool-card"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      aria-label={`Tool: ${tool.name}`}
    >
      {/* NEW: Grouped icon and title in a single header row */}
      <div className="tool-card-header">
        <div className="tool-icon">
          <Icon aria-hidden="true" />
        </div>
        <h3 className="tool-title">{tool.name}</h3>
      </div>
      
      {/* INFO: Remaining details (skills) grouped below */}
      <div className="tool-info">
        <div className="tool-skills">
          {tool.skills.map((skill, idx) => (
            <span key={`${tool.id}-skill-${idx}`} className="tool-skill-pill">
              {skill}
            </span>
          ))}
        </div>
      </div>
      
      <button
        className={`tool-use-btn ${isComingSoon ? 'disabled' : ''}`}
        disabled={isComingSoon}
        onClick={e => {
          e.preventDefault();
          if (!isComingSoon) onUse(tool);
        }}
        aria-disabled={isComingSoon}
      >
        {isComingSoon ? 'Coming Soon' : 'Use Tool'}
      </button>
    </motion.div>
  );
};

// --- MAIN AI TOOLS PAGE COMPONENT ---
const AI_ToolsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const role = user?.role || 'student';

  // Apply role-based visibility and search filtering.
  const filteredTools = useMemo(() => {
    return aiTools
      .filter(tool => tool.availableForRoles.includes('all') || tool.availableForRoles.includes(role))
      .filter(tool => {
        const normalizedSearch = searchTerm.toLowerCase();
        const matchesSearch =
          tool.name.toLowerCase().includes(normalizedSearch) ||
          tool.description.toLowerCase().includes(normalizedSearch) ||
          tool.skills.some(skill => skill.toLowerCase().includes(normalizedSearch));
        return matchesSearch;
      });
  }, [searchTerm, role]);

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
      {/* --- LEFT COLUMN --- */}
      <div className="ai-tools-left-column">
        <div className="ai-tools-header">
          <h1 className="ai-tools-title">AI Tools</h1>
          <p className="ai-tools-subtitle">
            Powerful AI-driven tools to boost your productivity
          </p>
        </div>
        {/* Category filters removed */}
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search tools..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="ai-tools-search"
          />
        </div>
      </div>

      {/* --- RIGHT COLUMN --- */}
      <div className="ai-tools-right-column">
        <div className="ai-tools-list">
          {filteredTools.length ? (
            filteredTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} onUse={handleUseTool} />
            ))
          ) : (
            <div className="ai-tools-empty">
              No tools found matching your criteria.
            </div>
          )}
        </div>
        <div className="ai-tools-note">
          <p>
            Viewing tools for role: <strong>{role}</strong>. Shared tools are available to every user.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AI_ToolsPage;
