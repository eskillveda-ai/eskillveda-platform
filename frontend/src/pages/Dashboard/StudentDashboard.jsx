import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  Award, 
  TrendingUp, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Play, 
  Search, 
  ShieldCheck, 
  Download, 
  Plus, 
  BarChart3, 
  Target, 
  Flame, 
  Briefcase, 
  ExternalLink, 
  Layers, 
  X, 
  Bot, 
  Send, 
  Loader2, 
  FileText, 
  User, 
  Mic, 
  MapPin, 
  DollarSign, 
  Sliders, 
  Check, 
  LogOut,
  Video,
  Copy,
  CalendarPlus,
  ClipboardList
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { studentService } from '../../services/studentService';
import { fetchResumes } from '../../services/resumeAPI';
import LinkedInStyleProfile from './components/LinkedInStyleProfile';
import './StudentDashboard.css';

const DEFAULT_TARGET_ROLES = [
  'Fullstack Developer',
  'AI Engineer',
  'Frontend Architect',
  'DevOps & Cloud Engineer',
  'Life Sciences Specialist'
];

const DEFAULT_SKILLS_FOR_ROLE = {
  'Fullstack Developer': ['React', 'Node.js', 'FastAPI', 'PostgreSQL', 'Docker', 'REST API'],
  'AI Engineer': ['Python', 'PyTorch', 'FastAPI', 'LangChain', 'Gemini API', 'Vector Databases'],
  'Frontend Architect': ['React', 'TypeScript', 'Performance Optimization', 'Micro-frontends', 'CI/CD'],
  'DevOps & Cloud Engineer': ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD Pipelines'],
  'Life Sciences Specialist': ['Clinical Trials', 'GCP Compliance', 'Bioinformatics', 'EDC Protocols']
};

const DEFAULT_CANDIDATE_APPS = [
  {
    id: 'app-1',
    job_id: 'job-1',
    job_title: 'AI & LLM Systems Engineer',
    company: 'NeuralMesh AI Labs',
    logo: '🤖',
    location: 'Bengaluru / Hybrid',
    salary: '₹28 - 42 LPA',
    applied_at: '2026-10-05T10:30:00.000Z',
    status: 'Interview Scheduled',
    current_stage: 3, // 1: Applied, 2: Screened, 3: Interview, 4: Offer
    match_score: 96,
    interview_date: 'Oct 15, 2026',
    interview_time: '14:00 - 15:00 IST',
    meeting_link: 'https://meet.google.com/esk-veda-hire',
    interviewer: 'Dr. Sujeet Pandey (Lead AI Architect)',
    notes: 'Strong candidate profile. Recruiter flagged high alignment with LangChain, PyTorch & FastAPI microservices.'
  },
  {
    id: 'app-2',
    job_id: 'job-2',
    job_title: 'Senior Full-Stack Cloud Architect',
    company: 'CloudScale HyperSystems',
    logo: '☁️',
    location: 'Hyderabad / Remote',
    salary: '₹24 - 36 LPA',
    applied_at: '2026-10-07T14:15:00.000Z',
    status: 'AI Resume Shortlisted',
    current_stage: 2,
    match_score: 92,
    notes: 'Resume passed Harvard ATS threshold with 92% match. Preliminary screener under review.'
  },
  {
    id: 'app-3',
    job_id: 'job-3',
    job_title: 'Clinical Data & Genomics Specialist',
    company: 'Biocon Clinical Genomics',
    logo: '🧬',
    location: 'Mumbai / Onsite',
    salary: '₹18 - 26 LPA',
    applied_at: '2026-10-08T09:45:00.000Z',
    status: 'Application Under Review',
    current_stage: 1,
    match_score: 88,
    notes: 'Application received and queued for hiring manager screening.'
  }
];

const DEFAULT_SCHEDULED_INTERVIEWS = [
  {
    id: 'inv-1',
    job_title: 'AI & LLM Systems Engineer',
    company: 'NeuralMesh AI Labs',
    logo: '🤖',
    date: 'Oct 15, 2026',
    month: 'OCT',
    day: '15',
    time: '14:00 - 15:00 IST',
    type: 'Technical System Architecture Round (Google Meet)',
    panel: 'Dr. Sujeet Pandey & Senior Engineering Staff',
    meeting_link: 'https://meet.google.com/esk-veda-hire',
    focus: 'Distributed LLM Serving, Vector DBs, FastAPI microservices',
    difficulty: 'Senior Staff',
    status: 'Confirmed'
  },
  {
    id: 'inv-2',
    job_title: 'Full-Stack React & Node Architect',
    company: 'Accenture Technology Centers',
    logo: '💼',
    date: 'Oct 19, 2026',
    month: 'OCT',
    day: '19',
    time: '11:30 - 12:30 IST',
    type: 'Live Coding & System Architecture Round',
    panel: 'Priya N. (Engineering Director)',
    meeting_link: 'https://meet.google.com/esk-acn-tech',
    focus: 'Micro-frontends, React 19 Concurrency, REST & GraphQL APIs',
    difficulty: 'Medium',
    status: 'Confirmed'
  }
];

export const StudentDashboard = ({
  user,
  onApplyMentor,
  onSwitchToMentor,
  mentorApplicationSubmitted,
  curatedJobPostings = [],
  onLogout
}) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Active Navigation Tab: 'overview' | 'ai-tools' | 'jobs' | 'calendar' | 'mock-interview' | 'courses' | 'certs' | 'profile'
  const [activeTab, setActiveTab] = useState('overview');

  // AI Tools Sub-tab: 'resumes' | 'skillgap' | 'studyplan'
  const [aiToolSubtab, setAiToolSubtab] = useState('resumes');

  // Jobs Workspace Sub-tab: 'explore' | 'tracker' | 'calendar'
  const [jobsSubtab, setJobsSubtab] = useState('explore');

  // Loading & Data States
  const [loading, setLoading] = useState(true);
  const [studentStats, setStudentStats] = useState({
    courses: 4,
    resumes: 2,
    blogs: 3,
    avgProgress: 72
  });
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [courseSearch, setCourseSearch] = useState('');
  const [resumes, setResumes] = useState([]);

  // Candidate Applications & Calendar State
  const [candidateApps, setCandidateApps] = useState(() => {
    try {
      const saved = localStorage.getItem('eskillveda_candidate_apps');
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.warn('[StudentDashboard] Error loading saved apps:', err);
    }
    return DEFAULT_CANDIDATE_APPS;
  });

  const [scheduledInterviews] = useState(() => {
    try {
      const saved = localStorage.getItem('eskillveda_scheduled_interviews');
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.warn('[StudentDashboard] Error loading saved interviews:', err);
    }
    return DEFAULT_SCHEDULED_INTERVIEWS;
  });

  // AI Skill Gap Analysis State
  const [targetRole, setTargetRole] = useState('Fullstack Developer');
  const [currentSkills, setCurrentSkills] = useState(['React', 'FastAPI']);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);
  const [gapResult, setGapResult] = useState(null);

  // AI Study Plan Generator State
  const [studyGoal, setStudyGoal] = useState('Master Microservices & React 19 Architecture');
  const [weeklyHours, setWeeklyHours] = useState(12);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [studyPlanResult, setStudyPlanResult] = useState(null);

  // Job Search & Apply State
  const [jobSearchTerm, setJobSearchTerm] = useState('');
  const [selectedJobDomain, setSelectedJobDomain] = useState('all');
  const [appliedJobs, setAppliedJobs] = useState(() => {
    return DEFAULT_CANDIDATE_APPS.map(a => a.job_id);
  });

  // Mock Interview Calibration State
  const [interviewRole, setInterviewRole] = useState('Fullstack Developer');
  const [interviewDifficulty, setInterviewDifficulty] = useState('Medium');
  const [interviewFocus, setInterviewFocus] = useState('System Design & Architecture');
  const [interviewTone, setInterviewTone] = useState('Professional');

  // Load student profile, courses, and resumes
  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Profile & Summary Stats from microservice (:8001)
        const profileRes = await studentService.getProfile();
        if (isMounted && profileRes?.data?.stats) {
          setStudentStats(profileRes.data.stats);
        }

        // 2. Fetch Enrolled Courses from microservice (:8001)
        const coursesRes = await studentService.getEnrolledCourses();
        if (isMounted && Array.isArray(coursesRes?.data)) {
          setEnrolledCourses(coursesRes.data);
        } else {
          const saved = localStorage.getItem('enrolledCourses');
          if (saved) setEnrolledCourses(JSON.parse(saved));
        }

        // 3. Fetch Active Resumes
        const resumeRes = await fetchResumes();
        if (isMounted && Array.isArray(resumeRes?.resumes)) {
          setResumes(resumeRes.resumes);
        }
      } catch (err) {
        console.warn('[StudentDashboard] Error fetching live microservice data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboardData();
    return () => { isMounted = false; };
  }, []);

  // Handle Logout
  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else if (logout) {
      logout();
      navigate('/');
    }
  };

  // Handle Add Skill Tag
  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    const clean = newSkillInput.trim();
    if (!currentSkills.includes(clean)) {
      setCurrentSkills(prev => [...prev, clean]);
    }
    setNewSkillInput('');
  };

  // Handle Remove Skill Tag
  const handleRemoveSkill = (skillToRemove) => {
    setCurrentSkills(prev => prev.filter(s => s !== skillToRemove));
  };

  // Run AI Skill Gap Analysis
  const handleAnalyzeSkillGap = async () => {
    setIsAnalyzingGap(true);
    try {
      const result = await studentService.analyzeSkillGap(targetRole, currentSkills);
      setGapResult(result);
      toast.success(`Skill Gap Analysis calibrated for ${targetRole}!`);
    } catch (err) {
      toast.error('Skill gap notice: ' + (err.message || 'Error executing'));
    } finally {
      setIsAnalyzingGap(false);
    }
  };

  // Run AI Study Plan Generation
  const handleGenerateStudyPlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const result = await studentService.generateStudyPlan(studyGoal, weeklyHours);
      setStudyPlanResult(result);
      toast.success('Generated 4-Week AI Study Curriculum!');
    } catch (err) {
      toast.error('Study plan notice: ' + (err.message || 'Error generating'));
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Handle 1-Click Job Apply
  const handleApplyJob = (job) => {
    if (appliedJobs.includes(job.id)) return;
    setAppliedJobs(prev => [...prev, job.id]);
    
    const newApp = {
      id: `app-${Date.now()}`,
      job_id: job.id,
      job_title: job.title,
      company: job.company,
      logo: job.logo || '💼',
      location: job.location,
      salary: job.salary,
      applied_at: new Date().toISOString(),
      status: 'Applied - Screening Queued',
      current_stage: 1,
      match_score: 94,
      notes: 'Application submitted with default eSkillVeda Harvard ATS resume. Initial AI screening in progress.'
    };

    const updated = [newApp, ...candidateApps];
    setCandidateApps(updated);
    try {
      localStorage.setItem('eskillveda_candidate_apps', JSON.stringify(updated));
    } catch (err) {
      console.warn('[StudentDashboard] Error saving candidate apps:', err);
    }

    toast.success(`🎉 Application submitted to ${job.company} for ${job.title}! Track status in Application Tracker.`);
  };

  // Pre-calibrate and launch AI Mock Interview for a specific role/panel
  const handleStartMockForRole = (roleTitle, companyName, focusTopic) => {
    setInterviewRole(roleTitle);
    setInterviewFocus(`${companyName} Interview - ${focusTopic || 'System Architecture'}`);
    setActiveTab('mock-interview');
    toast.success(`Calibrated AI Mock Interview for ${roleTitle} at ${companyName}!`);
  };

  // Launch Mock Interview Session
  const handleLaunchMockInterview = () => {
    navigate('/mock-interview', {
      state: {
        targetJob: interviewRole,
        difficulty: interviewDifficulty,
        jd: `Comprehensive technical evaluation for ${interviewRole} specializing in ${interviewFocus}. Tone: ${interviewTone}.`,
        resumeText: resumes[0]?.summary || 'Full-Stack Software Professional with React, Node.js, and cloud engineering background.'
      }
    });
  };

  // Filtered courses
  const filteredCourses = enrolledCourses.filter(c => 
    c.title?.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.category?.toLowerCase().includes(courseSearch.toLowerCase())
  );

  // Filtered jobs
  const filteredJobs = curatedJobPostings.filter(j => {
    const matchesDomain = selectedJobDomain === 'all' || j.domain === selectedJobDomain;
    const matchesSearch = !jobSearchTerm.trim() || 
      j.title?.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
      j.company?.toLowerCase().includes(jobSearchTerm.toLowerCase()) ||
      j.skills?.some(s => s.toLowerCase().includes(jobSearchTerm.toLowerCase()));
    return matchesDomain && matchesSearch;
  });

  return (
    <div className="student-dashboard-root">
      <div className="student-dashboard-layout">
        
        {/* ══════════════════════════════════════════════════════════════
            1. LEFT PANEL (SIDEBAR NAVIGATION & PROFILE)
           ══════════════════════════════════════════════════════════════ */}
        <aside className="student-sidebar">
          
          {/* Profile Card Summary */}
          <div className="student-profile-summary">
            <div className="student-avatar-badge">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
              <div className="student-streak-pill" title="14-Day Active Learning Streak">
                <Flame size={11} />
                <span>14d</span>
              </div>
            </div>

            <div className="student-name-meta">
              <h3 className="student-name-title">
                {user?.name || 'Jane Doe'}
              </h3>
              <div className="student-role-badge">
                <GraduationCap size={13} />
                <span>eSkillVeda Scholar</span>
              </div>
              <span className="student-goal-pill">
                Target: {targetRole}
              </span>
            </div>
          </div>

          {/* Navigation Tabs List */}
          <nav className="student-sidebar-nav">
            
            <button 
              className={`student-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <div className="student-nav-item-left">
                <BarChart3 size={17} />
                <span>Overview</span>
              </div>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'ai-tools' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai-tools')}
            >
              <div className="student-nav-item-left">
                <Sparkles size={17} />
                <span>AI Tools Studio</span>
              </div>
              <span className="student-nav-badge">3 Tools</span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => { setActiveTab('jobs'); setJobsSubtab('explore'); }}
            >
              <div className="student-nav-item-left">
                <Briefcase size={17} />
                <span>Jobs & Applications</span>
              </div>
              <span className="student-nav-badge">{candidateApps.length} Apps</span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveTab('calendar')}
            >
              <div className="student-nav-item-left">
                <Calendar size={17} />
                <span>Interview Calendar</span>
              </div>
              <span className="student-nav-badge" style={{ background: '#059669', color: '#fff', borderColor: '#059669' }}>
                {scheduledInterviews.length} Scheduled
              </span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'mock-interview' ? 'active' : ''}`}
              onClick={() => setActiveTab('mock-interview')}
            >
              <div className="student-nav-item-left">
                <Mic size={17} />
                <span>AI Mock Interview</span>
              </div>
              <span className="student-nav-badge">Live AI</span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'courses' ? 'active' : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <div className="student-nav-item-left">
                <BookOpen size={17} />
                <span>My Masterclasses</span>
              </div>
              <span className="student-nav-badge">{enrolledCourses.length || 3}</span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'certs' ? 'active' : ''}`}
              onClick={() => setActiveTab('certs')}
            >
              <div className="student-nav-item-left">
                <Award size={17} />
                <span>Certifications</span>
              </div>
              <span className="student-nav-badge">2</span>
            </button>

            <button 
              className={`student-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <div className="student-nav-item-left">
                <User size={17} />
                <span>Portfolio Profile</span>
              </div>
            </button>

          </nav>

          {/* Sidebar Footer & Actions */}
          <div className="student-sidebar-footer">
            
            {/* VidyAI Tutor Launcher */}
            <div 
              className="sidebar-action-card"
              onClick={() => navigate('/ai-school')}
            >
              <div className="sidebar-action-icon">
                <Bot size={18} />
              </div>
              <div className="sidebar-action-text">
                <h5>VidyAI Personal Tutor</h5>
                <p>24/7 Gemini 3.8 Flash Assistance</p>
              </div>
            </div>

            {/* Mentor Application Status / Trigger */}
            {mentorApplicationSubmitted ? (
              <div className="sidebar-action-card" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
                <div className="sidebar-action-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                  <CheckCircle2 size={18} />
                </div>
                <div className="sidebar-action-text">
                  <h5>Mentor Review Pending</h5>
                  <p>Academic Council Review</p>
                </div>
              </div>
            ) : (
              <button 
                type="button"
                className="btn-accent-student w-full"
                onClick={onApplyMentor}
              >
                <Briefcase size={15} />
                <span>Apply as Mentor</span>
              </button>
            )}

            {onSwitchToMentor && (
              <button 
                type="button"
                className="btn-secondary-student w-full"
                onClick={onSwitchToMentor}
                style={{ color: '#0c53a0', borderColor: 'rgba(12, 83, 160, 0.3)', marginBottom: '0.35rem' }}
                title="Directly test Mentor Studio view"
              >
                <ShieldCheck size={15} />
                <span>Switch to Mentor View</span>
              </button>
            )}

            <button 
              type="button"
              className="btn-secondary-student w-full"
              onClick={handleLogoutClick}
              style={{ color: '#ef4444' }}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>

          </div>

        </aside>

        {/* ══════════════════════════════════════════════════════════════
            2. RIGHT PANEL (DYNAMIC CONTENT WORKSPACE)
           ══════════════════════════════════════════════════════════════ */}
        <main className="student-workspace">
          
          {/* Workspace Top Header */}
          <header className="student-workspace-header">
            <div className="student-workspace-title">
              <h2>
                {activeTab === 'overview' && `Welcome back, ${user?.name || 'Jane'}!`}
                {activeTab === 'ai-tools' && 'AI Tools & Career Intelligence Studio'}
                {activeTab === 'jobs' && 'Hiring Platform & Applications Hub'}
                {activeTab === 'calendar' && 'Candidate Interview Calendar & Invites'}
                {activeTab === 'mock-interview' && 'AI Mock Interview Coach & Simulator'}
                {activeTab === 'courses' && 'Enrolled Masterclasses & Roadmaps'}
                {activeTab === 'certs' && 'Verified Cryptographic Certifications'}
                {activeTab === 'profile' && 'Professional Portfolio & Public Profile'}
              </h2>
              <p>
                {activeTab === 'overview' && 'Your personalized continuous learning and career acceleration dashboard.'}
                {activeTab === 'ai-tools' && 'Build and update ATS-verified resumes, analyze skill gaps, and schedule study roadmaps.'}
                {activeTab === 'jobs' && 'Track application statuses, view interview invites, explore open roles, and apply.'}
                {activeTab === 'calendar' && 'Upcoming technical interviews scheduled with recruiters. Join Google Meet or practice with AI.'}
                {activeTab === 'mock-interview' && 'Practice realistic technical and behavioral interviews with real-time feedback and scoring.'}
                {activeTab === 'courses' && 'Access interactive lectures, visual mindmaps, and resume lessons.'}
                {activeTab === 'certs' && 'Tamper-proof academic council credentials signed cryptographically.'}
                {activeTab === 'profile' && 'Manage your headline, experience, and competencies to impress recruiters.'}
              </p>
            </div>

            <div className="student-header-actions">
              {loading && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(12, 83, 160, 0.08)', color: 'var(--color-primary)' }}>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Syncing microservices...</span>
                </span>
              )}
              <button 
                className="btn-secondary-student"
                onClick={() => navigate('/hiring-platform')}
              >
                <Briefcase size={15} />
                <span>Open Hiring Portal</span>
              </button>
              <button 
                className="btn-primary-student"
                onClick={() => navigate('/resume-builder')}
              >
                <Sparkles size={15} />
                <span>AI Resume Builder</span>
              </button>
            </div>
          </header>

          {/* ──────────────────────────────────────────────────────────
              TAB 1: OVERVIEW & SPOTLIGHT
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Active Upcoming Interview Alert Banner */}
              {scheduledInterviews.length > 0 && (
                <div 
                  className="p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(12, 83, 160, 0.08))',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    borderRadius: '1.25rem'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#059669', color: '#fff' }}>
                      <Video size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded text-white" style={{ background: '#059669' }}>
                          Next Interview Confirmed
                        </span>
                        <span className="text-xs font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                          {scheduledInterviews[0].date} • {scheduledInterviews[0].time}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.2rem 0', color: 'var(--color-text-primary)' }}>
                        {scheduledInterviews[0].job_title} at {scheduledInterviews[0].company}
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>
                        Panel: {scheduledInterviews[0].panel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <a
                      href={scheduledInterviews[0].meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary-student flex-1 md:flex-none text-xs py-2"
                      style={{ textDecoration: 'none' }}
                    >
                      <Video size={14} />
                      <span>Join Google Meet</span>
                    </a>
                    <button
                      className="btn-secondary-student flex-1 md:flex-none text-xs py-2"
                      onClick={() => handleStartMockForRole(scheduledInterviews[0].job_title, scheduledInterviews[0].company, scheduledInterviews[0].focus)}
                    >
                      <Mic size={14} />
                      <span>AI Mock Drill</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Continue Active Course Spotlight */}
              <div className="continue-course-banner">
                <div className="continue-course-info">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                    Current Active Masterclass
                  </span>
                  <h3>
                    {enrolledCourses[0]?.title || 'Fullstack React & Node.js Masterclass'}
                  </h3>
                  <p>
                    Next Lesson: <strong>{enrolledCourses[0]?.nextLesson || 'Building Resilient Microservices & Gateways'}</strong>
                  </p>
                  
                  {/* Progress Indicator */}
                  <div className="mt-3" style={{ maxWidth: '420px' }}>
                    <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                      <span>Completed: {enrolledCourses[0]?.completedModules || 8} / {enrolledCourses[0]?.totalModules || 12} Modules</span>
                      <span style={{ color: 'var(--color-primary)' }}>{enrolledCourses[0]?.progressPercentage || 75}%</span>
                    </div>
                    <div className="student-progress-track">
                      <div 
                        className="student-progress-fill" 
                        style={{ width: `${enrolledCourses[0]?.progressPercentage || 75}%` }} 
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button 
                    className="btn-primary-student"
                    onClick={() => navigate(`/roadmap/${enrolledCourses[0]?.id || 'gen-ai-mastery'}`)}
                  >
                    <Play size={15} fill="currentColor" />
                    <span>Resume Lesson</span>
                  </button>
                </div>
              </div>

              {/* Quick Metric Stats Row */}
              <div className="student-stats-row">
                
                <div className="stat-metric-card">
                  <div className="stat-icon-box" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <div className="stat-metric-val">{studentStats.courses || enrolledCourses.length || 3}</div>
                    <div className="stat-metric-label">Enrolled Masterclasses</div>
                  </div>
                </div>

                <div className="stat-metric-card">
                  <div className="stat-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                    <TrendingUp size={22} />
                  </div>
                  <div>
                    <div className="stat-metric-val">{studentStats.avgProgress || 72}%</div>
                    <div className="stat-metric-label">Curriculum Progress</div>
                  </div>
                </div>

                <div 
                  className="stat-metric-card cursor-pointer"
                  onClick={() => { setActiveTab('jobs'); setJobsSubtab('tracker'); }}
                >
                  <div className="stat-icon-box" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7' }}>
                    <ClipboardList size={22} />
                  </div>
                  <div>
                    <div className="stat-metric-val">{candidateApps.length}</div>
                    <div className="stat-metric-label">Active Applications</div>
                  </div>
                </div>

                <div 
                  className="stat-metric-card cursor-pointer"
                  onClick={() => setActiveTab('calendar')}
                >
                  <div className="stat-icon-box" style={{ background: 'rgba(252, 208, 15, 0.2)', color: '#b45309' }}>
                    <Calendar size={22} />
                  </div>
                  <div>
                    <div className="stat-metric-val">{scheduledInterviews.length}</div>
                    <div className="stat-metric-label">Interviews Scheduled</div>
                  </div>
                </div>

              </div>

              {/* Quick AI Tools Shortcuts */}
              <div className="overview-tools-grid">
                
                <div 
                  className="overview-tool-card"
                  onClick={() => {
                    setActiveTab('ai-tools');
                    setAiToolSubtab('resumes');
                  }}
                >
                  <div>
                    <div className="stat-icon-box" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                      <FileText size={22} />
                    </div>
                    <h4>AI Resume Builder & Updater</h4>
                    <p>Build from scratch or update existing resumes with Gemini AI bullet rewrites and 98%+ ATS guarantee.</p>
                  </div>
                  <span className="overview-tool-link">
                    <span>Open Resume Studio</span>
                    <ArrowRight size={14} />
                  </span>
                </div>

                <div 
                  className="overview-tool-card"
                  onClick={() => {
                    setActiveTab('jobs');
                    setJobsSubtab('tracker');
                  }}
                >
                  <div>
                    <div className="stat-icon-box" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7' }}>
                      <ClipboardList size={22} />
                    </div>
                    <h4>Application Tracker & Pipeline</h4>
                    <p>Track recruiter stages: Applied, AI Shortlisted, Technical Interview, and Offer Extended.</p>
                  </div>
                  <span className="overview-tool-link">
                    <span>View Applications ({candidateApps.length})</span>
                    <ArrowRight size={14} />
                  </span>
                </div>

                <div 
                  className="overview-tool-card"
                  onClick={() => setActiveTab('mock-interview')}
                >
                  <div>
                    <div className="stat-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                      <Mic size={22} />
                    </div>
                    <h4>AI Mock Interview Tool</h4>
                    <p>Practice realistic role-specific technical and behavioral questions with real-time AI feedback.</p>
                  </div>
                  <span className="overview-tool-link">
                    <span>Start Practice Session</span>
                    <ArrowRight size={14} />
                  </span>
                </div>

              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 2: AI TOOLS STUDIO (RESUME, SKILL GAP, STUDY PLAN)
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'ai-tools' && (
            <div className="space-y-6">
              
              {/* Sub-tab Navigation */}
              <div className="ai-tools-subtabs">
                <button 
                  className={`ai-tool-subtab-btn ${aiToolSubtab === 'resumes' ? 'active' : ''}`}
                  onClick={() => setAiToolSubtab('resumes')}
                >
                  <Sparkles size={15} />
                  <span>Resume AI Tools (Update & Build)</span>
                </button>

                <button 
                  className={`ai-tool-subtab-btn ${aiToolSubtab === 'skillgap' ? 'active' : ''}`}
                  onClick={() => setAiToolSubtab('skillgap')}
                >
                  <Target size={15} />
                  <span>AI Skill Gap Analyzer</span>
                </button>

                <button 
                  className={`ai-tool-subtab-btn ${aiToolSubtab === 'studyplan' ? 'active' : ''}`}
                  onClick={() => setAiToolSubtab('studyplan')}
                >
                  <Calendar size={15} />
                  <span>AI Study Planner</span>
                </button>
              </div>

              {/* SUB-VIEW 1: RESUME AI TOOLS (UPDATE OR BUILD) */}
              {aiToolSubtab === 'resumes' && (
                <div className="space-y-6">
                  
                  {/* Action Banners */}
                  <div className="resume-action-banners">
                    
                    <div className="resume-action-card">
                      <div>
                        <div className="stat-icon-box mb-3" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                          <Plus size={22} />
                        </div>
                        <h4>Build New ATS Resume with AI</h4>
                        <p>Generate a professional Harvard-standard resume from scratch tailored to your target engineering domain.</p>
                      </div>
                      <button 
                        className="btn-primary-student"
                        onClick={() => navigate('/resume-builder')}
                      >
                        <Sparkles size={14} />
                        <span>Launch Resume Builder</span>
                      </button>
                    </div>

                    <div className="resume-action-card">
                      <div>
                        <div className="stat-icon-box mb-3" style={{ background: 'rgba(252, 208, 15, 0.2)', color: '#b45309' }}>
                          <Sliders size={22} />
                        </div>
                        <h4>Update & Audit Existing Resume</h4>
                        <p>Calibrate bullet points, score ATS readability, and optimize keywords to match specific job descriptions.</p>
                      </div>
                      <button 
                        className="btn-secondary-student"
                        onClick={() => navigate('/resume-homepage')}
                      >
                        <ExternalLink size={14} />
                        <span>Browse Templates & Updater</span>
                      </button>
                    </div>

                  </div>

                  {/* Saved Resumes List */}
                  <div className="student-card">
                    <div className="student-card-header">
                      <div className="student-card-title-group">
                        <div className="student-card-icon-wrap" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                          <FileText size={20} />
                        </div>
                        <div>
                          <h3>Saved Resumes & ATS Quality Scores</h3>
                          <p>All active versions calibrated with Gemini AI keyword density checks</p>
                        </div>
                      </div>

                      <button 
                        className="btn-primary-student"
                        onClick={() => navigate('/resume-builder')}
                      >
                        <Plus size={14} />
                        <span>New Resume</span>
                      </button>
                    </div>

                    <div className="resumes-grid">
                      {resumes.map((res, idx) => (
                        <div key={res.id || idx} className="resume-item-card">
                          <div>
                            <div className="resume-item-header">
                              <span className="resume-role-tag">{res.targetRole || 'Fullstack Developer'}</span>
                              <span className="resume-ats-pill">ATS {res.atsScore || 96}%</span>
                            </div>
                            <h4 className="resume-item-title">{res.title || 'Production Ready Engineering Resume'}</h4>
                            <p className="resume-item-meta">
                              Template: {res.template || 'Harvard Standard'} • {res.updatedAt ? new Date(res.updatedAt).toLocaleDateString() : 'Updated recently'}
                            </p>
                          </div>

                          <div className="flex gap-2 pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                            <button 
                              className="btn-primary-student flex-1 py-1.5 text-xs"
                              onClick={() => navigate('/resume-builder')}
                            >
                              <Sparkles size={13} />
                              <span>Edit with AI</span>
                            </button>
                            <button 
                              className="btn-secondary-student py-1.5 text-xs"
                              onClick={() => toast.success('Exporting high-resolution PDF...')}
                            >
                              <Download size={13} />
                              <span>PDF</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* SUB-VIEW 2: AI SKILL GAP ANALYZER */}
              {aiToolSubtab === 'skillgap' && (
                <div className="student-card">
                  <div className="student-card-header">
                    <div className="student-card-title-group">
                      <div className="student-card-icon-wrap" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7' }}>
                        <Target size={22} />
                      </div>
                      <div>
                        <h3>AI Skill Gap Analyzer</h3>
                        <p>Powered by eSkillVeda Student Microservice (Port 8001)</p>
                      </div>
                    </div>
                  </div>

                  {/* Target Role Selector */}
                  <div>
                    <label className="form-group-label">Select Target Role</label>
                    <div className="role-pills-row">
                      {DEFAULT_TARGET_ROLES.map(role => (
                        <button
                          key={role}
                          type="button"
                          className={`role-pill-btn ${targetRole === role ? 'active' : ''}`}
                          onClick={() => {
                            setTargetRole(role);
                            setCurrentSkills(DEFAULT_SKILLS_FOR_ROLE[role]?.slice(0, 3) || ['React', 'Python']);
                          }}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Current Skills Tags Input */}
                  <div className="mt-4">
                    <label className="form-group-label">Your Current Competencies</label>
                    <div className="skills-tags-box">
                      {currentSkills.map(skill => (
                        <span key={skill} className="skill-chip">
                          <span>{skill}</span>
                          <button 
                            type="button" 
                            className="skill-chip-del"
                            onClick={() => handleRemoveSkill(skill)}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>

                    <form onSubmit={handleAddSkill} className="flex gap-2 mt-3">
                      <input 
                        type="text"
                        placeholder="Type skill & press enter (e.g. Docker, GraphQL, Kubernetes)..."
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        className="job-search-input flex-1"
                      />
                      <button type="submit" className="btn-secondary-student">
                        <Plus size={15} />
                        <span>Add Tag</span>
                      </button>
                    </form>
                  </div>

                  {/* Action Button */}
                  <div className="mt-6">
                    <button 
                      className="btn-primary-student"
                      onClick={handleAnalyzeSkillGap}
                      disabled={isAnalyzingGap}
                    >
                      {isAnalyzingGap ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Analyzing Role Benchmarks...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Execute AI Skill Gap Analysis</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Result Box */}
                  {gapResult && (
                    <div className="gap-assessment-card">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                            Assessment Outcome
                          </span>
                          <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.2rem 0 0 0' }}>
                            Readiness Score for {gapResult.targetRole}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--color-primary)' }}>
                            {gapResult.readinessScore}%
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Job Match</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div>
                          <h5 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#b45309', marginBottom: '0.5rem' }}>
                            Missing Required Competencies
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {gapResult.missingSkills?.map(skill => (
                              <span key={skill} className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#b45309', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                                + {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h5 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#059669', marginBottom: '0.5rem' }}>
                            Recommended Action Plan
                          </h5>
                          <ul className="space-y-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            {gapResult.recommendedRoadmap?.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 size={14} color="#059669" className="shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* SUB-VIEW 3: AI STUDY PLANNER */}
              {aiToolSubtab === 'studyplan' && (
                <div className="student-card">
                  <div className="student-card-header">
                    <div className="student-card-title-group">
                      <div className="student-card-icon-wrap" style={{ background: 'rgba(147, 51, 234, 0.12)', color: '#7e22ce' }}>
                        <Calendar size={22} />
                      </div>
                      <div>
                        <h3>AI Personalized Study Planner</h3>
                        <p>Synthesize structured 4-week milestones tailored to your available weekly hours</p>
                      </div>
                    </div>
                  </div>

                  {/* Goal Input */}
                  <div>
                    <label className="form-group-label">Learning Goal / Target Milestone</label>
                    <input 
                      type="text"
                      value={studyGoal}
                      onChange={(e) => setStudyGoal(e.target.value)}
                      className="job-search-input"
                    />
                  </div>

                  {/* Slider */}
                  <div className="mt-5">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Weekly Study Commitment</span>
                      <span style={{ color: 'var(--color-primary)' }}>{weeklyHours} Hours / Week</span>
                    </div>
                    <input 
                      type="range"
                      min="4"
                      max="35"
                      value={weeklyHours}
                      onChange={(e) => setWeeklyHours(Number(e.target.value))}
                      className="w-full cursor-pointer"
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                  </div>

                  {/* Generate Button */}
                  <div className="mt-6">
                    <button 
                      className="btn-primary-student"
                      onClick={handleGenerateStudyPlan}
                      disabled={isGeneratingPlan}
                    >
                      {isGeneratingPlan ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Generating 4-Week Schedule...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Generate 4-Week Study Plan</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Generated Plan Timeline */}
                  {studyPlanResult && (
                    <div className="mt-8">
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>
                        4-Week Milestone Timeline
                      </h4>
                      <div className="space-y-3">
                        {studyPlanResult.weeklyPlan?.map((plan) => (
                          <div 
                            key={plan.week} 
                            className="flex items-start gap-3 p-3 rounded-xl"
                            style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)' }}
                          >
                            <span 
                              className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shrink-0"
                              style={{ background: 'var(--color-primary)' }}
                            >
                              Week {plan.week}
                            </span>
                            <div>
                              <h5 style={{ fontSize: '0.92rem', fontWeight: 800, margin: '0 0 0.2rem 0', color: 'var(--color-text-primary)' }}>
                                {plan.topic}
                              </h5>
                              <p className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                                <Clock size={12} />
                                <span>{plan.hours} hours dedicated study</span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 3: JOBS & APPLICATIONS (EXPLORE, TRACKER, CALENDAR)
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              
              {/* Jobs Workspace Sub-tabs Bar */}
              <div className="jobs-subtabs">
                <button 
                  className={`jobs-subtab-btn ${jobsSubtab === 'explore' ? 'active' : ''}`}
                  onClick={() => setJobsSubtab('explore')}
                >
                  <Briefcase size={15} />
                  <span>Explore Open Opportunities ({filteredJobs.length})</span>
                </button>

                <button 
                  className={`jobs-subtab-btn ${jobsSubtab === 'tracker' ? 'active' : ''}`}
                  onClick={() => setJobsSubtab('tracker')}
                >
                  <ClipboardList size={15} />
                  <span>Application Tracker & Status ({candidateApps.length})</span>
                </button>

                <button 
                  className={`jobs-subtab-btn ${jobsSubtab === 'calendar' ? 'active' : ''}`}
                  onClick={() => setJobsSubtab('calendar')}
                >
                  <Calendar size={15} />
                  <span>Interview Calendar & Invites ({scheduledInterviews.length})</span>
                </button>
              </div>

              {/* ── SUB-VIEW: 1. EXPLORE JOBS ── */}
              {jobsSubtab === 'explore' && (
                <div className="space-y-6">
                  {/* Search & Domain Filter Bar */}
                  <div className="job-search-filter-bar">
                    <div className="job-search-input-wrapper">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                      <input 
                        type="text"
                        placeholder="Search jobs by title, company, or skills (e.g. React, LLM, Cloud)..."
                        value={jobSearchTerm}
                        onChange={(e) => setJobSearchTerm(e.target.value)}
                        className="job-search-input"
                      />
                    </div>

                    <div className="job-domain-pills">
                      {[
                        { id: 'all', label: 'All Openings' },
                        { id: 'ai', label: 'AI & Machine Learning' },
                        { id: 'life-science', label: 'Life Sciences' },
                        { id: 'robotics', label: 'Robotics' },
                        { id: 'quantum', label: 'Quantum' },
                        { id: 'tech', label: 'Full-Stack' }
                      ].map(f => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedJobDomain(f.id)}
                          className={`job-domain-pill ${selectedJobDomain === f.id ? 'active' : ''}`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Jobs Grid */}
                  <div className="jobs-listings-grid">
                    {filteredJobs.map(job => {
                      const isApplied = appliedJobs.includes(job.id);

                      return (
                        <div key={job.id} className="job-card">
                          <div>
                            <div className="job-card-top">
                              <span className="job-company-icon">{job.logo || '💼'}</span>
                              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                                {job.posted}
                              </span>
                            </div>

                            <h4 className="job-title-text mt-2">{job.title}</h4>
                            <p className="job-company-meta">{job.company}</p>

                            <div className="job-specs-row">
                              <span className="job-spec-item">
                                <MapPin size={13} style={{ color: 'var(--color-primary)' }} />
                                <span>{job.location}</span>
                              </span>
                              <span className="job-spec-item font-bold" style={{ color: '#059669' }}>
                                <DollarSign size={13} />
                                <span>{job.salary}</span>
                              </span>
                            </div>

                            <div className="job-skills-row mt-3">
                              {job.skills?.slice(0, 4).map(skill => (
                                <span key={skill} className="job-skill-tag">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                            <button 
                              className={`w-full ${isApplied ? 'btn-secondary-student' : 'btn-primary-student'}`}
                              onClick={() => handleApplyJob(job)}
                              disabled={isApplied}
                              style={isApplied ? { borderColor: '#10b981', color: '#059669' } : {}}
                            >
                              {isApplied ? (
                                <>
                                  <CheckCircle2 size={15} color="#059669" />
                                  <span>Application Submitted</span>
                                </>
                              ) : (
                                <>
                                  <Send size={14} />
                                  <span>1-Click Apply with ATS Resume</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── SUB-VIEW: 2. APPLICATION TRACKER & STATUS ── */}
              {jobsSubtab === 'tracker' && (
                <div className="space-y-6">
                  <div className="student-card">
                    <div className="student-card-header">
                      <div className="student-card-title-group">
                        <div className="student-card-icon-wrap" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                          <ClipboardList size={22} />
                        </div>
                        <div>
                          <h3>Your Application Pipeline & Recruiter Status</h3>
                          <p>Live candidate tracking across screening, interview rounds, and offers</p>
                        </div>
                      </div>

                      <button 
                        className="btn-secondary-student"
                        onClick={() => setJobsSubtab('explore')}
                      >
                        <Search size={14} />
                        <span>Find More Openings</span>
                      </button>
                    </div>

                    <div className="app-tracker-list">
                      {candidateApps.map((app) => (
                        <div key={app.id} className="app-tracker-card">
                          
                          {/* Top Row: Title, Company, Status Badge & Score */}
                          <div className="app-tracker-top">
                            <div className="app-tracker-company-group">
                              <span className="app-tracker-icon">{app.logo || '💼'}</span>
                              <div>
                                <h4 className="app-tracker-title">{app.job_title}</h4>
                                <p className="app-tracker-company">{app.company} • {app.location || 'Remote/Hybrid'}</p>
                                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                  Applied on: {new Date(app.applied_at).toLocaleDateString()} • Package: <strong style={{ color: '#059669' }}>{app.salary || '₹24+ LPA'}</strong>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                                {app.match_score || 94}% ATS Match
                              </span>
                              <span 
                                className="text-xs font-bold px-3 py-1 rounded-full"
                                style={
                                  app.status.includes('Scheduled') 
                                    ? { background: 'rgba(16, 185, 129, 0.15)', color: '#059669', border: '1px solid rgba(16, 185, 129, 0.3)' }
                                    : app.status.includes('Shortlisted')
                                    ? { background: 'rgba(14, 165, 233, 0.15)', color: '#0284c7', border: '1px solid rgba(14, 165, 233, 0.3)' }
                                    : { background: 'rgba(245, 158, 11, 0.15)', color: '#b45309', border: '1px solid rgba(245, 158, 11, 0.3)' }
                                }
                              >
                                {app.status}
                              </span>
                            </div>
                          </div>

                          {/* Multi-Stage Progress Stepper */}
                          <div className="app-stage-pipeline">
                            <div className={`app-stage-step ${app.current_stage >= 1 ? 'active' : ''}`}>
                              <div className={`app-stage-dot ${app.current_stage > 1 ? 'completed' : app.current_stage === 1 ? 'active' : 'pending'}`}>
                                {app.current_stage > 1 ? <Check size={14} /> : '1'}
                              </div>
                              <span className="app-stage-label">Applied</span>
                            </div>

                            <div className={`app-stage-step ${app.current_stage >= 2 ? 'active' : ''}`}>
                              <div className={`app-stage-dot ${app.current_stage > 2 ? 'completed' : app.current_stage === 2 ? 'active' : 'pending'}`}>
                                {app.current_stage > 2 ? <Check size={14} /> : '2'}
                              </div>
                              <span className="app-stage-label">AI Resume Shortlisted</span>
                            </div>

                            <div className={`app-stage-step ${app.current_stage >= 3 ? 'active' : ''}`}>
                              <div className={`app-stage-dot ${app.current_stage > 3 ? 'completed' : app.current_stage === 3 ? 'active' : 'pending'}`}>
                                {app.current_stage > 3 ? <Check size={14} /> : '3'}
                              </div>
                              <span className="app-stage-label">Technical Round</span>
                            </div>

                            <div className={`app-stage-step ${app.current_stage >= 4 ? 'active' : ''}`}>
                              <div className={`app-stage-dot ${app.current_stage >= 4 ? 'completed' : 'pending'}`}>
                                4
                              </div>
                              <span className="app-stage-label">Offer Extended</span>
                            </div>
                          </div>

                          {/* Recruiter Notes & Actions */}
                          <div className="p-3 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3" style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)' }}>
                            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                              <span className="font-bold" style={{ color: 'var(--color-primary)' }}>Recruiter Note: </span>
                              <span>{app.notes || 'Your application has been received and prioritized by the talent acquisition team.'}</span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                              <button
                                className="btn-secondary-student text-xs py-1.5 flex-1 md:flex-none"
                                onClick={() => handleStartMockForRole(app.job_title, app.company, 'Technical System Architecture')}
                              >
                                <Mic size={13} />
                                <span>Practice AI Mock Interview</span>
                              </button>

                              {app.interview_date && (
                                <a
                                  href={app.meeting_link || 'https://meet.google.com/esk-veda-hire'}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn-primary-student text-xs py-1.5 flex-1 md:flex-none"
                                  style={{ textDecoration: 'none' }}
                                >
                                  <Video size={13} />
                                  <span>Join Meet</span>
                                </a>
                              )}
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── SUB-VIEW: 3. INTERVIEW CALENDAR & INVITES ── */}
              {jobsSubtab === 'calendar' && (
                <div className="space-y-6">
                  <div className="student-card">
                    <div className="student-card-header">
                      <div className="student-card-title-group">
                        <div className="student-card-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                          <Calendar size={22} />
                        </div>
                        <div>
                          <h3>Scheduled Candidate Interviews</h3>
                          <p>Upcoming Google Meet panels coordinated by eSkillVeda hiring partner companies</p>
                        </div>
                      </div>
                    </div>

                    <div className="interview-calendar-grid">
                      {scheduledInterviews.map((inv) => (
                        <div key={inv.id} className="interview-calendar-card">
                          <div>
                            <div className="calendar-date-header mb-3">
                              <div className="calendar-date-badge">
                                <span className="calendar-month">{inv.month}</span>
                                <span className="calendar-day">{inv.day}</span>
                              </div>
                              <div>
                                <span className="text-xs font-bold" style={{ color: '#059669' }}>
                                  CONFIRMED INTERVIEW
                                </span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.15rem 0', color: 'var(--color-text-primary)' }}>
                                  {inv.job_title}
                                </h4>
                                <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
                                  {inv.company}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                              <p className="flex items-center gap-1.5" style={{ margin: 0 }}>
                                <Clock size={13} style={{ color: 'var(--color-primary)' }} />
                                <span><strong>Time:</strong> {inv.time}</span>
                              </p>
                              <p className="flex items-center gap-1.5" style={{ margin: '0.25rem 0 0 0' }}>
                                <User size={13} style={{ color: 'var(--color-primary)' }} />
                                <span><strong>Panel:</strong> {inv.panel}</span>
                              </p>
                              <p className="flex items-center gap-1.5" style={{ margin: '0.25rem 0 0 0' }}>
                                <Target size={13} style={{ color: 'var(--color-primary)' }} />
                                <span><strong>Key Topics:</strong> {inv.focus}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                            <div className="flex gap-2">
                              <a
                                href={inv.meeting_link}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-primary-student flex-1 py-2 text-xs"
                                style={{ textDecoration: 'none' }}
                              >
                                <Video size={14} />
                                <span>Join Google Meet</span>
                              </a>
                              <button
                                className="btn-secondary-student py-2 text-xs"
                                onClick={() => {
                                  navigator.clipboard?.writeText(inv.meeting_link);
                                  toast.success('Meeting link copied to clipboard!');
                                }}
                                title="Copy Meeting Link"
                              >
                                <Copy size={14} />
                              </button>
                            </div>

                            <button
                              className="btn-secondary-student w-full py-1.5 text-xs"
                              onClick={() => handleStartMockForRole(inv.job_title, inv.company, inv.focus)}
                            >
                              <Mic size={13} />
                              <span>Pre-Interview AI Mock Drill</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 4: INTERVIEW CALENDAR (DIRECT TAB FROM SIDEBAR)
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              <div className="student-card">
                <div className="student-card-header">
                  <div className="student-card-title-group">
                    <div className="student-card-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                      <Calendar size={22} />
                    </div>
                    <div>
                      <h3>Scheduled Candidate Interviews & Calendar</h3>
                      <p>All active Google Meet and technical evaluation invitations sent by recruiters</p>
                    </div>
                  </div>

                  <button 
                    className="btn-primary-student"
                    onClick={() => { setActiveTab('jobs'); setJobsSubtab('tracker'); }}
                  >
                    <ClipboardList size={14} />
                    <span>View Application Tracker</span>
                  </button>
                </div>

                <div className="interview-calendar-grid">
                  {scheduledInterviews.map((inv) => (
                    <div key={inv.id} className="interview-calendar-card">
                      <div>
                        <div className="calendar-date-header mb-3">
                          <div className="calendar-date-badge">
                            <span className="calendar-month">{inv.month}</span>
                            <span className="calendar-day">{inv.day}</span>
                          </div>
                          <div>
                            <span className="text-xs font-bold" style={{ color: '#059669' }}>
                              CONFIRMED INTERVIEW
                            </span>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.15rem 0', color: 'var(--color-text-primary)' }}>
                              {inv.job_title}
                            </h4>
                            <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
                              {inv.company}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          <p className="flex items-center gap-1.5" style={{ margin: 0 }}>
                            <Clock size={13} style={{ color: 'var(--color-primary)' }} />
                            <span><strong>Time:</strong> {inv.time}</span>
                          </p>
                          <p className="flex items-center gap-1.5" style={{ margin: '0.25rem 0 0 0' }}>
                            <User size={13} style={{ color: 'var(--color-primary)' }} />
                            <span><strong>Panel:</strong> {inv.panel}</span>
                          </p>
                          <p className="flex items-center gap-1.5" style={{ margin: '0.25rem 0 0 0' }}>
                            <Target size={13} style={{ color: 'var(--color-primary)' }} />
                            <span><strong>Key Topics:</strong> {inv.focus}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                        <div className="flex gap-2">
                          <a
                            href={inv.meeting_link}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary-student flex-1 py-2 text-xs"
                            style={{ textDecoration: 'none' }}
                          >
                            <Video size={14} />
                            <span>Join Google Meet</span>
                          </a>
                          <button
                            className="btn-secondary-student py-2 text-xs"
                            onClick={() => {
                              navigator.clipboard?.writeText(inv.meeting_link);
                              toast.success('Meeting link copied to clipboard!');
                            }}
                            title="Copy Meeting Link"
                          >
                            <Copy size={14} />
                          </button>
                        </div>

                        <button
                          className="btn-secondary-student w-full py-1.5 text-xs"
                          onClick={() => handleStartMockForRole(inv.job_title, inv.company, inv.focus)}
                        >
                          <Mic size={13} />
                          <span>Pre-Interview AI Mock Drill</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 5: AI MOCK INTERVIEW TOOL
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'mock-interview' && (
            <div className="space-y-6">
              
              {/* Quick Interview Drill Launcher for Scheduled Interviews */}
              {scheduledInterviews.length > 0 && (
                <div 
                  className="p-4 rounded-xl"
                  style={{
                    background: 'linear-gradient(135deg, rgba(12, 83, 160, 0.08), rgba(16, 185, 129, 0.06))',
                    border: '1px solid rgba(12, 83, 160, 0.2)',
                    borderRadius: '1.15rem'
                  }}
                >
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                    🎯 Fast Prep for Scheduled Panels
                  </span>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)', margin: '0.2rem 0 0.75rem 0' }}>
                    1-Click calibrate simulator for your confirmed recruiter interviews:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {scheduledInterviews.map((inv) => (
                      <button
                        key={inv.id}
                        className="btn-secondary-student text-xs py-1.5"
                        onClick={() => {
                          setInterviewRole(inv.job_title);
                          setInterviewFocus(inv.focus);
                          toast.success(`Loaded role context for ${inv.company}!`);
                        }}
                      >
                        <Play size={12} fill="currentColor" />
                        <span>Practice for {inv.company} ({inv.job_title})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mock-interview-dashboard-grid">
                
                {/* Calibration Controls */}
                <div className="mock-config-card">
                  <div className="student-card-title-group mb-2">
                    <div className="student-card-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                      <Mic size={22} />
                    </div>
                    <div>
                      <h3>Calibrate AI Mock Interview</h3>
                      <p>Set role parameters to simulate realistic recruiter & technical rounds</p>
                    </div>
                  </div>

                  {/* Target Role */}
                  <div>
                    <label className="form-group-label">Target Role</label>
                    <select 
                      value={interviewRole}
                      onChange={(e) => setInterviewRole(e.target.value)}
                      className="mock-interview-input"
                    >
                      <option value="Fullstack Developer">Fullstack Software Engineer</option>
                      <option value="AI Engineer">Generative AI & LLM Systems Engineer</option>
                      <option value="Frontend Architect">Frontend Architect (React 19 & Next.js)</option>
                      <option value="DevOps & Cloud Engineer">DevOps & Cloud Infrastructure Engineer</option>
                      <option value="Life Sciences Specialist">Life Sciences Clinical Data Specialist</option>
                    </select>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="form-group-label">Interview Difficulty</label>
                    <div className="flex gap-2">
                      {['Junior', 'Medium', 'Senior Staff'].map(lvl => (
                        <button
                          key={lvl}
                          type="button"
                          className={`role-pill-btn flex-1 text-center ${interviewDifficulty === lvl ? 'active' : ''}`}
                          onClick={() => setInterviewDifficulty(lvl)}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Focus Domain */}
                  <div>
                    <label className="form-group-label">Evaluation Focus</label>
                    <input 
                      type="text"
                      value={interviewFocus}
                      onChange={(e) => setInterviewFocus(e.target.value)}
                      placeholder="e.g. System Design, REST APIs, Microservices, Python..."
                      className="mock-interview-input"
                    />
                  </div>

                  {/* Tone */}
                  <div>
                    <label className="form-group-label">Recruiter Persona Tone</label>
                    <div className="flex gap-2">
                      {['Professional', 'Challenging', 'Supportive'].map(t => (
                        <button
                          key={t}
                          type="button"
                          className={`role-pill-btn flex-1 text-center ${interviewTone === t ? 'active' : ''}`}
                          onClick={() => setInterviewTone(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Launch Simulator Button */}
                  <div className="pt-2">
                    <button 
                      className="btn-primary-student w-full py-3"
                      onClick={handleLaunchMockInterview}
                    >
                      <Play size={16} fill="currentColor" />
                      <span>Launch AI Mock Interview Session</span>
                    </button>
                  </div>
                </div>

                {/* Readiness Analytics Card */}
                <div className="readiness-score-card">
                  <div>
                    <div className="text-center mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-primary)' }}>
                        Current Readiness Benchmark
                      </span>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.2rem 0 1rem 0' }}>
                        Interview Competency Score
                      </h4>

                      <div className="readiness-score-circle">
                        <span className="readiness-pct">86%</span>
                        <span className="readiness-sub">Ready</span>
                      </div>
                    </div>

                    <div className="readiness-metrics-list">
                      <div className="readiness-metric-item">
                        <span>Technical Accuracy</span>
                        <strong style={{ color: 'var(--color-primary)' }}>88% (Proficient)</strong>
                      </div>
                      <div className="readiness-metric-item">
                        <span>System Architecture</span>
                        <strong style={{ color: 'var(--color-primary)' }}>82% (Solid)</strong>
                      </div>
                      <div className="readiness-metric-item">
                        <span>Communication & Structure</span>
                        <strong style={{ color: '#059669' }}>90% (Outstanding)</strong>
                      </div>
                      <div className="readiness-metric-item">
                        <span>Problem Solving Agility</span>
                        <strong style={{ color: '#059669' }}>85% (High)</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl" style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)' }}>
                    <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--color-primary)' }}>
                      <Sparkles size={14} />
                      <span>AI Recommendation:</span>
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)', margin: '0.25rem 0 0 0' }}>
                      Focus on clarifying constraints in distributed data pipelines before proposing solutions to achieve a 95%+ senior score.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 6: MY MASTERCLASSES
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              
              {/* Search Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="job-search-input-wrapper w-full sm:w-80">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                  <input 
                    type="text"
                    placeholder="Search enrolled courses..."
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    className="job-search-input"
                  />
                </div>

                <button 
                  className="btn-primary-student"
                  onClick={() => navigate('/courses')}
                >
                  <Plus size={15} />
                  <span>Enroll in New Course</span>
                </button>
              </div>

              {/* Courses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                  <div key={course.id} className="student-card flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(12, 83, 160, 0.1)', color: 'var(--color-primary)' }}>
                          {course.category || 'Masterclass'}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                          PRO VERIFIED
                        </span>
                      </div>

                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0', color: 'var(--color-text-primary)' }}>
                        {course.title}
                      </h4>

                      {course.nextLesson && (
                        <p className="text-xs flex items-center gap-1 mt-2" style={{ color: 'var(--color-text-muted)' }}>
                          <Play size={12} style={{ color: 'var(--color-primary)' }} />
                          <span>Next: {course.nextLesson}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
                      <div className="student-progress-track mb-2">
                        <div 
                          className="student-progress-fill" 
                          style={{ width: `${course.progressPercentage || 60}%` }} 
                        />
                      </div>
                      <div className="flex justify-between text-xs font-semibold mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                        <span>{course.completedModules || 5} of {course.totalModules || 8} Modules</span>
                        <span style={{ color: 'var(--color-primary)' }}>{course.progressPercentage || 60}%</span>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          className="btn-primary-student flex-1 text-xs py-1.5"
                          onClick={() => navigate(`/roadmap/${course.id}`)}
                        >
                          <Play size={13} fill="currentColor" />
                          <span>Continue</span>
                        </button>
                        <button 
                          className="btn-secondary-student text-xs py-1.5"
                          onClick={() => navigate(`/roadmap/${course.id}`)}
                          title="Interactive Visual Roadmap"
                        >
                          <Layers size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 7: VERIFIED CERTIFICATIONS
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'certs' && (
            <div className="student-card">
              <div className="student-card-header">
                <div className="student-card-title-group">
                  <div className="student-card-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h3>Cryptographically Verified Certificates</h3>
                    <p>Tamper-proof academic council credentials verifiable via on-chain UUID hash signatures</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                
                <div className="p-4 rounded-xl" style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)' }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold" style={{ color: '#059669' }}>CREDENTIAL VERIFIED</span>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--color-text-primary)' }}>
                        Fullstack React & Node.js Masterclass
                      </h4>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                        Issued by eSkillVeda Academic Council
                      </p>
                    </div>
                    <Award size={24} color="#059669" />
                  </div>
                  <div className="text-[11px] font-mono mt-3" style={{ color: 'var(--color-text-muted)' }}>
                    ID: ESK-2026-REACT-8842
                  </div>
                  <button 
                    className="btn-secondary-student w-full mt-3 py-1.5 text-xs"
                    onClick={() => toast.success('Certificate download initialized!')}
                  >
                    <Download size={13} />
                    <span>Download Certificate</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl" style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)' }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold" style={{ color: '#059669' }}>CREDENTIAL VERIFIED</span>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--color-text-primary)' }}>
                        Generative AI & LLM Systems Architect
                      </h4>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                        Issued by eSkillVeda Academic Council
                      </p>
                    </div>
                    <Award size={24} color="#059669" />
                  </div>
                  <div className="text-[11px] font-mono mt-3" style={{ color: 'var(--color-text-muted)' }}>
                    ID: ESK-2026-LLM-3190
                  </div>
                  <button 
                    className="btn-secondary-student w-full mt-3 py-1.5 text-xs"
                    onClick={() => toast.success('Certificate download initialized!')}
                  >
                    <Download size={13} />
                    <span>Download Certificate</span>
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 8: PORTFOLIO PROFILE
             ────────────────────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="student-card">
              <LinkedInStyleProfile user={user} />
            </div>
          )}

        </main>

      </div>
    </div>
  );
};

export default StudentDashboard;
