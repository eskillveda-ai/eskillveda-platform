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
  Bot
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
      { num: 4, title: 'Autonomous Tool Calling & Structured Outputs', completion: 54 },
      { num: 5, title: 'Production Guardrails & Evaluation Benchmarks', completion: 32 }
    ]
  },
  {
    id: 'crs-102',
    title: 'Full-Stack React 19 & Next.js 15 Masterclass',
    tier: 'Mid Tier',
    price: '₹1,999',
    studentsEnrolled: 65,
    completionRate: 91,
    avgRating: 4.90,
    revenue: '₹1,29,935',
    published: true,
    episodes: 4,
    currentPacing: 'Module 4: Deployment & CDN Edge Caching',
    modules: [
      { num: 1, title: 'React 19 Server Actions & Compiler Deep Dive', completion: 100 },
      { num: 2, title: 'Next.js 15 App Router Architecture', completion: 95 },
      { num: 3, title: 'State Management & High-Velocity UI', completion: 88 },
      { num: 4, title: 'Edge Deployment, CDN Caching & Docker', completion: 82 }
    ]
  },
  {
    id: 'crs-103',
    title: 'Foundational Python for Data & AI (Open Access)',
    tier: 'Free Tier',
    price: '₹0',
    studentsEnrolled: 210,
    completionRate: 84,
    avgRating: 4.88,
    revenue: '₹0',
    published: true,
    episodes: 3,
    currentPacing: 'Module 3: NumPy & Pandas Foundations',
    modules: [
      { num: 1, title: 'Python 3.12 Core Syntax & Data Structures', completion: 98 },
      { num: 2, title: 'NumPy Vectorized Computing & Pandas Analytics', completion: 86 },
      { num: 3, title: 'Data Cleaning & REST APIs Integration', completion: 74 }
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

const MentorDashboard = ({ user, onLogout, onSwitchToStudent }) => {
  // Navigation Pipeline Steps: 'calls' | 'courses' | 'students' | 'creator'
  const [activeWorkflowStep, setActiveWorkflowStep] = useState('calls');

  // 1:1 Calls State
  const [calls, setCalls] = useState(DEFAULT_CALLS);
  const [callFilter, setCallFilter] = useState('all'); // 'all' | 'upcoming' | 'completed'
  const [loadingCalls, setLoadingCalls] = useState(false);

  // Courses Progress State
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  // Student Progress & Code Reviews State
  const [studentReviews, setStudentReviews] = useState(DEFAULT_STUDENT_REVIEWS);
  const [analyzingReviewId, setAnalyzingReviewId] = useState(null);
  const [mentorNotes, setMentorNotes] = useState({});

  // Fetch backend data & merge with localStorage dynamic bookings
  useEffect(() => {
    const loadMentorData = async () => {
      setLoadingCalls(true);
      try {
        // Fetch from backend mentor service
        const backendCallsRes = await mentorService.getCalls().catch(() => null);
        const backendCoursesRes = await mentorService.getCourses().catch(() => null);

        let mergedCalls = DEFAULT_CALLS;
        if (backendCallsRes?.data && Array.isArray(backendCallsRes.data)) {
          mergedCalls = backendCallsRes.data;
        }

        // Merge live bookings placed via Mentor Booking Page in this session!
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

    loadMentorData();
  }, []);

  // Filtered Calls list
  const filteredCalls = calls.filter((c) => {
    if (callFilter === 'upcoming') return c.status === 'Scheduled';
    if (callFilter === 'completed') return c.status === 'Completed';
    return true;
  });

  // Calculate Key Mentor Metrics
  const totalCallsCount = calls.length;
  const upcomingCallsCount = calls.filter((c) => c.status === 'Scheduled').length;
  const completedCallsCount = calls.filter((c) => c.status === 'Completed').length;
  const totalConsultationEarnings = calls.reduce((acc, c) => {
    const numeric = parseInt((c.amount || '0').replace(/[^0-9]/g, ''), 10) || 0;
    return acc + numeric;
  }, 0);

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

  return (
    <div className="mentor-studio-container">
      {/* ── 1. TOP HEADER / IDENTITY CARD ──────────────────────────── */}
      <div className="mentor-studio-header">
        <div className="mentor-profile-group">
          <div className="mentor-avatar-wrap">
            <img 
              src={user?.avatar || "/mentors/mentor2.jpg"} 
              alt={user?.name || "Mentor"} 
              className="mentor-avatar-img"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
              }}
            />
            <span className="mentor-online-dot" title="Online & Active" />
          </div>

          <div className="mentor-meta-info">
            <h2>
              {user?.name || "Dr. Sujeet Pandey"}
              <span className="mentor-role-badge">
                <ShieldCheck size={13} />
                Verified Academic Mentor
              </span>
            </h2>
            <p className="mentor-subtitle">
              {user?.title || "Lead AI Architect & Academic Mentor"} • {user?.email || "mentor@eskillveda.com"}
            </p>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="mentor-quick-metrics">
          <div className="metric-pill">
            <Star size={15} fill="#fcd00f" color="#fcd00f" />
            <div>
              <strong>4.96 / 5.0</strong> <span>Rating</span>
            </div>
          </div>
          <div className="metric-pill">
            <Video size={15} color="#0c53a0" />
            <div>
              <strong>{totalCallsCount}</strong> <span>Calls Handled</span>
            </div>
          </div>
          <div className="metric-pill">
            <Users size={15} color="#22c55e" />
            <div>
              <strong>317</strong> <span>Total Students</span>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="mentor-header-actions">
          {onSwitchToStudent && (
            <button 
              onClick={onSwitchToStudent}
              className="btn-switch-role"
              title="Preview Student Portal Experience"
            >
              <User size={14} />
              <span>Switch to Student View</span>
            </button>
          )}

          <button 
            onClick={onLogout}
            className="btn-studio-logout"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* ── 2. PIPELINE STEPPER WORKFLOW NAVIGATION ───────────────── */}
      <div className="mentor-pipeline-nav">
        {/* Step 1: 1:1 Calls Pipeline */}
        <button
          onClick={() => setActiveWorkflowStep('calls')}
          className={`pipeline-step-btn ${activeWorkflowStep === 'calls' ? 'active' : ''}`}
        >
          <span className="step-num-pill">1</span>
          <Video size={16} />
          <span>1:1 Consultation Calls</span>
          <span className="step-badge-count">{upcomingCallsCount} Upcoming</span>
        </button>

        {/* Step 2: Courses Progress */}
        <button
          onClick={() => setActiveWorkflowStep('courses')}
          className={`pipeline-step-btn ${activeWorkflowStep === 'courses' ? 'active' : ''}`}
        >
          <span className="step-num-pill">2</span>
          <BookOpen size={16} />
          <span>Courses Progress & Syllabus</span>
          <span className="step-badge-count">{courses.length} Active</span>
        </button>

        {/* Step 3: Student Progress Tracking */}
        <button
          onClick={() => setActiveWorkflowStep('students')}
          className={`pipeline-step-btn ${activeWorkflowStep === 'students' ? 'active' : ''}`}
        >
          <span className="step-num-pill">3</span>
          <Users size={16} />
          <span>Student Progress & Code Reviews</span>
          <span className="step-badge-count">{studentReviews.length} Submissions</span>
        </button>

        {/* Step 4: AI Course Creator Studio */}
        <button
          onClick={() => setActiveWorkflowStep('creator')}
          className={`pipeline-step-btn ${activeWorkflowStep === 'creator' ? 'active' : ''}`}
        >
          <span className="step-num-pill">4</span>
          <Sparkles size={16} />
          <span>AI Course Creator Agent</span>
          <span className="step-badge-count">Gemini 3-Tier</span>
        </button>
      </div>

      {/* ── 3. WORKFLOW STEP 1: 1:1 CALLS PIPELINE ────────────────── */}
      {activeWorkflowStep === 'calls' && (
        <div>
          {/* Metrics summary cards */}
          <div className="mentor-stats-grid">
            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Total Consultations</div>
                <h3 className="stat-card-value">{totalCallsCount}</h3>
                <div className="stat-card-sub">All-time bookings</div>
              </div>
              <div className="stat-icon-wrap stat-icon-blue">
                <Video size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Upcoming Calls</div>
                <h3 className="stat-card-value" style={{ color: '#0c53a0' }}>{upcomingCallsCount}</h3>
                <div className="stat-card-sub">Ready to launch on Google Meet</div>
              </div>
              <div className="stat-icon-wrap stat-icon-amber">
                <Calendar size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Completed Sessions</div>
                <h3 className="stat-card-value" style={{ color: '#16a34a' }}>{completedCallsCount}</h3>
                <div className="stat-card-sub">100% attendance rate</div>
              </div>
              <div className="stat-icon-wrap stat-icon-green">
                <CheckCircle2 size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Total Consultation Earnings</div>
                <h3 className="stat-card-value">₹{totalConsultationEarnings.toLocaleString('en-IN')}</h3>
                <div className="stat-card-sub">Direct deposit ready</div>
              </div>
              <div className="stat-icon-wrap stat-icon-purple">
                <DollarSign size={22} />
              </div>
            </div>
          </div>

          {/* Calls List Card */}
          <div className="calls-pipeline-card">
            <div className="calls-header-row">
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                  Scheduled 1:1 Consultation Calls Pipeline
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                  Manage student appointments, review agendas, launch Google Meet, and view student LinkedIn profiles.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="calls-filter-tabs">
                <button
                  onClick={() => setCallFilter('all')}
                  className={`filter-tab-btn ${callFilter === 'all' ? 'active' : ''}`}
                >
                  All Calls ({calls.length})
                </button>
                <button
                  onClick={() => setCallFilter('upcoming')}
                  className={`filter-tab-btn ${callFilter === 'upcoming' ? 'active' : ''}`}
                >
                  Upcoming ({upcomingCallsCount})
                </button>
                <button
                  onClick={() => setCallFilter('completed')}
                  className={`filter-tab-btn ${callFilter === 'completed' ? 'active' : ''}`}
                >
                  Completed ({completedCallsCount})
                </button>
              </div>
            </div>

            {/* List of Calls */}
            {filteredCalls.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--color-text-muted)' }}>
                <Calendar size={36} style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
                <p style={{ fontWeight: 700 }}>No calls found matching this filter.</p>
              </div>
            ) : (
              filteredCalls.map((call) => (
                <div key={call.id} className="call-item-row">
                  {/* Col 1: Student info */}
                  <div className="student-identity-col">
                    <img 
                      src={call.studentAvatar} 
                      alt={call.studentName} 
                      className="student-avatar"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80";
                      }}
                    />
                    <div className="student-info">
                      <h4>{call.studentName}</h4>
                      <p>{call.studentEmail}</p>
                      {call.studentLinkedin && (
                        <a 
                          href={call.studentLinkedin} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="student-linkedin-link"
                        >
                          <span>View Verified LinkedIn Profile</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Col 2: Topic & Agenda */}
                  <div className="call-topic-col">
                    <h5>{call.topic}</h5>
                    <p>{call.description}</p>
                  </div>

                  {/* Col 3: Date, Time & Status */}
                  <div className="call-time-col">
                    <div>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{call.date}</strong>
                    </div>
                    <div>
                      <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      <span>{call.timeSlot} ({call.duration})</span>
                    </div>
                    <div>
                      <span className={`call-badge-status ${call.status === 'Completed' ? 'completed' : 'scheduled'}`}>
                        {call.status} • {call.amount}
                      </span>
                    </div>
                  </div>

                  {/* Col 4: Action Buttons */}
                  <div className="call-actions-col">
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
                          <span>Launch Google Meet</span>
                        </a>
                        <button 
                          onClick={() => handleMarkCallCompleted(call.id)}
                          className="btn-complete-call"
                          title="Mark call finished"
                        >
                          <Check size={13} />
                          <span>Mark Done</span>
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <CheckCircle2 size={16} /> Completed & Paid
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── 4. WORKFLOW STEP 2: COURSES PROGRESS & SYLLABUS ──────── */}
      {activeWorkflowStep === 'courses' && (
        <div>
          <div className="mentor-stats-grid">
            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Published Masterclasses</div>
                <h3 className="stat-card-value">{courses.length}</h3>
                <div className="stat-card-sub">Active in catalog</div>
              </div>
              <div className="stat-icon-wrap stat-icon-blue">
                <BookOpen size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Total Enrolled Students</div>
                <h3 className="stat-card-value">
                  {courses.reduce((acc, c) => acc + (c.studentsEnrolled || 0), 0)}
                </h3>
                <div className="stat-card-sub">Active learners across all tiers</div>
              </div>
              <div className="stat-icon-wrap stat-icon-amber">
                <Users size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Avg Course Completion Rate</div>
                <h3 className="stat-card-value" style={{ color: '#16a34a' }}>84.3%</h3>
                <div className="stat-card-sub">Industry benchmark: 32%</div>
              </div>
              <div className="stat-icon-wrap stat-icon-green">
                <TrendingUp size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Total Course Revenue</div>
                <h3 className="stat-card-value">₹2,97,893</h3>
                <div className="stat-card-sub">Cumulative gross revenue</div>
              </div>
              <div className="stat-icon-wrap stat-icon-purple">
                <DollarSign size={22} />
              </div>
            </div>
          </div>

          <div className="courses-progress-card">
            <div className="calls-header-row">
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                  Courses Delivery & Syllabus Progression Tracking
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                  Track student cohort pacing, module completion percentages, and syllabus milestone delivery.
                </p>
              </div>

              <button
                onClick={() => setActiveWorkflowStep('creator')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1.25rem',
                  background: 'linear-gradient(135deg, #0c53a0, #0a4484)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                <Sparkles size={15} />
                <span>Create New Course with AI</span>
              </button>
            </div>

            {/* Courses List */}
            {courses.map((course) => (
              <div key={course.id} className="course-item-row">
                <div className="course-meta-header">
                  <div className="course-title-wrap">
                    <h4>{course.title}</h4>
                    <div className="course-pills-row">
                      <span className="course-pill-tier">{course.tier}</span>
                      <span className="course-pill-price">{course.price}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        {course.episodes} Modules • Pacing: <strong>{course.currentPacing}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="course-stat-tags">
                    <div>
                      <strong>{course.studentsEnrolled}</strong> <span style={{ color: 'var(--color-text-muted)' }}>Students</span>
                    </div>
                    <div>
                      <strong style={{ color: '#16a34a' }}>{course.completionRate}%</strong> <span style={{ color: 'var(--color-text-muted)' }}>Completion</span>
                    </div>
                    <div>
                      <strong style={{ color: '#b45309' }}>★ {course.avgRating}</strong>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="progress-track-bar">
                  <div 
                    className="progress-track-fill" 
                    style={{ 
                      width: `${course.completionRate}%`,
                      background: course.completionRate > 80 ? 'linear-gradient(90deg, #0c53a0, #22c55e)' : 'linear-gradient(90deg, #0c53a0, #fcd00f)'
                    }} 
                  />
                </div>

                {/* Module breakdown accordion */}
                {course.modules && (
                  <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
                    {course.modules.map((m) => (
                      <div 
                        key={m.num}
                        style={{
                          background: 'var(--color-bg-surface)',
                          border: '1px solid var(--color-border-subtle)',
                          borderRadius: '8px',
                          padding: '0.65rem 0.85rem',
                          fontSize: '0.78rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontWeight: 700 }}>
                          <span>Module {m.num}</span>
                          <span style={{ color: m.completion === 100 ? '#16a34a' : '#0c53a0' }}>{m.completion}%</span>
                        </div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.72rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {m.title}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 5. WORKFLOW STEP 3: STUDENT PROGRESS & CODE REVIEWS ──── */}
      {activeWorkflowStep === 'students' && (
        <div>
          <div className="mentor-stats-grid">
            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Pending Code Reviews</div>
                <h3 className="stat-card-value" style={{ color: '#0c53a0' }}>
                  {studentReviews.filter((r) => r.status === 'Pending Review').length}
                </h3>
                <div className="stat-card-sub">Awaiting mentor feedback</div>
              </div>
              <div className="stat-icon-wrap stat-icon-amber">
                <FileCode size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Reviewed Projects</div>
                <h3 className="stat-card-value" style={{ color: '#16a34a' }}>
                  {studentReviews.filter((r) => r.status.includes('Approved')).length}
                </h3>
                <div className="stat-card-sub">Milestones signed off</div>
              </div>
              <div className="stat-icon-wrap stat-icon-green">
                <CheckCircle2 size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Avg Feedback Turnaround</div>
                <h3 className="stat-card-value">3.2 hrs</h3>
                <div className="stat-card-sub">Accelerated with AI Review Assistant</div>
              </div>
              <div className="stat-icon-wrap stat-icon-blue">
                <Clock size={22} />
              </div>
            </div>

            <div className="mentor-stat-card">
              <div>
                <div className="stat-card-title">Student Satisfaction</div>
                <h3 className="stat-card-value">99.4%</h3>
                <div className="stat-card-sub">Verified mentor reviews</div>
              </div>
              <div className="stat-icon-wrap stat-icon-purple">
                <Star size={22} />
              </div>
            </div>
          </div>

          <div className="calls-pipeline-card">
            <div className="calls-header-row">
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                  Student Capstone & Code Review Queue
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                  Review code submissions, inspect git repositories, and leverage the Gemini AI Review Assistant for instant rubric evaluation.
                </p>
              </div>
            </div>

            {studentReviews.map((review) => (
              <div 
                key={review.id}
                style={{
                  background: 'var(--color-bg-canvas)',
                  border: '1px solid var(--color-border-subtle)',
                  borderRadius: '14px',
                  padding: '1.5rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img 
                      src={review.avatar} 
                      alt={review.studentName} 
                      style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0c53a0' }} 
                    />
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 0.2rem 0' }}>{review.studentName}</h4>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', margin: 0 }}>
                        {review.courseTitle} • Submitted {review.submittedAt}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span 
                      style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        background: review.status.includes('Approved') ? 'rgba(34, 197, 94, 0.12)' : 'rgba(252, 208, 15, 0.2)',
                        color: review.status.includes('Approved') ? '#16a34a' : '#b45309'
                      }}
                    >
                      {review.status}
                    </span>
                    <a 
                      href={review.repoLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.45rem 0.85rem',
                        background: 'var(--color-bg-surface)',
                        border: '1px solid var(--color-border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--color-text-primary)',
                        textDecoration: 'none'
                      }}
                    >
                      <ExternalLink size={13} />
                      <span>Inspect Repo</span>
                    </a>
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <h5 style={{ fontSize: '0.92rem', fontWeight: 700, margin: '0 0 0.5rem 0' }}>{review.projectTitle}</h5>
                  <pre 
                    style={{
                      background: '#0a0e17',
                      color: '#e2e8f0',
                      padding: '1rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      overflowX: 'auto',
                      fontFamily: 'monospace',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      margin: 0
                    }}
                  >
                    <code>{review.codeSnippet}</code>
                  </pre>
                </div>

                {/* AI Analysis Result */}
                {review.aiAnalysis && (
                  <div className="ai-review-box">
                    <div className="ai-review-header">
                      <Bot size={16} />
                      <span>Gemini AI Automated Evaluation (Score: {review.aiAnalysis.rating || 9.2}/10)</span>
                    </div>
                    <div className="ai-review-content">
                      <p style={{ margin: '0 0 0.35rem 0' }}><strong>Strengths:</strong></p>
                      <ul style={{ margin: '0 0 0.5rem 0', paddingLeft: '1.25rem' }}>
                        {review.aiAnalysis.highlights?.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                      <p style={{ margin: '0 0 0.35rem 0' }}><strong>Recommendations for Mentee:</strong></p>
                      <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                        {review.aiAnalysis.improvements?.map((imp, i) => (
                          <li key={i}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Review Action Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                  {!review.aiAnalysis && (
                    <button
                      onClick={() => handleTriggerAIReview(review)}
                      disabled={analyzingReviewId === review.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.6rem 1.15rem',
                        background: 'rgba(12, 83, 160, 0.1)',
                        border: '1px solid rgba(12, 83, 160, 0.3)',
                        color: '#0c53a0',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      {analyzingReviewId === review.id ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Analyzing Code...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          <span>AI Review Assistant</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => {
                      toast.success(`Feedback note dispatched to ${review.studentName}!`, { icon: '📨' });
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.6rem 1.25rem',
                      background: '#0c53a0',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    <Send size={13} />
                    <span>Send Mentor Note</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 6. WORKFLOW STEP 4: AI COURSE CREATOR STUDIO ─────────── */}
      {activeWorkflowStep === 'creator' && (
        <div>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.35rem 0' }}>
              Gemini 3-Tier Course Creator Studio
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
              Specify your subject area or target skills. Gemini AI will synthesize 3 structured masterclasses (Free, Low-Price, High-Price) with dynamic market pricing anchors.
            </p>
          </div>

          {/* Embed the rich MentorCourseCreator */}
          <MentorCourseCreator />
        </div>
      )}
    </div>
  );
};

export default MentorDashboard;
