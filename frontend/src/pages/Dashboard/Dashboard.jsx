import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import {
  Edit3, LogOut, FileText, Mic, Code2, Database,
  Palette, Smartphone, Brain, PenTool, BarChart3,
  User, Save, X, AlertCircle, CheckCircle, Loader,
  Users, CheckSquare, Plus, Sparkles, Send, Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import UserForm from './components/UserForm/UserForm.jsx';
import { studentService } from '../../services/studentService.js';
import { mentorService } from '../../services/mentorService.js';
import './Dashboard.css';

// User Profile Card Component
const UserProfileCard = ({ user, onEdit, onLogout, isLoading, courseCount = 0, avgProgress = 0, paidCourses = 0 }) => (
  <div className="user-profile-card">
    <div className="profile-info-top">
      <div className="profile-icon-wrapper">
        <User size={24} />
      </div>
      <div className="profile-details">
        <h4 className="profile-name">{user?.name || user?.displayName || 'Welcome Back!'}</h4>
        <p className="profile-email">{user?.email}</p>
        <div className="profile-metric-row">
          <span className="profile-pill">{courseCount} enrolled</span>
          <span className="profile-pill">{avgProgress}% avg progress</span>
          <span className="profile-pill">{paidCourses} paid course{paidCourses !== 1 ? 's' : ''}</span>
        </div>
        <span className={`user-role-badge ${user?.role || 'student'}`}>
          {user?.role === 'mentor' ? 'Mentor Workspace' : 'Student'}
        </span>
      </div>
    </div>

    <div className="quick-actions-divider" />

    <div className="action-buttons-row">
      <button 
        className="action-btn-sm edit-btn" 
        onClick={onEdit}
        disabled={isLoading}
      >
        <Edit3 size={14} />
        EDIT
      </button>
      <button 
        className="action-btn-sm logout-btn" 
        onClick={onLogout}
        disabled={isLoading}
      >
        {isLoading ? <Loader className="spinning" size={9} /> : <LogOut size={14} />}
        LOGOUT
      </button>
    </div>
  </div>
);

// Stats Card Component for Student Dashboard
const StatsCard = ({ stats }) => (
  <div className="stats-card">
    <div className="stat-item">
      <span className="stat-value">{stats.courses}</span>
      <span className="stat-label">Courses</span>
    </div>
    <div className="stat-item">
      <span className="stat-value">{stats.resumes}</span>
      <span className="stat-label">Resumes</span>
    </div>
    <div className="stat-item">
      <span className="stat-value">{stats.blogs}</span>
      <span className="stat-label">Blogs</span>
    </div>
  </div>
);

// Specialized Stats Card for Mentor Workspace
const MentorStatsCard = ({ stats }) => (
  <div className="stats-card">
    <div className="stat-item">
      <span className="stat-value">{stats.students}</span>
      <span className="stat-label">Students</span>
    </div>
    <div className="stat-item">
      <span className="stat-value">{stats.courses}</span>
      <span className="stat-label">Active Courses</span>
    </div>
    <div className="stat-item">
      <span className="stat-value">{stats.earnings}</span>
      <span className="stat-label">Earnings</span>
    </div>
    <div className="stat-item">
      <span className="stat-value">{stats.rating}</span>
      <span className="stat-label">Avg Rating</span>
    </div>
  </div>
);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({ resumes: 0, courses: 0, tools: 0, blogs: 0 });

  // Mentor Specific States
  const [mentorStats, setMentorStats] = useState({ students: 142, courses: 3, earnings: '₹52,400', rating: '4.9 ★' });
  const [isGeneratingPlanner, setIsGeneratingPlanner] = useState(false);
  const [plannerTopic, setPlannerTopic] = useState('');
  const [plannerWeeks, setPlannerWeeks] = useState('4');
  const [plannerResult, setPlannerResult] = useState(null);
  
  const [students] = useState([
    { id: 1, name: 'Aarav Sharma', course: 'React Development', progress: 85, status: 'active' },
    { id: 2, name: 'Diya Patel', course: 'UI/UX Design Basics', progress: 95, status: 'active' },
    { id: 3, name: 'Rohan Gupta', course: 'JavaScript Mastery', progress: 40, status: 'active' },
    { id: 4, name: 'Ananya Iyer', course: 'React Development', progress: 15, status: 'review-needed' }
  ]);
  
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);

  const courseIcons = {
    'React Development': Code2,
    'JavaScript Mastery': Code2,
    'UI/UX Design Basics': Palette,
    'Node.js Backend Development': Database,
    'Python for Data Science': BarChart3,
    'Advanced CSS & Animations': PenTool,
    'Mobile App Development': Smartphone,
    'Machine Learning Basics': Brain
  };

  const staticEnrolledCourses = [
    { id: "react-development", title: "React Development", instructor: "John Smith", progress: 75, duration: "8 weeks", skills: ["React", "JavaScript", "Hooks"] },
    { id: "javascript-mastery", title: "JavaScript Mastery", instructor: "Jane Doe", progress: 45, duration: "12 weeks", skills: ["ES6+", "Async/Await", "DOM"] },
    { id: "ui-ux-design-basics", title: "UI/UX Design Basics", instructor: "Mike Johnson", progress: 90, duration: "6 weeks", skills: ["Figma", "Prototyping", "User Research"] }
  ];

  const [myEnrolledCourses] = useState(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing enrolledCourses:", e);
      }
    }
    localStorage.setItem('enrolledCourses', JSON.stringify(staticEnrolledCourses));
    return staticEnrolledCourses;
  });

  const averageProgress = myEnrolledCourses.length
    ? Math.round(myEnrolledCourses.reduce((sum, item) => sum + (item.progress || 0), 0) / myEnrolledCourses.length)
    : 0;
  const paidCoursesCount = myEnrolledCourses.filter((course) => course.price > 0).length;

  useEffect(() => {
    const savedResumes = JSON.parse(localStorage.getItem('userResumes') || '[]');
    const enrolledCoursesData = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    const purchasedTools = JSON.parse(localStorage.getItem('purchasedTools') || '[]');
    const userBlogs = JSON.parse(localStorage.getItem('userBlogs') || '[]');

    setStats({
      resumes: savedResumes.length,
      courses: enrolledCoursesData.length || myEnrolledCourses.length,
      tools: purchasedTools.length,
      blogs: userBlogs.length
    });

    // REST API Integration: Fetch microservice profile & stats dynamically
    if (user?.role === 'mentor') {
      mentorService.getOverview().then(res => {
        if (res?.data?.stats) {
          setMentorStats(res.data.stats);
        }
      }).catch(err => console.log('Mentor Microservice offline, using cached state:', err.message));
    } else {
      studentService.getProfile().then(res => {
        if (res?.data?.stats) {
          setStats(prev => ({
            ...prev,
            courses: res.data.stats.courses || prev.courses,
            resumes: res.data.stats.resumes || prev.resumes,
            blogs: res.data.stats.blogs || prev.blogs
          }));
        }
      }).catch(err => console.log('Student Microservice offline, using cached state:', err.message));
    }
  }, [myEnrolledCourses.length, user?.role]);

  // Notification system
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Profile editing functions
  const handleEditProfile = () => {
    setActiveView('editProfile');
  };

  const handleSaveProfile = async (profileData) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Save to localStorage (in real app, this would be an API call)
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const updatedUser = { ...currentUser, ...profileData };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      setActiveView('dashboard');
      showNotification('Profile updated successfully!');
    } catch {
      showNotification('Failed to update profile. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setActiveView('dashboard');
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
      navigate('/auth');
      showNotification('Logged out successfully');
    } catch (error) {
      console.error('Error logging out:', error);
      showNotification('Error logging out. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic AI Syllabus Generator Simulator
  const handleGenerateSyllabus = (e) => {
    e.preventDefault();
    if (!plannerTopic.trim()) {
      showNotification('Please enter a valid course topic', 'error');
      return;
    }
    setIsGeneratingPlanner(true);
    
    // Simulate API logic delay
    setTimeout(() => {
      const weeksCount = parseInt(plannerWeeks);
      const topic = plannerTopic;
      
      const syllabusTemplates = [
        { 
          title: "Foundations & Core Fundamentals", 
          topics: [`Overview of ${topic} architecture`, "Development environment configuration", "Core structures & basic primitives", "Building your first basic implementation project"] 
        },
        { 
          title: "Intermediate Mastery & Advanced Hooks", 
          topics: [`State management patterns in ${topic}`, "Data persistent architectures & caching", "Integrating standard web interfaces & APIs", "Building responsive user modules"] 
        },
        { 
          title: "Enterprise Scaling, Safety & Optimization", 
          topics: [`Security protocols and error guards for ${topic}`, "Optimizing performance constraints", "Scalable folder layouts & structures", "System debugging and diagnostic tools"] 
        },
        { 
          title: "Testing, Deployments & Showcases", 
          topics: ["Writing unit & E2E integration specs", "Configuring CI/CD deployment pipelines", "Production build systems & CDN caching", "Final mentor-guided capstone review and certificate unlock"] 
        }
      ];

      const result = [];
      for (let i = 1; i <= weeksCount; i++) {
        const templateIndex = Math.min(Math.floor(((i - 1) / weeksCount) * syllabusTemplates.length), syllabusTemplates.length - 1);
        const template = syllabusTemplates[templateIndex];
        const part = ((i - 1) % Math.ceil(weeksCount / syllabusTemplates.length)) + 1;
        
        result.push({
          week: `Week ${i}`,
          title: `${template.title} (Part ${part})`,
          topics: template.topics.map(t => t.replace('${topic}', topic))
        });
      }
      
      setPlannerResult(result);
      setIsGeneratingPlanner(false);
      showNotification('Syllabus successfully generated using eSkillVeda AI Planner!');
    }, 1200);
  };

  // Populate Default Roadmaps & Courses in localStorage on Load
  useEffect(() => {
    const savedRoadmapsStr = localStorage.getItem('eskillveda_roadmaps') || '{}';
    let savedRoadmaps = {};
    try {
      savedRoadmaps = JSON.parse(savedRoadmapsStr);
    } catch (e) {
      console.error(e);
    }

    let updated = false;

    if (!savedRoadmaps['react-development']) {
      savedRoadmaps['react-development'] = {
        title: "React Development",
        subtitle: "A comprehensive roadmap to master modern components, hooks, and architectures.",
        duration: "8 weeks",
        modules: [
          { id: "rd-phase-1", title: "Phase 1: Component Fundamentals", isLabelOnly: true },
          {
            id: "rd-m1",
            title: "React Core Concepts",
            status: "current",
            branchDirection: "right",
            description: "Understand components, props, state, JSX elements, rendering cycles, and virtual DOM basics.",
            resources: {
              free: [
                { type: "Article", title: "React Official Documentation Quickstart", url: "https://react.dev" },
                { type: "Video", title: "React in 100 Seconds - fireship.io", url: "#" }
              ],
              paid: [
                { type: "Course", title: "React - The Complete Guide (Udemy)", url: "#" }
              ]
            },
            topics: [
              {
                title: "JSX & Components",
                description: "Creating functional components and composition with JSX elements.",
                subtopics: ["Function Components", "Nesting Components", "React Elements"],
                resources: { free: [], paid: [] }
              },
              {
                title: "Props & State",
                description: "Handling variables inside and across components.",
                subtopics: ["Props validation", "Internal Component State", "One-way data flow"],
                resources: { free: [], paid: [] }
              }
            ]
          },
          {
            id: "rd-m2",
            title: "Advanced Hooks & Effects",
            status: "locked",
            branchDirection: "left",
            description: "Deep dive into side-effects using useEffect, context sharing, referencing with useRef, and optimization hooks.",
            resources: {
              free: [
                { type: "Article", title: "Complete Guide to useEffect - Dan Abramov", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "useEffect Lifecycle",
                description: "Synchronizing with external systems and cleanups.",
                subtopics: ["Dependency Arrays", "Cleanup Actions", "Event Listeners"],
                resources: { free: [], paid: [] }
              }
            ]
          },
          { id: "rd-phase-2", title: "Phase 2: Scaling & Architecture", isLabelOnly: true },
          {
            id: "rd-m3",
            title: "State Management & Routing",
            status: "locked",
            branchDirection: "right",
            description: "Configure multi-page routing with React Router and handle complex global states.",
            resources: {
              free: [
                { type: "Article", title: "Redux Toolkit Tutorial", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "Context API & Redux Toolkit",
                description: "Passing data globally without prop-drilling.",
                subtopics: ["Slice creation", "Selectors and dispatchers", "Context Providers"],
                resources: { free: [], paid: [] }
              }
            ]
          }
        ]
      };
      updated = true;
    }

    if (!savedRoadmaps['javascript-mastery']) {
      savedRoadmaps['javascript-mastery'] = {
        title: "JavaScript Mastery",
        subtitle: "Master pure ES6+, async architectures, functional scopes, and event loops.",
        duration: "12 weeks",
        modules: [
          { id: "js-phase-1", title: "Phase 1: Scope & Foundations", isLabelOnly: true },
          {
            id: "js-m1",
            title: "Execution Context & Scope",
            status: "current",
            branchDirection: "right",
            description: "Understand the Javascript engine, scopes, execution context stack, lexical scope, and closures.",
            resources: {
              free: [
                { type: "Article", title: "You Don't Know JS - Scope & Closures", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "Closures",
                description: "How functions retain lexical context scopes.",
                subtopics: ["Lexical environment", "Encapsulation", "State preservation"],
                resources: { free: [], paid: [] }
              }
            ]
          },
          {
            id: "js-m2",
            title: "Asynchronous JavaScript",
            status: "locked",
            branchDirection: "left",
            description: "Tackle callbacks, promises, event loop phases, microtasks queue, and async/await syntax.",
            resources: {
              free: [
                { type: "Video", title: "What the heck is the event loop anyway? - Philip Roberts", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "Promises & Event Loop",
                description: "Managing async queues and concurrency.",
                subtopics: ["Microtask queue", "Promise chaining", "Error handling in async/await"],
                resources: { free: [], paid: [] }
              }
            ]
          }
        ]
      };
      updated = true;
    }

    if (!savedRoadmaps['ui-ux-design-basics']) {
      savedRoadmaps['ui-ux-design-basics'] = {
        title: "UI/UX Design Basics",
        subtitle: "Master human-computer interaction, visual grids, wireframes, and prototyping.",
        duration: "6 weeks",
        modules: [
          { id: "ux-phase-1", title: "Phase 1: Design Systems & Research", isLabelOnly: true },
          {
            id: "ux-m1",
            title: "User Research & Wireframes",
            status: "current",
            branchDirection: "right",
            description: "Conduct user interviews, design personas, formulate user journeys, and mock basic low-fi wireframes.",
            resources: {
              free: [
                { type: "Article", title: "Intro to User Personas - Nielsen Norman Group", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "User Journey Maps",
                description: "Mapping step-by-step user actions and touchpoints.",
                subtopics: ["Pain points", "Task flows", "Optimizing transitions"],
                resources: { free: [], paid: [] }
              }
            ]
          },
          {
            id: "ux-m2",
            title: "Figma Prototyping",
            status: "locked",
            branchDirection: "left",
            description: "High-fidelity modern designs, interactive components, typography systems, and responsive layouts.",
            resources: {
              free: [
                { type: "Video", title: "Figma UI Tutorial for Beginners", url: "#" }
              ],
              paid: []
            },
            topics: [
              {
                title: "Visual Grids & Hierarchy",
                description: "Structuring readable, balanced screen designs.",
                subtopics: ["8pt Grid system", "Contrast and Typography", "Interactive states"],
                resources: { free: [], paid: [] }
              }
            ]
          }
        ]
      };
      updated = true;
    }

    if (updated) {
      localStorage.setItem('eskillveda_roadmaps', JSON.stringify(savedRoadmaps));
    }
  }, []);

  // Publish dynamic generated course to platform public catalog
  const handlePublishCourse = () => {
    if (!plannerTopic.trim() || !plannerResult || plannerResult.length === 0) {
      showNotification('No course generated yet to publish', 'error');
      return;
    }

    const courseId = plannerTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // 1. Appending course metadata card list
    const savedCoursesStr = localStorage.getItem('eskillveda_courses') || '[]';
    let savedCourses = [];
    try {
      savedCourses = JSON.parse(savedCoursesStr);
    } catch (e) {
      console.error(e);
    }

    if (savedCourses.some(c => c.id === courseId)) {
      showNotification(`A course with ID "${courseId}" already exists!`, 'error');
      return;
    }

    const newCourseCard = {
      id: courseId,
      title: plannerTopic,
      skills: [plannerTopic, "Self-Paced", "AI Mentored"],
      category: "Artificial Intelligence",
      status: "Active",
      duration: `${plannerWeeks} weeks`,
      level: "Intermediate"
    };

    savedCourses.push(newCourseCard);
    localStorage.setItem('eskillveda_courses', JSON.stringify(savedCourses));

    // 2. Generate and store full dynamic SVG Roadmap matching RAG exactly
    const savedRoadmapsStr = localStorage.getItem('eskillveda_roadmaps') || '{}';
    let savedRoadmaps = {};
    try {
      savedRoadmaps = JSON.parse(savedRoadmapsStr);
    } catch (e) {
      console.error(e);
    }

    const modules = [];

    // Header phase banner
    modules.push({
      id: `${courseId}-phase-1`,
      title: "Phase 1: Foundation Concepts",
      isLabelOnly: true
    });

    plannerResult.forEach((weekData, idx) => {
      if (idx === Math.floor(plannerResult.length / 2)) {
        modules.push({
          id: `${courseId}-phase-2`,
          title: "Phase 2: Core Applications & Scaling",
          isLabelOnly: true
        });
      }

      // Formatting RAG-style connected topics list
      const formattedTopics = weekData.topics.map((t) => {
        const subconcepts = [
          `Understanding ${t}`,
          `Practical patterns for ${t}`,
          `Implementation & exercises`
        ];
        
        return {
          title: t,
          description: `Deeply explore ${t}. Study core engineering patterns, best practices, and integration models to build end-to-end expertise.`,
          subtopics: subconcepts,
          resources: {
            free: [
              {
                type: "Article",
                title: `Mastering ${t} - Step-by-Step Guide`,
                url: "#"
              },
              {
                type: "Video",
                title: `${t} Tutorial`,
                url: "#"
              }
            ],
            paid: [
              {
                type: "Course",
                title: `${t} Advanced Blueprint`,
                url: "#"
              }
            ]
          }
        };
      });

      modules.push({
        id: `${courseId}-module-${idx + 1}`,
        title: weekData.title,
        status: idx === 0 ? "current" : "locked",
        branchDirection: idx % 2 === 0 ? "right" : "left",
        description: `Welcome to ${weekData.title}. This module deep dives into the topics and concepts required to build real-world applications. Through hands-on exercises and expert-vetted resources, you will build deep proficiency in all component layers.`,
        resources: {
          free: [
            {
              type: "Article",
              title: `Complete Guide to ${weekData.title}`,
              url: "#"
            },
            {
              type: "Video",
              title: `${weekData.title} Video Crash Course`,
              url: "#"
            }
          ],
          paid: [
            {
              type: "Course",
              title: `${weekData.title} Production Deep Dive`,
              url: "#"
            }
          ]
        },
        topics: formattedTopics
      });
    });

    savedRoadmaps[courseId] = {
      title: plannerTopic,
      subtitle: `A comprehensive AI-generated learning roadmap for ${plannerTopic}`,
      duration: `${plannerWeeks} weeks`,
      modules: modules
    };

    localStorage.setItem('eskillveda_roadmaps', JSON.stringify(savedRoadmaps));

    // Update active courses metric
    setMentorStats(prev => ({
      ...prev,
      courses: prev.courses + 1
    }));

    showNotification(`"${plannerTopic}" has been successfully published to the platform!`, 'success');
  };

  // Student Feedback Submission Handler
  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      showNotification('Please enter a valid feedback review', 'error');
      return;
    }
    setIsLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      showNotification(`Feedback successfully recorded for ${selectedStudent.name}!`);
      setIsLoading(false);
      setSelectedStudent(null);
      setFeedbackText('');
      setFeedbackRating(5);
    }, 1000);
  };

  const quickActions = [
    { title: 'Resume Builder', icon: FileText, onClick: () => navigate('/resume-homepage') },
    { title: 'AI Tools', icon: Brain, onClick: () => navigate('/ai-tools') },
    { title: 'Mock Interview', icon: Mic, onClick: () => navigate('/mock-interview') },
  ];

  // Customized Quick Actions for Mentor Workspace
  const mentorQuickActions = [
    { title: 'Cohort Insights', icon: Users, onClick: () => showNotification('Opening Cohort Analytics panel...') },
    { title: 'Schedule Call', icon: CheckSquare, onClick: () => showNotification('Opening Schedule Calendar...') },
    { title: 'Course Creator', icon: Plus, onClick: () => showNotification('Redirecting to new Course Creator UI...') }
  ];

  // Notification Component
  const NotificationToast = () => {
    if (!notification) return null;
    return (
      <div className={`notification-toast ${notification.type}`}>
        {notification.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
        <span>{notification.message}</span>
      </div>
    );
  };

  const QuickActionsPanel = ({ actions = quickActions }) => (
    <div className="Quick-card">
      <h3 className="Quick-title">Quick Actions</h3>

      <div className="quick-actions-list">
        {actions.map(({ title, icon: ActionIcon, onClick }) => {
          const Icon = ActionIcon;
          return (
            <div className="quick-action-row" key={title}>
              <div className="qa-left">
                <span className="qa-icon-wrap"><Icon size={16} /></span>
                <span className="quick-action-title">{title}</span>
              </div>
              <button className="quick-action-btn" onClick={onClick} disabled={isLoading}>
                {isLoading ? <Loader className="spinning" size={14} /> : 'Open'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Edit Profile View
  if (activeView === 'editProfile') {
    return (
      <div className="dashboard-container" data-theme={theme}>
        <NotificationToast />
        
        <div className="edit-profile-overlay">
          <div className="edit-profile-container">
            <div className="edit-profile-header">
              <div className="edit-profile-title">
                <User size={24} />
                <h2>Edit Profile</h2>
              </div>
              <button 
                className="close-edit-btn"
                onClick={handleCancelEdit}
                disabled={isLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className="edit-profile-content">
              <UserForm 
                user={user}
                onSave={handleSaveProfile}
                onCancel={handleCancelEdit}
                onClose={handleCancelEdit}
                isLoading={isLoading}
              />
            </div>

            <div className="edit-profile-actions">
              <button 
                className="cancel-btn"
                onClick={handleCancelEdit}
                disabled={isLoading}
              >
                <X size={16} />
                Cancel
              </button>
              <button 
                className="save-btn"
                onClick={() => {}}
                disabled={isLoading}
              >
                {isLoading ? <Loader className="spinning" size={16} /> : <Save size={16} />}
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Determine Dashboard Render based on Role
  const isMentor = user?.role === 'mentor' || user?.role === 'admin';

  if (isMentor) {
    // Mentor Workspace Rendering
    return (
      <div className="dashboard-container" data-theme={theme}>
        <NotificationToast />

        <div className="dashboard-layout">
          {/* Main Work Space Left Column */}
          <div className="left-column">
            {/* Mentor Welcome Card */}
            <div className="mentor-welcome-card">
              <span className="mentor-welcome-badge">Mentor Workspace</span>
              <h2 className="mentor-welcome-title">Welcome back, {user?.name || 'Academic Expert'}!</h2>
              <p className="mentor-welcome-desc">
                Review and track cohort statistics, generate dynamic AI-powered course syllabus systems, and deliver real-time progress reviews.
              </p>
            </div>

            {/* AI Syllabus Planner Card */}
            <div className="ai-planner-card">
              <div className="ai-planner-header">
                <Sparkles size={20} className="ai-planner-title" />
                <h3 className="ai-planner-title">AI Course Syllabus Planner</h3>
              </div>

              <form className="ai-planner-form" onSubmit={handleGenerateSyllabus}>
                <div className="ai-planner-row">
                  <input
                    type="text"
                    className="ai-planner-input"
                    placeholder="Enter Course Topic (e.g. Next.js, Machine Learning, UI design)"
                    value={plannerTopic}
                    onChange={(e) => setPlannerTopic(e.target.value)}
                    disabled={isGeneratingPlanner}
                  />
                  <select
                    className="ai-planner-select"
                    value={plannerWeeks}
                    onChange={(e) => setPlannerWeeks(e.target.value)}
                    disabled={isGeneratingPlanner}
                  >
                    <option value="4">4 Weeks</option>
                    <option value="8">8 Weeks</option>
                    <option value="12">12 Weeks</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="ai-planner-btn"
                  disabled={isGeneratingPlanner}
                >
                  {isGeneratingPlanner ? (
                    <>
                      <Loader className="spinning" size={16} />
                      Generating Outline...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Generate Structured Syllabus
                    </>
                  )}
                </button>
              </form>

              {/* Dynamic Planner Results */}
              {plannerResult && (
                <div className="ai-planner-result">
                  <h4 className="ai-planner-result-title">
                    <CheckCircle size={16} style={{ color: 'var(--primary-blue)' }} />
                    Syllabus Outline: {plannerTopic} ({plannerWeeks} Weeks)
                  </h4>
                  <div className="ai-planner-syllabus-list">
                    {plannerResult.map((weekData) => (
                      <div key={weekData.week} className="ai-planner-week-card">
                        <span className="ai-planner-week-header">{weekData.week}</span>
                        <div className="ai-planner-week-title">{weekData.title}</div>
                        <ul className="ai-planner-topics">
                          {weekData.topics.map((t, idx) => (
                            <li key={idx} style={{ listStyleType: 'disc', marginLeft: '1rem', padding: '0.1rem 0' }}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <div className="ai-planner-publish-box" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="ai-planner-publish-btn"
                        onClick={handlePublishCourse}
                        style={{
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          color: '#fff',
                          border: 'none',
                          padding: '0.8rem 2.2rem',
                          borderRadius: '24px',
                          fontSize: '0.95rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.6)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.4)';
                        }}
                      >
                        <Plus size={18} />
                        Publish Course to Platform
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Student Roster Card */}
            <div className="roster-card" style={{ marginTop: '1.5rem' }}>
              <div className="roster-header">
                <Users size={20} className="roster-title" />
                <h3 className="roster-title">Student Management Roster</h3>
              </div>

              <div className="roster-table-wrapper">
                <table className="roster-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Enrolled Course</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td style={{ fontWeight: '600' }}>{student.name}</td>
                        <td>{student.course}</td>
                        <td>
                          <div className="roster-progress-wrap">
                            <div className="roster-progress-bar">
                              <div className="roster-progress-fill" style={{ width: `${student.progress}%` }} />
                            </div>
                            <span style={{ fontSize: '0.8rem', minWidth: '30px' }}>{student.progress}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`roster-status-badge ${student.status}`}>
                            {student.status === 'review-needed' ? 'Needs Review' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="roster-action-btn"
                            onClick={() => {
                              setSelectedStudent(student);
                              setFeedbackText('');
                              setFeedbackRating(5);
                            }}
                          >
                            Give Feedback
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Quick Actions & Stats Column */}
          <div className="right-column">
              <UserProfileCard
              user={user}
              onEdit={handleEditProfile}
              onLogout={handleLogout}
              isLoading={isLoading}
              courseCount={myEnrolledCourses.length}
              avgProgress={averageProgress}
              paidCourses={paidCoursesCount}
            />
            <QuickActionsPanel actions={mentorQuickActions} />
            <MentorStatsCard stats={mentorStats} />
          </div>
        </div>

        {/* Feedback Modal Overlay */}
        {selectedStudent && (
          <div className="feedback-overlay">
            <div className="feedback-container">
              <div className="feedback-header">
                <h3>Submit Feedback: {selectedStudent.name}</h3>
                <button className="feedback-close" onClick={() => setSelectedStudent(null)}>
                  <X size={20} />
                </button>
              </div>

              <form className="feedback-form" onSubmit={handleFeedbackSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    Student Rating:
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem', margin: '0.2rem 0' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={24}
                        onClick={() => setFeedbackRating(star)}
                        style={{
                          cursor: 'pointer',
                          fill: star <= feedbackRating ? 'var(--es-yellow, #fbbf24)' : 'none',
                          color: star <= feedbackRating ? 'var(--es-yellow, #fbbf24)' : '#d1d5db',
                          transition: 'color 0.15s ease'
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    Detailed Reviews / Observations:
                  </label>
                  <textarea
                    className="feedback-textarea"
                    placeholder="Write critical, actionable feedback points (e.g. Excellent CSS transition control, study modular routing next)..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    required
                  />
                </div>

                <div className="feedback-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setSelectedStudent(null)}
                    disabled={isLoading}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="save-btn"
                    style={{ background: 'var(--primary-blue)', color: '#fff' }}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader className="spinning" size={16} />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Feedback
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Student Dashboard Rendering (Default)
  return (
    <div className="dashboard-container" data-theme={theme}>
      <NotificationToast />
      
      <div className="dashboard-layout">
        {/* Left column */}
        <div className="left-column">
          <div className="C-card">
            <h3 className="Course-title">My Learning Journey</h3>

            <div className="enrolled-courses-list">
              {myEnrolledCourses.map(course => {
                const Icon = courseIcons[course.title] || Code2;
                return (
                  <div className="enrolled-course-card" key={course.id}>
                    <div className="enrolled-course-icon"><Icon size={20} /></div>

                    <div>
                      <h4 className="enrolled-course-title">{course.title}</h4>
                      <p className="enrolled-course-details">
                        By {course.instructor} • {course.duration}
                      </p>

                      <div className="enrolled-course-skills">
                        {course.skills.map(s => (
                          <span key={s} className="skill-pill">{s}</span>
                        ))}
                      </div>

                      <div>
                        <div className="progress-header">
                          <span className="progress-text">Progress</span>
                          <span className="progress-text">{course.progress}%</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <button 
                        className="continue-learning-btn"
                        onClick={() => navigate(`/roadmap/${course.id}`)}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="right-column">
          <UserProfileCard 
            user={user} 
            onEdit={handleEditProfile} 
            onLogout={handleLogout} 
            isLoading={isLoading} 
            courseCount={myEnrolledCourses.length}
            avgProgress={averageProgress}
            paidCourses={paidCoursesCount}
          />
          <QuickActionsPanel />
          <StatsCard stats={stats} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;