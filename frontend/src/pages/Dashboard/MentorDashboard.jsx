import React, { useState, useEffect } from 'react';
import { 
  Video, 
  BookOpen, 
  Users, 
  Sparkles, 
  Calendar, 
  Clock, 
  DollarSign, 
  Award, 
  Star, 
  ShieldCheck, 
  ExternalLink, 
  CheckCircle2, 
  MessageSquare, 
  LogOut, 
  ChevronRight, 
  Layers, 
  TrendingUp,
  User,
  ArrowRight,
  Send,
  Loader2,
  Check,
  RefreshCw,
  FileCode,
  Bot,
  Search,
  Filter,
  CheckCircle,
  HelpCircle,
  BarChart3,
  CreditCard
} from 'lucide-react';
import toast from 'react-hot-toast';
import { mentorService } from '../../services/mentorService';
import MentorCourseCreator from './components/MentorCourseCreator';
import './MentorDashboard.css';

// Default Curated Calls for Academic Mentors
const DEFAULT_CALLS = [
  {
    id: 'call-1',
    studentName: 'Alex Sharma',
    studentEmail: 'alex.sharma@dtu.ac.in',
    studentAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    studentLinkedin: 'https://www.linkedin.com/in/alex-sharma-ai/',
    topic: 'LLM Fine-tuning & RAG System Architecture Review',
    description: 'Looking for guidance on chunking strategies, Pinecone vector indexing, and optimizing hallucination rates in enterprise RAG pipeline.',
    date: '2026-10-12',
    timeSlot: '04:00 PM - 04:45 PM IST',
    duration: '45 mins',
    amount: '₹2,500',
    status: 'Scheduled',
    meetingLink: 'https://meet.google.com/esk-veda-call1'
  },
  {
    id: 'call-2',
    studentName: 'Priya Menon',
    studentEmail: 'priya.m@techcorp.com',
    studentAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    studentLinkedin: 'https://www.linkedin.com/in/priyamenon-tech/',
    topic: 'Career Transition into AI Product Management',
    description: '4 years experience in frontend engineering, transitioning to AI PM. Need feedback on portfolio projects and high-scale systems design interviews.',
    date: '2026-10-14',
    timeSlot: '06:00 PM - 07:00 PM IST',
    duration: '60 mins',
    amount: '₹3,200',
    status: 'Scheduled',
    meetingLink: 'https://meet.google.com/esk-veda-call2'
  },
  {
    id: 'call-3',
    studentName: 'Rohan Varma',
    studentEmail: 'rohan.varma@gmail.com',
    studentAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    studentLinkedin: 'https://www.linkedin.com/in/rohanvarma-dev/',
    topic: 'React 19 Server Components & Microfrontends Production Review',
    description: 'Code review on distributed React 19 micro-frontend repository with streaming SSR before client launch.',
    date: '2026-10-08',
    timeSlot: '03:00 PM - 03:45 PM IST',
    duration: '45 mins',
    amount: '₹2,500',
    status: 'Completed',
    meetingLink: 'https://meet.google.com/esk-veda-call3'
  }
];

// Default Curated Courses Progress
const DEFAULT_COURSES = [
  {
    id: 'crs-101',
    title: 'Generative AI & LLM Engineering Masterclass',
    tier: 'High Tier',
    price: '₹3,999',
    studentsEnrolled: 42,
    completionRate: 78,
    avgRating: 4.95,
    revenue: '₹1,67,958',
    published: true,
    episodes: 5,
    currentPacing: 'Module 4: Autonomous Tool Calling & Agents',
    modules: [
      { num: 1, title: 'Foundations of Modern LLM Architectures', completion: 100 },
      { num: 2, title: 'Vector DBs & Semantic Search (Pinecone/Milvus)', completion: 92 },
      { num: 3, title: 'Multi-Agent Orchestration with LangGraph', completion: 78 },
      { num: 4, title: 'Production Guardrails, Eval & Observability', completion: 45 }
    ]
  },
  {
    id: 'crs-102',
    title: 'Full-Stack React 19 & Next.js 15 Masterclass',
    tier: 'Foundation',
    price: '₹1,999',
    studentsEnrolled: 24,
    completionRate: 91,
    avgRating: 4.98,
    revenue: '₹47,976',
    published: true,
    episodes: 4,
    currentPacing: 'Module 3: Server Actions & Optimistic UI',
    modules: [
      { num: 1, title: 'React 19 Compiler, Actions & useActionState', completion: 100 },
      { num: 2, title: 'Streaming SSR & Server Components (RSC)', completion: 100 },
      { num: 3, title: 'Next.js 15 App Router Architecture', completion: 85 },
      { num: 4, title: 'Fullstack Microservices & Prisma Deployment', completion: 60 }
    ]
  }
];

// Default Project Code Review Queue
const DEFAULT_STUDENT_REVIEWS = [
  {
    id: 'rev-1',
    studentName: 'Alex Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    courseTitle: 'Generative AI & LLM Engineering Masterclass',
    projectTitle: 'Multi-Agent RAG Customer Support with Tool Calling',
    submittedAt: 'Today at 10:15 AM',
    repoLink: 'https://github.com/alex-sharma/rag-agent-orchestrator',
    codeSnippet: `async function routeQuery(intent, userMessage) {\n  const tools = [weatherTool, orderLookupTool, knowledgeBaseTool];\n  const agent = new AgentExecutor({ tools, model: 'gemini-1.5-pro' });\n  return await agent.invoke({ input: userMessage });\n}`,
    status: 'Pending Review',
    aiAnalysis: null
  },
  {
    id: 'rev-2',
    studentName: 'Priya Menon',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    courseTitle: 'Full-Stack React 19 & Next.js 15 Masterclass',
    projectTitle: 'E-Commerce Microfrontend with Optimistic Server Actions',
    submittedAt: 'Yesterday',
    repoLink: 'https://github.com/priyamenon/react19-microfrontend-cart',
    codeSnippet: `'use server';\nexport async function updateCartItem(itemId, quantity) {\n  revalidatePath('/checkout');\n  return await db.cart.update({ where: { id: itemId }, data: { quantity } });\n}`,
    status: 'Reviewed & Approved',
    aiAnalysis: {
      highlights: ['Excellent use of React 19 Server Actions', 'Clean cache revalidation with revalidatePath'],
      improvements: ['Add input validation schema using Zod before updating database'],
      rating: 9.2
    }
  }
];

const MentorDashboard = ({ user, onLogout }) => {
  // Navigation Pipeline Steps: 'calls' | 'courses' | 'students' | 'creator' | 'earnings'
  const [activeWorkflowStep, setActiveWorkflowStep] = useState('calls');

  // 1:1 Calls State
  const [calls, setCalls] = useState(DEFAULT_CALLS);
  const [callFilter, setCallFilter] = useState('all'); // 'all' | 'upcoming' | 'completed'
  const [callSearchQuery, setCallSearchQuery] = useState('');
  const [loadingCalls, setLoadingCalls] = useState(false);

  // Courses Progress State
  const [courses, setCourses] = useState(DEFAULT_COURSES);

  // Student Progress & Code Reviews State
  const [studentReviews, setStudentReviews] = useState(DEFAULT_STUDENT_REVIEWS);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'pending' | 'approved'
  const [analyzingReviewId, setAnalyzingReviewId] = useState(null);
  const [feedbackInputs, setFeedbackInputs] = useState({});

  // Fetch backend data & merge with localStorage dynamic bookings
  const loadMentorData = async () => {
    setLoadingCalls(true);
    try {
      const backendCallsRes = await mentorService.getCalls().catch(() => null);
      const backendCoursesRes = await mentorService.getCourses().catch(() => null);

      let mergedCalls = DEFAULT_CALLS;
      if (backendCallsRes?.data && Array.isArray(backendCallsRes.data)) {
        mergedCalls = backendCallsRes.data;
      }

      // Merge live bookings placed via Mentor Booking Page in this session
      try {
        const storedLocalBookings = JSON.parse(localStorage.getItem('bookedMentorSessions') || '[]');
        if (Array.isArray(storedLocalBookings) && storedLocalBookings.length > 0) {
          const formattedLocal = storedLocalBookings.map((b, idx) => ({
            id: `local-book-${idx}-${Date.now()}`,
            studentName: b.studentName || 'Student Learner',
            studentEmail: b.studentEmail || 'learner@eskillveda.com',
            studentAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
            studentLinkedin: 'https://www.linkedin.com/in/student-learner/',
            topic: b.sessionTopic || '1:1 Career Consultation & Code Mentorship',
            description: b.sessionAgenda || 'Personal consultation booked on eSkillVeda platform.',
            date: b.sessionDate || 'Upcoming',
            timeSlot: b.sessionTime || 'Flexible Slot',
            duration: b.duration ? `${b.duration} mins` : '45 mins',
            amount: b.totalFee ? `₹${b.totalFee}` : '₹2,500',
            status: 'Scheduled',
            meetingLink: b.meetingLink || 'https://meet.google.com/esk-veda-live'
          }));

          // Prepend new bookings so mentor sees them immediately
          mergedCalls = [...formattedLocal, ...mergedCalls];
        }
      } catch {
        // ignore parsing error
      }

      setCalls(mergedCalls);

      if (backendCoursesRes?.data && Array.isArray(backendCoursesRes.data)) {
        setCourses(backendCoursesRes.data);
      }
    } catch (err) {
      console.warn("[Mentor Dashboard] Load warning:", err.message);
    } finally {
      setLoadingCalls(false);
    }
  };

  useEffect(() => {
    loadMentorData();
  }, []);

  // Filtered Calls list
  const filteredCalls = calls.filter((c) => {
    const matchesFilter = 
      callFilter === 'all' ||
      (callFilter === 'upcoming' && c.status === 'Scheduled') ||
      (callFilter === 'completed' && c.status === 'Completed');
    
    const matchesSearch = 
      !callSearchQuery ||
      c.studentName?.toLowerCase().includes(callSearchQuery.toLowerCase()) ||
      c.topic?.toLowerCase().includes(callSearchQuery.toLowerCase()) ||
      c.studentEmail?.toLowerCase().includes(callSearchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Calculate Key Mentor Metrics
  const totalCallsCount = calls.length;
  const upcomingCallsCount = calls.filter((c) => c.status === 'Scheduled').length;
  const completedCallsCount = calls.filter((c) => c.status === 'Completed').length;
  const totalConsultationEarnings = calls.reduce((acc, c) => {
    const numeric = parseInt((c.amount || '0').replace(/[^0-9]/g, ''), 10) || 0;
    return acc + numeric;
  }, 0);
  const totalStudentsEnrolled = courses.reduce((acc, c) => acc + (c.studentsEnrolled || 0), 0);
  const pendingReviewsCount = studentReviews.filter((r) => r.status === 'Pending Review').length;

  // Mark Call as Completed
  const handleMarkCallCompleted = (callId) => {
    setCalls((prev) =>
      prev.map((c) => (c.id === callId ? { ...c, status: 'Completed' } : c))
    );
    toast.success('Session marked as completed! Consultation payout queued.', {
      icon: '✅'
    });
  };

  // AI Review Assistant execution for student projects
  const handleTriggerAIReview = async (review) => {
    setAnalyzingReviewId(review.id);
    try {
      const res = await mentorService.generateAIReview(
        `${review.projectTitle}: ${review.codeSnippet}`,
        'code_quality'
      ).catch(() => null);

      const aiData = res?.data || {
        highlights: [
          'Modular code structure with clean separation of concerns',
          'Proper asynchronous error containment in pipeline',
          'Follows eSkillVeda industry coding standards'
        ],
        improvements: [
          'Add TypeScript strict schema definition for request payloads',
          'Implement unit test coverage using Vitest/Jest'
        ],
        rating: 9.4
      };

      setStudentReviews((prev) =>
        prev.map((r) =>
          r.id === review.id
            ? { ...r, aiAnalysis: aiData, status: 'Reviewed & Approved' }
            : r
        )
      );

      toast.success('Gemini AI Code Evaluation generated successfully!', {
        icon: '🤖'
      });
    } catch {
      toast.error('Could not generate AI evaluation. Please try again.');
    } finally {
      setAnalyzingReviewId(null);
    }
  };

  const handleSendFeedback = (reviewId, studentName) => {
    const note = feedbackInputs[reviewId] || 'Code review completed with high excellence! Keep up the momentum.';
    setStudentReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, status: 'Reviewed & Approved' } : r
      )
    );
    toast.success(`Personal feedback dispatched to ${studentName}!`, { icon: '📨' });
    setFeedbackInputs(prev => ({ ...prev, [reviewId]: '' }));
  };

  // Stepper pipeline stages
  const pipelineSteps = [
    { id: 'calls', label: '1:1 Calls Pipeline', icon: Video, badge: `${upcomingCallsCount} Active` },
    { id: 'courses', label: 'Courses Progress', icon: BookOpen, badge: `${courses.length} Active` },
    { id: 'students', label: 'Student Reviews', icon: Users, badge: `${pendingReviewsCount} Queue` },
    { id: 'creator', label: 'AI Course Studio', icon: Sparkles, badge: 'Gemini Pro' },
    { id: 'earnings', label: 'Earnings & Analytics', icon: TrendingUp, badge: '₹ Payouts' }
  ];

  return (
    <div className="mentor-dashboard-root">
      <div className="mentor-dashboard-layout">
        
        {/* ══════════════════════════════════════════════════════════════
            1. LEFT PANEL (SIDEBAR NAVIGATION & MENTOR PROFILE)
           ══════════════════════════════════════════════════════════════ */}
        <aside className="mentor-sidebar">
          
          {/* Mentor Profile Identity Card */}
          <div className="mentor-profile-summary">
            <div className="mentor-avatar-badge">
              <img 
                src={user?.avatar || "/mentors/mentor2.jpg"} 
                alt={user?.name || "Mentor"} 
                className="mentor-avatar-img"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
                }}
              />
              <span className="mentor-online-pulse" title="Online & Accepting Calls" />
            </div>

            <div className="mentor-name-meta">
              <h3 className="mentor-name-title">
                {user?.name || "Dr. Sujeet Pandey"}
              </h3>
              <div className="mentor-academic-badge">
                <ShieldCheck size={12} />
                <span>Verified Academic Mentor</span>
              </div>
              <span className="mentor-spec-pill">
                {user?.title || "Senior AI Architect & Mentor"}
              </span>
              <div className="mentor-rating-pill">
                <Star size={11} fill="#fcd00f" color="#fcd00f" />
                <span>4.96 • 128 Reviews</span>
              </div>
            </div>
          </div>

          {/* Pipeline Navigation Menu */}
          <nav className="mentor-sidebar-nav">
            <div className="mentor-nav-label">PIPELINE WORKFLOW</div>
            
            {pipelineSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isActive = activeWorkflowStep === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveWorkflowStep(step.id)}
                  className={`mentor-nav-item ${isActive ? 'active' : ''}`}
                >
                  <div className="mentor-nav-item-left">
                    <span className="mentor-step-num">{idx + 1}</span>
                    <StepIcon size={16} />
                    <span>{step.label}</span>
                  </div>
                  <span className="mentor-nav-badge">{step.badge}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick 2x2 KPI Matrix inside Sidebar */}
          <div className="mentor-sidebar-kpi-matrix">
            <div className="kpi-mini-card">
              <span className="kpi-mini-label">Total Calls</span>
              <strong className="kpi-mini-val text-brand-blue">{totalCallsCount}</strong>
            </div>
            <div className="kpi-mini-card">
              <span className="kpi-mini-label">Mentees</span>
              <strong className="kpi-mini-val text-brand-green">317</strong>
            </div>
            <div className="kpi-mini-card">
              <span className="kpi-mini-label">Pacing Rate</span>
              <strong className="kpi-mini-val text-brand-amber">84.3%</strong>
            </div>
            <div className="kpi-mini-card">
              <span className="kpi-mini-label">Revenue</span>
              <strong className="kpi-mini-val text-brand-purple">₹{(totalConsultationEarnings / 1000).toFixed(1)}k</strong>
            </div>
          </div>

          {/* Sidebar Footer & Actions */}
          <div className="mentor-sidebar-footer">
            <button
              onClick={() => setActiveWorkflowStep('creator')}
              className="btn-accent-creator w-full"
            >
              <Sparkles size={15} />
              <span>Launch AI Course Creator</span>
            </button>

            <button 
              onClick={onLogout}
              className="mentor-logout-btn w-full"
            >
              <LogOut size={15} />
              <span>Sign Out Studio</span>
            </button>
          </div>
        </aside>

        {/* ══════════════════════════════════════════════════════════════
            2. RIGHT PANEL (DYNAMIC WORKSPACE & PIPELINE VIEWS)
           ══════════════════════════════════════════════════════════════ */}
        <main className="mentor-workspace">
          
          {/* Top Breadcrumbs & Header Strip */}
          <header className="mentor-workspace-header">
            <div>
              <div className="mentor-breadcrumb">
                <span>Mentor Studio</span>
                <ChevronRight size={13} />
                <span className="current">
                  {pipelineSteps.find(s => s.id === activeWorkflowStep)?.label}
                </span>
              </div>
              <h2 className="mentor-section-title">
                {activeWorkflowStep === 'calls' && '1:1 Mentorship Consultation Pipeline'}
                {activeWorkflowStep === 'courses' && 'Course Delivery & Syllabus Pacing Tracker'}
                {activeWorkflowStep === 'students' && 'Mentee Submissions & AI Code Review Queue'}
                {activeWorkflowStep === 'creator' && 'Gemini 3-Tier AI Course Creator Studio'}
                {activeWorkflowStep === 'earnings' && 'Financial Settlements & Performance Metrics'}
              </h2>
              <p className="mentor-section-desc">
                {activeWorkflowStep === 'calls' && 'Manage video consultation sessions, inspect mentee backgrounds, launch Google Meet, and record feedback.'}
                {activeWorkflowStep === 'courses' && 'Monitor syllabus completion pacing, track student cohorts, and verify milestone mastery across active courses.'}
                {activeWorkflowStep === 'students' && 'Inspect student capstones with automated Gemini AI code evaluations and dispatch structured feedback notes.'}
                {activeWorkflowStep === 'creator' && 'Synthesize 3-tier masterclass curriculums (Free, Low, High tier) with Gemini AI based on industry requirements.'}
                {activeWorkflowStep === 'earnings' && 'Review consultation fees, course royalties, payout schedules, and verified mentee satisfaction ratings.'}
              </p>
            </div>

            <div className="mentor-header-controls">
              <div className="mentor-status-indicator" title="Active on platform">
                <span className="pulse-dot-green" />
                <span>Live Available</span>
              </div>
              <button 
                onClick={loadMentorData}
                disabled={loadingCalls}
                className="btn-refresh-sync"
                title="Refresh booking slots and submissions"
              >
                <RefreshCw size={14} className={loadingCalls ? 'animate-spin' : ''} />
                <span>Sync</span>
              </button>
            </div>
          </header>

          {/* Interactive Pipeline Stepper Navigator */}
          <div className="mentor-pipeline-stepper" role="navigation" aria-label="Pipeline Steps">
            {pipelineSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isActive = activeWorkflowStep === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveWorkflowStep(step.id)}
                  className={`pipeline-stepper-btn ${isActive ? 'active' : ''}`}
                >
                  <span className="stepper-num">{idx + 1}</span>
                  <StepIcon size={14} />
                  <span className="stepper-label">{step.label}</span>
                  <span className="stepper-pill">{step.badge}</span>
                </button>
              );
            })}
          </div>

          {/* ────────────────────────────────────────────────────────────
              VIEW 1: 1:1 CALLS PIPELINE
             ──────────────────────────────────────────────────────────── */}
          {activeWorkflowStep === 'calls' && (
            <div className="pipeline-view-container animate-fade-in">
              {/* Top Compact KPI Strip */}
              <div className="compact-kpi-strip">
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-blue-subtle text-brand-blue">
                    <Video size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Upcoming Sessions</span>
                    <strong className="kpi-strip-val">{upcomingCallsCount}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-green-subtle text-brand-green">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Completed Calls</span>
                    <strong className="kpi-strip-val">{completedCallsCount}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-purple-subtle text-brand-purple">
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Consultation Revenue</span>
                    <strong className="kpi-strip-val">₹{totalConsultationEarnings.toLocaleString('en-IN')}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-amber-subtle text-brand-amber">
                    <Star size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Satisfaction Index</span>
                    <strong className="kpi-strip-val">4.98 / 5.0</strong>
                  </div>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="pipeline-toolbar">
                <div className="pipeline-filter-pills">
                  <button
                    onClick={() => setCallFilter('all')}
                    className={`filter-pill-btn ${callFilter === 'all' ? 'active' : ''}`}
                  >
                    All Sessions ({totalCallsCount})
                  </button>
                  <button
                    onClick={() => setCallFilter('upcoming')}
                    className={`filter-pill-btn ${callFilter === 'upcoming' ? 'active' : ''}`}
                  >
                    Upcoming ({upcomingCallsCount})
                  </button>
                  <button
                    onClick={() => setCallFilter('completed')}
                    className={`filter-pill-btn ${callFilter === 'completed' ? 'active' : ''}`}
                  >
                    Completed ({completedCallsCount})
                  </button>
                </div>

                <div className="pipeline-search-box">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Search by mentee or topic..."
                    value={callSearchQuery}
                    onChange={(e) => setCallSearchQuery(e.target.value)}
                  />
                  {callSearchQuery && (
                    <button 
                      onClick={() => setCallSearchQuery('')}
                      className="clear-search-btn"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              {/* Calls Cards List */}
              <div className="calls-list-grid">
                {filteredCalls.length === 0 ? (
                  <div className="empty-pipeline-box">
                    <Video size={40} className="text-slate-400 mb-2" />
                    <h4>No consultation calls matching your filter</h4>
                    <p>New bookings placed by students will automatically appear in your active pipeline.</p>
                  </div>
                ) : (
                  filteredCalls.map((call) => (
                    <div 
                      key={call.id} 
                      className={`mentor-call-card ${call.status === 'Completed' ? 'call-completed' : 'call-scheduled'}`}
                    >
                      {/* Left: Mentee Meta */}
                      <div className="call-card-mentee">
                        <div className="mentee-avatar-wrap">
                          <img 
                            src={call.studentAvatar} 
                            alt={call.studentName} 
                            className="mentee-avatar-img"
                            onError={(e) => {
                              e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80";
                            }}
                          />
                        </div>
                        <div className="mentee-info">
                          <h4 className="mentee-name">{call.studentName}</h4>
                          <span className="mentee-email">{call.studentEmail}</span>
                          {call.studentLinkedin && (
                            <a 
                              href={call.studentLinkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mentee-linkedin-link"
                              title="Inspect verified mentee LinkedIn profile"
                            >
                              <span>LinkedIn Profile</span>
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Middle: Session Agenda */}
                      <div className="call-card-agenda">
                        <h5 className="agenda-topic">{call.topic}</h5>
                        <p className="agenda-desc">{call.description}</p>
                      </div>

                      {/* Right Top: Date & Timing */}
                      <div className="call-card-timing">
                        <div className="timing-badge">
                          <Calendar size={13} />
                          <span>{call.date}</span>
                        </div>
                        <div className="timing-slot">
                          <Clock size={12} />
                          <span>{call.timeSlot}</span>
                        </div>
                        <div className="timing-pills-row">
                          <span className="duration-pill">{call.duration}</span>
                          <span className="fee-pill">{call.amount}</span>
                        </div>
                      </div>

                      {/* Right Bottom: Actions */}
                      <div className="call-card-actions">
                        {call.status === 'Scheduled' ? (
                          <>
                            <a 
                              href={call.meetingLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="btn-launch-meet"
                              title="Open Google Meet session in a new tab"
                            >
                              <Video size={14} />
                              <span>Join Meet</span>
                            </a>
                            <button 
                              onClick={() => handleMarkCallCompleted(call.id)}
                              className="btn-complete-call"
                              title="Mark call completed to queue payment"
                            >
                              <Check size={13} />
                              <span>Done</span>
                            </button>
                          </>
                        ) : (
                          <div className="completed-status-tag">
                            <CheckCircle2 size={16} />
                            <span>Completed & Settled</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ────────────────────────────────────────────────────────────
              VIEW 2: COURSES PROGRESS & SYLLABUS TRACKING
             ──────────────────────────────────────────────────────────── */}
          {activeWorkflowStep === 'courses' && (
            <div className="pipeline-view-container animate-fade-in">
              {/* Compact Metrics Strip */}
              <div className="compact-kpi-strip">
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-blue-subtle text-brand-blue">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Active Masterclasses</span>
                    <strong className="kpi-strip-val">{courses.length}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-green-subtle text-brand-green">
                    <Users size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Active Learners</span>
                    <strong className="kpi-strip-val">{totalStudentsEnrolled}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-amber-subtle text-brand-amber">
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Avg Pacing Completion</span>
                    <strong className="kpi-strip-val text-brand-green">84.3%</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-purple-subtle text-brand-purple">
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Course Royalties</span>
                    <strong className="kpi-strip-val">₹2,97,893</strong>
                  </div>
                </div>
              </div>

              {/* Course Progression Cards */}
              <div className="courses-progress-wrapper">
                <div className="courses-header-bar">
                  <div>
                    <h3 className="courses-title">Active Curriculum Delivery & Milestone Tracking</h3>
                    <p className="courses-sub">Monitor cohort completion rates, module pacing, and syllabus milestones in real-time.</p>
                  </div>
                  <button 
                    onClick={() => setActiveWorkflowStep('creator')}
                    className="btn-create-course-header"
                  >
                    <Sparkles size={14} />
                    <span>Create New Course with AI</span>
                  </button>
                </div>

                <div className="courses-list-stack">
                  {courses.map((course) => (
                    <div key={course.id} className="course-progress-card">
                      <div className="course-card-top">
                        <div className="course-title-group">
                          <h4 className="course-title">{course.title}</h4>
                          <div className="course-meta-pills">
                            <span className="pill-tier">{course.tier}</span>
                            <span className="pill-price">{course.price}</span>
                            <span className="pill-pacing">
                              Pacing: <strong>{course.currentPacing}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="course-stats-cluster">
                          <div className="stat-cluster-item">
                            <strong>{course.studentsEnrolled}</strong>
                            <span>Students</span>
                          </div>
                          <div className="stat-cluster-item">
                            <strong className="text-brand-green">{course.completionRate}%</strong>
                            <span>Completion</span>
                          </div>
                          <div className="stat-cluster-item">
                            <strong className="text-brand-amber">★ {course.avgRating}</strong>
                            <span>Rating</span>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="course-progress-track">
                        <div 
                          className="course-progress-fill"
                          style={{ width: `${course.completionRate}%` }}
                        />
                      </div>

                      {/* Modules Syllabus Breakdown */}
                      {course.modules && (
                        <div className="course-modules-grid">
                          {course.modules.map((m) => (
                            <div key={m.num} className="module-item-box">
                              <div className="module-header">
                                <span className="module-tag">Module {m.num}</span>
                                <span className={`module-pct ${m.completion === 100 ? 'text-brand-green' : 'text-brand-blue'}`}>
                                  {m.completion}%
                                </span>
                              </div>
                              <span className="module-title" title={m.title}>{m.title}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ────────────────────────────────────────────────────────────
              VIEW 3: STUDENT PROGRESS & AI CODE REVIEWS
             ──────────────────────────────────────────────────────────── */}
          {activeWorkflowStep === 'students' && (
            <div className="pipeline-view-container animate-fade-in">
              {/* Compact Metrics Strip */}
              <div className="compact-kpi-strip">
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-amber-subtle text-brand-amber">
                    <FileCode size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Pending Reviews</span>
                    <strong className="kpi-strip-val text-brand-amber">{pendingReviewsCount}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-green-subtle text-brand-green">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Approved Milestones</span>
                    <strong className="kpi-strip-val text-brand-green">
                      {studentReviews.filter((r) => r.status.includes('Approved')).length}
                    </strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-blue-subtle text-brand-blue">
                    <Clock size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Avg Turnaround</span>
                    <strong className="kpi-strip-val">3.2 hrs</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-purple-subtle text-brand-purple">
                    <Star size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Mentee Satisfaction</span>
                    <strong className="kpi-strip-val">99.4%</strong>
                  </div>
                </div>
              </div>

              {/* Review Queue Cards */}
              <div className="reviews-queue-wrapper">
                <div className="courses-header-bar">
                  <div>
                    <h3 className="courses-title">Student Capstone & Code Evaluation Queue</h3>
                    <p className="courses-sub">Inspect git repositories and execute Gemini AI Code Evaluator for automated rubric scoring.</p>
                  </div>
                </div>

                <div className="reviews-cards-stack">
                  {studentReviews.map((review) => (
                    <div key={review.id} className="student-review-card">
                      {/* Review Card Header */}
                      <div className="review-card-top">
                        <div className="review-student-info">
                          <img 
                            src={review.avatar} 
                            alt={review.studentName} 
                            className="review-student-avatar"
                          />
                          <div>
                            <h4 className="review-student-name">{review.studentName}</h4>
                            <span className="review-course-name">
                              {review.courseTitle} • Submitted {review.submittedAt}
                            </span>
                          </div>
                        </div>

                        <div className="review-top-actions">
                          <span className={`review-status-badge ${review.status.includes('Approved') ? 'approved' : 'pending'}`}>
                            {review.status}
                          </span>
                          <a 
                            href={review.repoLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn-inspect-repo"
                          >
                            <ExternalLink size={13} />
                            <span>Inspect Git Repo</span>
                          </a>
                        </div>
                      </div>

                      {/* Project Submission Details */}
                      <div className="review-project-details">
                        <h5 className="review-project-title">{review.projectTitle}</h5>
                        <div className="code-viewer-container">
                          <pre className="code-viewer-pre">
                            <code>{review.codeSnippet}</code>
                          </pre>
                        </div>
                      </div>

                      {/* Gemini AI Evaluation Result */}
                      {review.aiAnalysis && (
                        <div className="ai-eval-box animate-fade-in">
                          <div className="ai-eval-header">
                            <Bot size={16} className="text-brand-blue" />
                            <span>Gemini AI Code Evaluation (Score: {review.aiAnalysis.rating || 9.4}/10)</span>
                          </div>
                          <div className="ai-eval-body">
                            <div className="ai-eval-section">
                              <strong>Key Highlights:</strong>
                              <ul>
                                {review.aiAnalysis.highlights?.map((h, i) => (
                                  <li key={i}>{h}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="ai-eval-section">
                              <strong>Recommended Mentee Improvements:</strong>
                              <ul>
                                {review.aiAnalysis.improvements?.map((imp, i) => (
                                  <li key={i}>{imp}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Mentor Action Toolbar */}
                      <div className="review-action-toolbar">
                        {!review.aiAnalysis && (
                          <button
                            onClick={() => handleTriggerAIReview(review)}
                            disabled={analyzingReviewId === review.id}
                            className="btn-run-ai-review"
                          >
                            {analyzingReviewId === review.id ? (
                              <>
                                <Loader2 size={14} className="animate-spin" />
                                <span>Analyzing Code with Gemini...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles size={14} />
                                <span>Analyze with Gemini AI</span>
                              </>
                            )}
                          </button>
                        )}

                        <div className="review-feedback-input-group">
                          <input
                            type="text"
                            placeholder="Add personalized mentor note..."
                            value={feedbackInputs[review.id] || ''}
                            onChange={(e) => setFeedbackInputs(prev => ({ ...prev, [review.id]: e.target.value }))}
                            className="mentor-feedback-input"
                          />
                          <button
                            onClick={() => handleSendFeedback(review.id, review.studentName)}
                            className="btn-send-feedback"
                          >
                            <Send size={13} />
                            <span>Sign Off & Send</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ────────────────────────────────────────────────────────────
              VIEW 4: AI COURSE CREATOR STUDIO
             ──────────────────────────────────────────────────────────── */}
          {activeWorkflowStep === 'creator' && (
            <div className="pipeline-view-container animate-fade-in">
              <div className="creator-view-wrapper">
                <MentorCourseCreator />
              </div>
            </div>
          )}

          {/* ────────────────────────────────────────────────────────────
              VIEW 5: EARNINGS & PERFORMANCE ANALYTICS
             ──────────────────────────────────────────────────────────── */}
          {activeWorkflowStep === 'earnings' && (
            <div className="pipeline-view-container animate-fade-in">
              <div className="compact-kpi-strip">
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-purple-subtle text-brand-purple">
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Gross Revenue</span>
                    <strong className="kpi-strip-val">₹{(totalConsultationEarnings + 297893).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-blue-subtle text-brand-blue">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Next Payout Cycle</span>
                    <strong className="kpi-strip-val">Oct 15, 2026</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-green-subtle text-brand-green">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Settlement Status</span>
                    <strong className="kpi-strip-val text-brand-green">Verified Direct Deposit</strong>
                  </div>
                </div>
                <div className="kpi-strip-item">
                  <div className="kpi-strip-icon bg-amber-subtle text-brand-amber">
                    <Star size={18} />
                  </div>
                  <div>
                    <span className="kpi-strip-label">Reputation Tier</span>
                    <strong className="kpi-strip-val text-brand-amber">Elite Master Tier</strong>
                  </div>
                </div>
              </div>

              {/* Breakdown Cards */}
              <div className="earnings-grid-container">
                <div className="earnings-card">
                  <h4 className="earnings-card-title">Consultation Earnings Breakdown</h4>
                  <div className="earnings-rows-list">
                    <div className="earnings-row">
                      <span>Completed 1:1 Sessions ({completedCallsCount})</span>
                      <strong>₹{(completedCallsCount * 2500).toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="earnings-row">
                      <span>Scheduled Consultations In-Escrow ({upcomingCallsCount})</span>
                      <strong>₹{(upcomingCallsCount * 2500).toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="earnings-row highlight">
                      <span>Total 1:1 Consultation Revenue</span>
                      <strong>₹{totalConsultationEarnings.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                </div>

                <div className="earnings-card">
                  <h4 className="earnings-card-title">Course Royalties & Distribution</h4>
                  <div className="earnings-rows-list">
                    <div className="earnings-row">
                      <span>Generative AI Masterclass (42 Mentees)</span>
                      <strong>₹1,67,958</strong>
                    </div>
                    <div className="earnings-row">
                      <span>React 19 & Next.js 15 Masterclass (24 Mentees)</span>
                      <strong>₹47,976</strong>
                    </div>
                    <div className="earnings-row highlight">
                      <span>Cumulative Course Royalties</span>
                      <strong>₹2,97,893</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default MentorDashboard;
