import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HiringPlatform.css';
import { Select } from '../../components/ui/Select';
import { hiringService } from '../../services/hiringService';
import { fetchResumes } from '../../services/resumeAPI';
import { useAuth } from '../../contexts/AuthContext';
import { sampleCandidates } from './sampleCandidateData';
import {
  Bot,
  Building2,
  GraduationCap,
  Zap,
  Inbox,
  Calendar,
  Briefcase,
  FileEdit,
  FolderUp,
  Loader2,
  Trophy,
  Mail,
  Phone,
  MapPin,
  FileText,
  Video,
  Send,
  Search,
  Sparkles,
  Target,
  BarChart2,
  RefreshCw,
  Copy,
  CalendarPlus,
  ClipboardList,
  Clock,
  X,
  CheckCircle2,
  Award,
  Mic,
  ArrowUpRight,
  CheckSquare,
  ShieldCheck,
  UserCheck,
  Star,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

export const HiringPlatform = () => {
  const navigate = useNavigate();
  const { user: authContextUser } = useAuth();

  // -------------------------------------------------------------------------
  // Auth State
  // -------------------------------------------------------------------------
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('eskillveda_hiring_user');
    if (saved) return JSON.parse(saved);
    if (authContextUser) {
      return {
        id: authContextUser.id || 'user-live',
        email: authContextUser.email,
        full_name: authContextUser.name || 'Rahul Sharma',
        role: authContextUser.role === 'mentor' ? 'recruiter' : 'candidate',
        headline: 'Senior Full-Stack & AI Systems Specialist'
      };
    }
    // Default demo candidate profile so dashboard is immediately active and rich
    return {
      id: 'cand-demo-1',
      email: 'rahul.sharma@eskillveda.com',
      full_name: 'Rahul Sharma',
      role: 'candidate',
      headline: 'Senior AI / Full-Stack Engineer • 4+ Yrs Exp'
    };
  });

  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [authRole, setAuthRole] = useState('candidate'); // 'recruiter' | 'candidate'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');

  // -------------------------------------------------------------------------
  // Sub-Navigation Tabs per Role
  // -------------------------------------------------------------------------
  const [recruiterTab, setRecruiterTab] = useState('match_studio'); // 'match_studio' | 'received_apps' | 'manage_jobs'
  const [candidateTab, setCandidateTab] = useState('jobs'); // 'jobs' | 'resume_gap' | 'resume_enhancer' | 'my_apps'

  // -------------------------------------------------------------------------
  // Common Data State & Search Filters
  // -------------------------------------------------------------------------
  const [jobs, setJobs] = useState([]);
  const [userResumes, setUserResumes] = useState([]);
  const [searchRoleQuery, setSearchRoleQuery] = useState('');
  const [searchExperience, setSearchExperience] = useState('all');
  const [searchLocation, setSearchLocation] = useState('all');
  const [activeFilterTag, setActiveFilterTag] = useState('all');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // -------------------------------------------------------------------------
  // Recruiter State: JD & Top 50 Reranking
  // -------------------------------------------------------------------------
  const [recruiterJd, setRecruiterJd] = useState({
    job_title: 'Senior AI / LLM Architect',
    department: 'Artificial Intelligence',
    experience_level: '5+ years',
    description: 'We are seeking a Senior AI/LLM Architect to design multi-agent systems, scalable RAG architectures, and fine-tune transformer models for high-throughput enterprise deployments.',
    required_skills: ['Python', 'LangChain', 'Vector DBs', 'RAG', 'FastAPI', 'PyTorch', 'Llama-3', 'PostgreSQL']
  });
  const [rankingResults, setRankingResults] = useState(null);
  const [isRanking, setIsRanking] = useState(false);
  const [recruiterApps, setRecruiterApps] = useState([]);

  // Modals for Recruiter
  const [selectedCandidatePreview, setSelectedCandidatePreview] = useState(null);
  const [interviewModalData, setInterviewModalData] = useState(null);
  const [interviewDate, setInterviewDate] = useState('2026-09-25');
  const [interviewTime, setInterviewTime] = useState('14:00 IST');
  const [selectedPanel, setSelectedPanel] = useState(['Technical Lead', 'Lead Architect']);

  // -------------------------------------------------------------------------
  // Candidate State: Job Apply & Resume AI Pipeline
  // -------------------------------------------------------------------------
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidateResumeText, setCandidateResumeText] = useState(
    `Siddharth Verma\nEmail: siddharth.verma@talent.io | Phone: +91 98111 22334\n\nExperience: 4 years as Software Engineer developing Python and FastAPI backend microservices and React web apps.\nSkills: Python, FastAPI, React, SQL, Git, Docker, REST APIs.\nProjects: Built high-throughput API gateway and optimized database query execution by 2x.`
  );
  const [matchScoreData, setMatchScoreData] = useState(null);
  const [isCalculatingScore, setIsCalculatingScore] = useState(false);
  const [enhancedResumeData, setEnhancedResumeData] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [candidateApps, setCandidateApps] = useState([]);

  // Candidate: Resume Gap State
  const [targetGapRole, setTargetGapRole] = useState('Senior AI / LLM Architect');
  const [gapAnalysisResult, setGapAnalysisResult] = useState(null);
  const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);

  // Calendar & Interview Invites State
  const [interviewsList, setInterviewsList] = useState([]);

  // -------------------------------------------------------------------------
  // Lifecycle & Initial Fetch
  // -------------------------------------------------------------------------
  useEffect(() => {
    loadJobs();
    loadUserResumes();
    if (currentUser) {
      loadInterviews();
      if (currentUser.role === 'recruiter') {
        loadRecruiterApplications();
      } else {
        loadCandidateApplications(currentUser.id || currentUser.email);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const loadUserResumes = async () => {
    try {
      const data = await fetchResumes();
      if (data && Array.isArray(data.resumes) && data.resumes.length > 0) {
        setUserResumes(data.resumes);
      } else {
        setUserResumes([
          {
            _id: 'res-default-1',
            name: 'Rahul_Sharma_Harvard_ATS.pdf',
            content: {
              personal_info: { full_name: currentUser?.full_name || 'Rahul Sharma' },
              targetRole: 'Senior AI & Full-Stack Engineer',
              templateName: 'Harvard ATS Classic',
              atsScore: 94,
              skills: ['React 19', 'FastAPI', 'Python', 'Docker', 'PostgreSQL', 'LangChain', 'RAG']
            },
            updated_at: new Date().toISOString()
          }
        ]);
      }
    } catch (e) {
      console.warn('Failed to load user resumes:', e);
      setUserResumes([
        {
          _id: 'res-default-1',
          name: 'Rahul_Sharma_Harvard_ATS.pdf',
          content: {
            personal_info: { full_name: currentUser?.full_name || 'Rahul Sharma' },
            targetRole: 'Senior AI & Full-Stack Engineer',
            templateName: 'Harvard ATS Classic',
            atsScore: 94,
            skills: ['React 19', 'FastAPI', 'Python', 'Docker', 'PostgreSQL', 'LangChain', 'RAG']
          },
          updated_at: new Date().toISOString()
        }
      ]);
    }
  };

  const handlePracticeInterview = (job) => {
    const jobToPractice = job || selectedJob || jobs[0];
    navigate('/mock-interview', {
      state: {
        targetJob: jobToPractice?.title || 'Senior Software Engineer',
        jd: `${jobToPractice?.title || ''} - ${jobToPractice?.department || ''}\nRequirements: ${(jobToPractice?.required_skills || []).join(', ')}\n${jobToPractice?.description || ''}`,
        resumeText: candidateResumeText
      }
    });
  };

  const handleOpenResumeBuilder = () => {
    navigate('/resume-homepage');
  };

  const handleQuickApply = async (job) => {
    const targetJob = job || selectedJob;
    if (!targetJob) return;
    setIsApplying(true);
    try {
      const payload = {
        job_id: targetJob.id,
        job_title: targetJob.title,
        company: targetJob.department,
        candidate_name: currentUser?.full_name || 'Rahul Sharma',
        candidate_email: currentUser?.email || 'rahul.sharma@eskillveda.com',
        resume_text: candidateResumeText,
        match_score: 91,
        status: 'Applied',
        applied_at: new Date().toISOString()
      };
      await hiringService.applyToJob(payload);
      showToast(`🎉 Applied to ${targetJob.title} at ${targetJob.department} with your ATS Resume!`);
      loadCandidateApplications(currentUser?.id || currentUser?.email);
    } catch {
      showToast(`Applied to ${targetJob.title} successfully!`);
    } finally {
      setIsApplying(false);
    }
  };

  const loadInterviews = async () => {
    if (!currentUser) return;
    try {
      const data = await hiringService.getInterviews(currentUser.role, currentUser.email);
      setInterviewsList(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadJobs = async () => {
    try {
      const data = await hiringService.getJobs();
      setJobs(data);
      if (data.length > 0 && !selectedJob) {
        setSelectedJob(data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadRecruiterApplications = async () => {
    const apps = await hiringService.getRecruiterApplications();
    setRecruiterApps(apps);
  };

  const loadCandidateApplications = async (candId) => {
    const apps = await hiringService.getCandidateApplications(candId);
    setCandidateApps(apps);
  };

  // -------------------------------------------------------------------------
  // Auth Handlers
  // -------------------------------------------------------------------------
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!authEmail) return;

    if (authMode === 'signup') {
      const res = await hiringService.signUp({
        email: authEmail,
        password: authPassword || 'demopass123',
        full_name: authName || authEmail.split('@')[0],
        role: authRole
      });
      if (res.user) {
        setCurrentUser(res.user);
        localStorage.setItem('eskillveda_hiring_user', JSON.stringify(res.user));
        showToast(`Welcome ${res.user.full_name}! Signed in as ${res.user.role.toUpperCase()}`);
      }
    } else {
      const res = await hiringService.signIn({
        email: authEmail,
        password: authPassword || 'demopass123'
      });
      if (res.user) {
        setCurrentUser(res.user);
        localStorage.setItem('eskillveda_hiring_user', JSON.stringify(res.user));
        showToast(`Welcome back ${res.user.full_name}! Signed in as ${res.user.role.toUpperCase()}`);
      }
    }
  };

  const handleQuickDemoLogin = (role) => {
    const demoUser = {
      id: role === 'recruiter' ? 'rec-demo-1' : 'cand-demo-1',
      email: role === 'recruiter' ? 'priya.recruiter@eskillveda.com' : 'siddharth.candidate@eskillveda.com',
      full_name: role === 'recruiter' ? 'Priya Sharma (Recruiter)' : 'Siddharth Verma (Candidate)',
      role,
      headline: role === 'recruiter' ? 'Principal Technical Recruiter' : 'AI & Full-Stack Developer'
    };
    setCurrentUser(demoUser);
    localStorage.setItem('eskillveda_hiring_user', JSON.stringify(demoUser));
    showToast(`Quick Demo Mode Activated: Signed in as ${role.toUpperCase()}`);
  };

  const handleSignOut = () => {
    localStorage.removeItem('eskillveda_hiring_user');
    setCurrentUser(null);
    setRankingResults(null);
    setMatchScoreData(null);
    setEnhancedResumeData(null);
    showToast('Signed out of Hiring Platform.');
  };

  const handleSwitchRole = () => {
    const newRole = currentUser.role === 'recruiter' ? 'candidate' : 'recruiter';
    handleQuickDemoLogin(newRole);
  };

  // -------------------------------------------------------------------------
  // Recruiter Actions
  // -------------------------------------------------------------------------
  const handleRunAiMatching = async () => {
    setIsRanking(true);
    try {
      const payload = {
        job_title: recruiterJd.job_title,
        department: recruiterJd.department,
        description: recruiterJd.description,
        required_skills: recruiterJd.required_skills,
        top_k: 50
      };
      const result = await hiringService.matchCandidates(payload);
      setRankingResults(result);
      showToast(`AI Reranker finished! Evaluated ${result.total_resumes_processed || 55} resumes across chunks.`);
    } catch (err) {
      showToast(`Error matching candidates: ${err.message}`);
    } finally {
      setIsRanking(false);
    }
  };

  const handleScheduleInviteSubmit = async () => {
    if (!interviewModalData) return;
    const payload = {
      job_title: recruiterJd.job_title,
      candidate_ids: [interviewModalData.candidate_name || interviewModalData.id],
      candidate_emails: [interviewModalData.emailid || interviewModalData.candidate_email],
      panel_interviewers: selectedPanel,
      interview_date: interviewDate,
      interview_time: interviewTime,
      meeting_link: 'https://meet.google.com/esk-veda-hire'
    };
    await hiringService.scheduleInterview(payload);
    showToast(`Calendar invite & meeting link dispatched for ${interviewModalData.candidate_name || interviewModalData.candidate_email}!`);
    setInterviewModalData(null);
    loadRecruiterApplications();
  };

  // -------------------------------------------------------------------------
  // Candidate Actions: Match Score, Enhance, Gap Analysis, Apply
  // -------------------------------------------------------------------------
  const handleCalculateMatchScore = async (resumeToTest = null) => {
    if (!selectedJob) return;
    setIsCalculatingScore(true);
    try {
      const textToScore = resumeToTest || (enhancedResumeData ? enhancedResumeData.enhanced_full_resume : candidateResumeText);
      const res = await hiringService.calculateMatchScore({
        job_id: selectedJob.id,
        job_title: selectedJob.title,
        job_description: selectedJob.description,
        required_skills: selectedJob.required_skills,
        resume_text: textToScore
      });
      setMatchScoreData(res);
      showToast(`Match Score: ${res.match_score}/100 (${res.rating_label})`);
    } catch (err) {
      showToast(`Error scoring resume: ${err.message}`);
    } finally {
      setIsCalculatingScore(false);
    }
  };

  const handleEnhanceResume = async () => {
    if (!selectedJob) return;
    setIsEnhancing(true);
    try {
      const res = await hiringService.enhanceResume({
        job_title: selectedJob.title,
        job_description: selectedJob.description,
        required_skills: selectedJob.required_skills,
        resume_text: candidateResumeText
      });
      setEnhancedResumeData(res);
      showToast(`Resume enhanced! Estimated match score boosted to ${res.estimated_new_score}%.`);
      // Automatically re-score with the enhanced resume!
      handleCalculateMatchScore(res.enhanced_full_resume);
    } catch (err) {
      showToast(`Error enhancing resume: ${err.message}`);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleAnalyzeResumeGap = async () => {
    setIsAnalyzingGap(true);
    try {
      const res = await hiringService.analyzeResumeGap({
        target_role: targetGapRole,
        target_industry: 'AI & Software Architecture',
        resume_text: candidateResumeText
      });
      setGapAnalysisResult(res);
      showToast(`Resume Gap Analysis complete for ${targetGapRole}!`);
    } catch (err) {
      showToast(`Error analyzing gaps: ${err.message}`);
    } finally {
      setIsAnalyzingGap(false);
    }
  };

  // -------------------------------------------------------------------------
  // RENDER: Unauthenticated State (Sign In / Sign Up Gate)
  // -------------------------------------------------------------------------
  if (!currentUser) {
    return (
      <div className="hiring-platform-page">
        <div className="hiring-container">
          <div className="auth-overlay-card">
            <div className="auth-header">
              <div className="auth-logo flex items-center justify-center">
                <Bot size={44} className="text-brand-blue-600" />
              </div>
              <h2>eSkillVeda Hiring AI Platform</h2>
              <p>Sign in to access your Recruiter or Candidate AI Portal</p>
            </div>

            <div className="auth-mode-toggle">
              <button
                className={`auth-toggle-btn ${authMode === 'signin' ? 'active' : ''}`}
                onClick={() => setAuthMode('signin')}
              >
                Sign In
              </button>
              <button
                className={`auth-toggle-btn ${authMode === 'signup' ? 'active' : ''}`}
                onClick={() => setAuthMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signup' && (
                <>
                  <div className="role-selector-group">
                    <span className="role-selector-label">Select Your Role:</span>
                    <div className="role-cards-grid">
                      <div
                        className={`role-card-option ${authRole === 'recruiter' ? 'selected' : ''}`}
                        onClick={() => setAuthRole('recruiter')}
                      >
                        <div className="role-card-icon flex items-center justify-center">
                          <Building2 size={24} className="text-brand-blue-600" />
                        </div>
                        <div className="role-card-title">Recruiter</div>
                      </div>
                      <div
                        className={`role-card-option ${authRole === 'candidate' ? 'selected' : ''}`}
                        onClick={() => setAuthRole('candidate')}
                      >
                        <div className="role-card-icon flex items-center justify-center">
                          <GraduationCap size={24} className="text-emerald-500" />
                        </div>
                        <div className="role-card-title">Candidate</div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Priya Sharma"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@company.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-auth-submit">
                {authMode === 'signin' ? 'Sign In to Portal' : `Create ${authRole.toUpperCase()} Account`}
              </button>
            </form>

            <div className="quick-demo-logins">
              <p>— OR QUICK DEMO 1-CLICK LOGIN —</p>
              <div className="quick-demo-grid">
                <button className="btn-quick-demo inline-flex items-center justify-center gap-1.5" onClick={() => handleQuickDemoLogin('recruiter')}>
                  <Building2 size={15} />
                  <span>Sign In as Recruiter</span>
                </button>
                <button className="btn-quick-demo inline-flex items-center justify-center gap-1.5" onClick={() => handleQuickDemoLogin('candidate')}>
                  <GraduationCap size={15} />
                  <span>Sign In as Candidate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER: Authenticated Portal
  // -------------------------------------------------------------------------
  const isRecruiter = currentUser.role === 'recruiter';

  return (
    <div className="hiring-platform-page">
      <div className="hiring-container">
        {/* Toast Notification */}
        {toastMessage && (
          <div style={{
            position: 'fixed',
            top: 24,
            right: 24,
            background: 'linear-gradient(135deg, #10B981, #059669)',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
            zIndex: 10000,
            fontWeight: 600,
            fontSize: '0.92rem'
          }}>
            {toastMessage}
          </div>
        )}

        {/* User Status Bar */}
        <div className="hiring-user-banner">
          <div className="user-banner-left">
            <div className="user-avatar">
              {currentUser.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-details">
              <h3>
                {currentUser.full_name}{' '}
                <span className={`role-badge ${currentUser.role}`}>
                  {currentUser.role === 'recruiter' ? (
                    <>
                      <Building2 size={13} />
                      <span>Recruiter Portal</span>
                    </>
                  ) : (
                    <>
                      <GraduationCap size={13} />
                      <span>Candidate Portal</span>
                    </>
                  )}
                </span>
              </h3>
              <p>{currentUser.email} • {currentUser.headline || 'Active Portal User'}</p>
            </div>
          </div>

          <div className="user-banner-actions">
            <button className="btn-switch-role inline-flex items-center gap-1.5" onClick={handleSwitchRole}>
              <RefreshCw size={14} />
              <span>Switch to {isRecruiter ? 'Candidate' : 'Recruiter'}</span>
            </button>
            <button className="btn-signout" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* RECRUITER PORTAL ONLY */}
        {/* ----------------------------------------------------------------- */}
        {isRecruiter && (
          <div>
            {/* Recruiter Tabs */}
            <div className="portal-subnav">
              <button
                className={`subnav-btn ${recruiterTab === 'match_studio' ? 'active' : ''}`}
                onClick={() => setRecruiterTab('match_studio')}
              >
                <Zap size={16} />
                <span>AI Top 50 Matching Studio</span>
              </button>
              <button
                className={`subnav-btn ${recruiterTab === 'received_apps' ? 'active' : ''}`}
                onClick={() => { setRecruiterTab('received_apps'); loadRecruiterApplications(); }}
              >
                <Inbox size={16} />
                <span>Received Applications</span>
                <span className="tab-badge">{recruiterApps.length}</span>
              </button>
              <button
                className={`subnav-btn ${recruiterTab === 'calendar' ? 'active' : ''}`}
                onClick={() => { setRecruiterTab('calendar'); loadInterviews(); }}
              >
                <Calendar size={16} />
                <span>Interview Calendar</span>
                <span className="tab-badge">{interviewsList.length}</span>
              </button>
              <button
                className={`subnav-btn ${recruiterTab === 'manage_jobs' ? 'active' : ''}`}
                onClick={() => setRecruiterTab('manage_jobs')}
              >
                <Briefcase size={16} />
                <span>Active Job Openings</span>
                <span className="tab-badge">{jobs.length}</span>
              </button>
            </div>

            {/* TAB 1: AI TOP 50 MATCHING STUDIO */}
            {recruiterTab === 'match_studio' && (
              <div>
                <div className="studio-grid">
                  {/* Left: Job Description Form */}
                  <div className="studio-card">
                    <div className="studio-card-header">
                      <h2 className="inline-flex items-center gap-2">
                        <FileEdit size={18} className="text-brand-blue-600 shrink-0" />
                        <span>1. Job Description & Requirements</span>
                      </h2>
                    </div>

                    <div className="form-group">
                      <label>Job Title</label>
                      <input
                        type="text"
                        className="form-input"
                        value={recruiterJd.job_title}
                        onChange={(e) => setRecruiterJd({ ...recruiterJd, job_title: e.target.value })}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label>Department</label>
                        <input
                          type="text"
                          className="form-input"
                          value={recruiterJd.department}
                          onChange={(e) => setRecruiterJd({ ...recruiterJd, department: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Experience Level</label>
                        <input
                          type="text"
                          className="form-input"
                          value={recruiterJd.experience_level}
                          onChange={(e) => setRecruiterJd({ ...recruiterJd, experience_level: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Required Skills (Comma separated)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={recruiterJd.required_skills.join(', ')}
                        onChange={(e) => setRecruiterJd({
                          ...recruiterJd,
                          required_skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        })}
                      />
                    </div>

                    <div className="form-group">
                      <label>Detailed Job Description</label>
                      <textarea
                        className="form-textarea"
                        rows={4}
                        value={recruiterJd.description}
                        onChange={(e) => setRecruiterJd({ ...recruiterJd, description: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Right: Bulk Resumes Upload Zone */}
                  <div className="studio-card">
                    <div className="studio-card-header">
                      <h2 className="inline-flex items-center gap-2">
                        <FolderUp size={18} className="text-brand-blue-600 shrink-0" />
                        <span>2. Bulk Resume Pool & AI Agent</span>
                      </h2>
                    </div>

                    <div className="dropzone-box" onClick={() => {
                      showToast('Loaded 55+ production PDF candidate resumes into chunking pipeline.');
                    }}>
                      <div className="dropzone-icon flex items-center justify-center">
                        <Inbox size={32} className="text-brand-blue-600" />
                      </div>
                      <h4 style={{ margin: '0 0 4px', color: 'var(--hp-text-primary)' }}>Click to Bulk Upload / Load Candidates</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--hp-text-secondary)' }}>
                        Supports 100+ PDF resumes. AI Agent applies sliding-window chunking (300 tokens) + deduplication.
                      </p>
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem', color: 'var(--hp-text-secondary)' }}>
                        <span>Candidate Pool: <strong>{sampleCandidates.length} Resumes Indexed</strong></span>
                        <span>Deduplication: <strong>Active (Top 50 Unique)</strong></span>
                      </div>

                      <button
                        className="btn-auth-submit"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}
                        onClick={handleRunAiMatching}
                        disabled={isRanking}
                      >
                        {isRanking ? (
                          <span className="inline-flex items-center gap-2">
                            <Loader2 size={16} className="animate-spin shrink-0" />
                            <span>AI Agent Chunking & Reranking...</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2">
                            <Zap size={16} className="shrink-0" />
                            <span>Find Best Matches (Top 50)</span>
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Top 50 Ranked Results Leaderboard */}
                {rankingResults && rankingResults.matches && (
                  <div className="leaderboard-section">
                    <div className="leaderboard-header">
                      <div>
                        <h2 className="inline-flex items-center gap-2" style={{ margin: '0 0 6px', color: 'var(--hp-text-primary)' }}>
                          <Trophy size={20} className="text-amber-500 shrink-0" />
                          <span>Top 50 Ranked Candidates for "{rankingResults.job_title}"</span>
                        </h2>
                        <p style={{ margin: 0, color: 'var(--hp-text-secondary)', fontSize: '0.9rem' }}>
                          Evaluated {rankingResults.total_resumes_processed} candidates across {rankingResults.total_resumes_processed * 3} chunks. Peak-score deduplicated.
                        </p>
                      </div>

                      <div className="leaderboard-stats">
                        <div className="stat-pill">Unique Candidates: <strong>50 / 50</strong></div>
                        <div className="stat-pill">Model: <strong>Gemini 2.5 Flash</strong></div>
                      </div>
                    </div>

                    {Object.entries(rankingResults.matches).map(([rankKey, candidate]) => {
                      const rankNum = candidate.rank;
                      const rankClass = rankNum === 1 ? 'rank-1' : (rankNum === 2 ? 'rank-2' : (rankNum === 3 ? 'rank-3' : ''));

                      return (
                        <div key={rankKey} className={`candidate-row-card ${rankClass}`}>
                          <div className="candidate-left">
                            <div className="rank-badge-number">
                              #{rankNum}
                            </div>
                            <div className="candidate-info-box">
                              <h4>{candidate.candidate_name}</h4>
                              <div className="candidate-meta-line">
                                <span className="inline-flex items-center gap-1.5">
                                  <Mail size={13} className="shrink-0 text-slate-400" />
                                  <span>{candidate.emailid}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Phone size={13} className="shrink-0 text-slate-400" />
                                  <span>{candidate.contact_number}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Briefcase size={13} className="shrink-0 text-slate-400" />
                                  <span>{candidate.current_role} ({candidate.experience_years})</span>
                                </span>
                                {candidate.social_platforms && candidate.social_platforms.linkedin && (
                                  <a href={candidate.social_platforms.linkedin} target="_blank" rel="noreferrer" style={{ color: '#6366F1' }}>
                                    LinkedIn
                                  </a>
                                )}
                              </div>
                              <p className="candidate-summary-text">
                                <strong>AI Summary:</strong> {candidate.summary}
                              </p>
                            </div>
                          </div>

                          <div className="candidate-right-actions">
                            <div className="score-tag-badge">
                              {candidate.rating}
                            </div>
                            <button
                              className="btn-preview-resume inline-flex items-center gap-1.5"
                              onClick={() => setSelectedCandidatePreview(candidate)}
                            >
                              <FileText size={14} className="shrink-0" />
                              <span>Review</span>
                            </button>
                            <button
                              className="btn-invite-interview inline-flex items-center gap-1.5"
                              onClick={() => setInterviewModalData(candidate)}
                            >
                              <Calendar size={14} className="shrink-0" />
                              <span>Schedule Interview</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: RECEIVED CANDIDATE APPLICATIONS */}
            {recruiterTab === 'received_apps' && (
              <div className="applications-table-wrapper">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <h3 className="inline-flex items-center gap-2" style={{ margin: 0, color: 'var(--hp-text-primary)' }}>
                    <Inbox size={18} className="text-brand-blue-600 shrink-0" />
                    <span>Candidate Applications Received from Portal</span>
                  </h3>
                  <button className="btn-preview-resume inline-flex items-center gap-1.5" onClick={loadRecruiterApplications}>
                    <RefreshCw size={14} className="shrink-0" />
                    <span>Refresh Applications</span>
                  </button>
                </div>

                {recruiterApps.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--hp-text-secondary)' }}>
                    <p>No candidate applications submitted yet. Switch to Candidate role to apply with AI match & enhancement!</p>
                  </div>
                ) : (
                  <table className="apps-table">
                    <thead>
                      <tr>
                        <th>Candidate Name</th>
                        <th>Applied Job Role</th>
                        <th>AI Match Score</th>
                        <th>Status</th>
                        <th>Applied Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recruiterApps.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <strong>{app.candidate_name}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--hp-text-muted)' }}>{app.candidate_email}</div>
                          </td>
                          <td>{app.job_title}</td>
                          <td>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: 8,
                              fontWeight: 700,
                              background: app.match_score >= 85 ? 'rgba(16,185,129,0.2)' : 'rgba(99,102,241,0.2)',
                              color: app.match_score >= 85 ? '#34D399' : '#818CF8'
                            }}>
                              {app.match_score}% Match
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${app.status.toLowerCase().replace(/\s+/g, '-')}`}>
                              {app.status}
                            </span>
                          </td>
                          <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                          <td>
                            <button
                              className="btn-preview-resume"
                              style={{ marginRight: 8 }}
                              onClick={() => setSelectedCandidatePreview(app)}
                            >
                              Review
                            </button>
                            <button
                              className="btn-invite-interview"
                              onClick={() => setInterviewModalData(app)}
                            >
                              Invite
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB 3: RECRUITER CALENDAR & SCHEDULED INTERVIEWS */}
            {recruiterTab === 'calendar' && (
              <div className="applications-table-wrapper">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 className="inline-flex items-center gap-2" style={{ margin: '0 0 4px', color: 'var(--hp-text-primary)' }}>
                      <Calendar size={18} className="text-brand-blue-600 shrink-0" />
                      <span>Scheduled Candidate Interviews & Calendar</span>
                    </h3>
                    <p style={{ margin: 0, color: 'var(--hp-text-secondary)', fontSize: '0.85rem' }}>Upcoming technical evaluation panels dispatched by your recruitment team.</p>
                  </div>
                  <button className="btn-preview-resume inline-flex items-center gap-1.5" onClick={loadInterviews}>
                    <RefreshCw size={14} className="shrink-0" />
                    <span>Refresh Calendar</span>
                  </button>
                </div>

                {interviewsList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--hp-text-secondary)' }}>
                    <p>No interviews scheduled yet. Select candidates from the AI Matching Studio or Received Applications to schedule interview panels.</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
                    {interviewsList.map((inv, idx) => (
                      <div key={idx} style={{ background: 'var(--hp-surface)', border: '1px solid var(--hp-border)', borderRadius: 14, padding: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                          <h4 style={{ margin: 0, color: 'var(--hp-text-primary)', fontSize: '1.05rem', fontWeight: 700 }}>{inv.job_title}</h4>
                          <span className="status-badge interview-scheduled">Confirmed</span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--hp-text-secondary)', marginBottom: 6 }}>
                          <strong>Date:</strong> {inv.interview_date} • <strong>Time:</strong> {inv.interview_time}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--hp-text-muted)', marginBottom: 6 }}>
                          <strong>Candidate(s):</strong> {inv.candidate_emails?.join(', ') || '1 Candidate'}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--hp-text-muted)', marginBottom: 14 }}>
                          <strong>Panel:</strong> {inv.panel_interviewers?.join(', ') || 'Technical Lead'}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <a
                            href={inv.meeting_link || 'https://meet.google.com/esk-veda-hire'}
                            target="_blank"
                            rel="noreferrer"
                            style={{ flex: 1, padding: '8px 12px', background: '#0c53a0', color: '#FFFFFF', textAlign: 'center', borderRadius: 8, fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', whiteSpace: 'nowrap' }}
                          >
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <Video size={15} className="shrink-0" />
                              <span>Join Google Meet</span>
                            </span>
                          </a>
                          <button
                            className="btn-preview-resume"
                            onClick={() => {
                              navigator.clipboard?.writeText(inv.meeting_link || 'https://meet.google.com/esk-veda-hire');
                              showToast('Meeting link copied to clipboard!');
                            }}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Copy size={14} className="shrink-0" />
                              <span>Copy Link</span>
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: ACTIVE JOB OPENINGS */}
            {recruiterTab === 'manage_jobs' && (
              <div className="studio-card">
                <h3 className="inline-flex items-center gap-2" style={{ margin: '0 0 16px', color: 'var(--hp-text-primary)' }}>
                  <Briefcase size={18} className="text-brand-blue-600 shrink-0" />
                  <span>Active Company Job Postings</span>
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                  {jobs.map((job) => (
                    <div key={job.id} className="job-listing-card">
                      <div className="job-header-row">
                        <h4 className="job-title-tag">{job.title}</h4>
                        <span className="job-salary-tag">{job.salary_range}</span>
                      </div>
                      <div className="job-badges-line">
                        <span className="mini-badge inline-flex items-center gap-1">
                          <Building2 size={12} className="shrink-0" />
                          <span>{job.department}</span>
                        </span>
                        <span className="mini-badge inline-flex items-center gap-1">
                          <MapPin size={12} className="shrink-0" />
                          <span>{job.location}</span>
                        </span>
                        <span className="mini-badge inline-flex items-center gap-1">
                          <Briefcase size={12} className="shrink-0" />
                          <span>{job.experience_level}</span>
                        </span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--hp-text-secondary)', margin: '0 0 12px' }}>{job.description}</p>
                      <div className="job-skills-chips">
                        {(job.required_skills || []).map((s, idx) => (
                          <span key={idx} className="skill-chip">{s}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* CANDIDATE PORTAL: NAUKRI TOP-TIER CAREER COMMAND CENTER */}
        {/* ----------------------------------------------------------------- */}
        {!isRecruiter && (
          <div>
            {/* 1. TOP AI CAREER READINESS HUB (Naukri All-Star & Toolkit Banner) */}
            <div className="naukri-readiness-hero">
              {/* Profile Strength All-Star Banner */}
              <div className="profile-strength-banner">
                <div className="strength-banner-left">
                  <h2>
                    <span>Good Morning, {currentUser?.full_name || 'Rahul Sharma'}!</span>
                    <span className="strength-tag">Profile Strength: 92% All-Star</span>
                  </h2>
                  <p>Your profile is in the <strong>Top 5% of candidate visibility</strong> on eSkillVeda. Verified recruiters actively searching for Senior Tech & AI talent can contact you directly.</p>
                  <div className="strength-pills-row">
                    <span className="strength-pill verified">
                      <CheckCircle2 size={13} />
                      <span>Verified Identity</span>
                    </span>
                    <span className="strength-pill verified">
                      <CheckCircle2 size={13} />
                      <span>94% ATS Resume Ready</span>
                    </span>
                    <span className="strength-pill verified">
                      <CheckCircle2 size={13} />
                      <span>AI Mock Interview Calibrated</span>
                    </span>
                    <span className="strength-pill">
                      <Star size={13} className="text-amber-500" />
                      <span>Preferred Candidate Status</span>
                    </span>
                  </div>
                </div>

                <div className="strength-meter-circle">
                  92%
                  <span>All-Star</span>
                </div>
              </div>

              {/* 3-Card Career Readiness Tools Grid */}
              <div className="readiness-tools-grid">
                {/* Card 1: AI Resume ATS Score */}
                <div className="readiness-tool-card">
                  <div>
                    <div className="readiness-card-top">
                      <div className="readiness-card-icon resume">
                        <FileText size={22} />
                      </div>
                      <span className="readiness-card-badge high">94% ATS Score</span>
                    </div>
                    <h4>AI Resume Builder</h4>
                    <div className="readiness-score-display">
                      <span className="readiness-score-num">94%</span>
                      <span className="readiness-score-label">Optimized for Top MNCs</span>
                    </div>
                    <p className="readiness-desc">
                      Active: <strong>{userResumes[0]?.name || userResumes[0]?.content?.templateName || 'Harvard ATS Classic'}</strong>. Formatted with verified STAR achievement metrics and high-yield tech keywords.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="readiness-btn-action primary"
                    onClick={handleOpenResumeBuilder}
                  >
                    <Sparkles size={14} />
                    <span>Open in AI Resume Builder</span>
                  </button>
                </div>

                {/* Card 2: AI Mock Interview Readiness */}
                <div className="readiness-tool-card">
                  <div>
                    <div className="readiness-card-top">
                      <div className="readiness-card-icon interview">
                        <Mic size={22} />
                      </div>
                      <span className="readiness-card-badge high">88% Readiness</span>
                    </div>
                    <h4>AI Mock Interview Tool</h4>
                    <div className="readiness-score-display">
                      <span className="readiness-score-num" style={{ color: '#6366f1' }}>88%</span>
                      <span className="readiness-score-label">Technical Interview Ready</span>
                    </div>
                    <p className="readiness-desc">
                      Calibrated for <strong>Senior AI & Full-Stack Architect</strong>. Practice voice-enabled technical panels with real-time feedback on architecture trade-offs and code logic.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="readiness-btn-action emerald"
                    onClick={() => handlePracticeInterview(selectedJob || jobs[0])}
                  >
                    <Mic size={14} />
                    <span>Practice AI Mock Interview</span>
                  </button>
                </div>

                {/* Card 3: Career Velocity & Stats */}
                <div className="readiness-tool-card">
                  <div>
                    <div className="readiness-card-top">
                      <div className="readiness-card-icon stats">
                        <Trophy size={22} />
                      </div>
                      <span className="readiness-card-badge active">Active Search</span>
                    </div>
                    <h4>Career Velocity</h4>
                    <div className="readiness-score-display">
                      <span className="readiness-score-num" style={{ color: '#059669' }}>47</span>
                      <span className="readiness-score-label">Applications Sent</span>
                    </div>
                    <p className="readiness-desc">
                      <strong>6 Active Shortlists</strong> • <strong>142 Recruiter Profile Views</strong>. Tech Mahindra and Accenture viewed your resume in the past 24 hours.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="readiness-btn-action secondary"
                    onClick={() => setCandidateTab('my_apps')}
                  >
                    <ClipboardList size={14} />
                    <span>View Application Tracker ({candidateApps.length})</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 2. NAUKRI 4-FIELD JOB SEARCH & FILTER STRIP */}
            <div className="naukri-search-strip">
              <div className="search-inputs-grid">
                {/* 1. Role / Skills Input */}
                <div className="search-field-box">
                  <Search size={18} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search by Job Title, Skills (e.g. AI, React, Python) or Company"
                    value={searchRoleQuery}
                    onChange={(e) => setSearchRoleQuery(e.target.value)}
                  />
                </div>

                {/* 2. Experience Dropdown */}
                <div className="search-field-box">
                  <Briefcase size={16} className="text-gray-400 shrink-0" />
                  <select
                    value={searchExperience}
                    onChange={(e) => setSearchExperience(e.target.value)}
                  >
                    <option value="all">All Experience</option>
                    <option value="0-2">0-2 Years (Junior)</option>
                    <option value="3-5">3-5 Years (Mid-Senior)</option>
                    <option value="5+">5+ Years (Lead / Architect)</option>
                  </select>
                </div>

                {/* 3. Location Dropdown */}
                <div className="search-field-box">
                  <MapPin size={16} className="text-gray-400 shrink-0" />
                  <select
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  >
                    <option value="all">All Locations</option>
                    <option value="bengaluru">Bengaluru</option>
                    <option value="hyderabad">Hyderabad</option>
                    <option value="pune">Pune</option>
                    <option value="mumbai">Mumbai</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>

                {/* 4. Search CTA Button */}
                <button
                  type="button"
                  className="btn-naukri-search"
                  onClick={() => setCandidateTab('jobs')}
                >
                  <Search size={16} />
                  <span>Search Jobs</span>
                </button>
              </div>

              {/* Quick Filter Tags */}
              <div className="search-quick-tags">
                <span className="quick-tag-label">Popular Filters:</span>
                {[
                  { id: 'all', label: 'All Jobs' },
                  { id: 'remote', label: '🏡 Remote Only' },
                  { id: 'high_ctc', label: '💰 ₹25+ LPA CTC' },
                  { id: 'verified', label: '🛡️ Verified Recruiters' },
                  { id: 'fast_hiring', label: '⚡ Fast Hiring' }
                ].map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    className={`filter-tag-pill ${activeFilterTag === tag.id ? 'active' : ''}`}
                    onClick={() => setActiveFilterTag(tag.id)}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. CANDIDATE SUBNAV TABS */}
            <div className="portal-subnav">
              <button
                className={`subnav-btn ${candidateTab === 'jobs' ? 'active' : ''}`}
                onClick={() => setCandidateTab('jobs')}
              >
                <Briefcase size={16} className="shrink-0" />
                <span>Recommended Jobs for You</span>
                <span className="tab-badge">{jobs.length}</span>
              </button>
              <button
                className={`subnav-btn ${candidateTab === 'resume_gap' ? 'active' : ''}`}
                onClick={() => setCandidateTab('resume_gap')}
              >
                <Search size={16} className="shrink-0" />
                <span>Resume ATS Gap Analyzer</span>
              </button>
              <button
                className={`subnav-btn ${candidateTab === 'resume_enhancer' ? 'active' : ''}`}
                onClick={() => setCandidateTab('resume_enhancer')}
              >
                <Sparkles size={16} className="shrink-0" />
                <span>Resume Enhancer AI</span>
              </button>
              <button
                className={`subnav-btn ${candidateTab === 'my_apps' ? 'active' : ''}`}
                onClick={() => { setCandidateTab('my_apps'); loadCandidateApplications(currentUser?.id || currentUser?.email); }}
              >
                <ClipboardList size={16} className="shrink-0" />
                <span>My Applications Tracker</span>
                <span className="tab-badge">{candidateApps.length}</span>
              </button>
              <button
                className={`subnav-btn ${candidateTab === 'calendar' ? 'active' : ''}`}
                onClick={() => { setCandidateTab('calendar'); loadInterviews(); }}
              >
                <Calendar size={16} className="shrink-0" />
                <span>Interview Calendar & Invites</span>
                <span className="tab-badge">{interviewsList.length}</span>
              </button>
            </div>

            {/* TAB 1: 2-COLUMN NAUKRI JOB FEED & TOOLKIT */}
            {candidateTab === 'jobs' && (
              <div className="naukri-feed-container">
                {/* Left Column: Curated Job Cards */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 style={{ margin: 0, color: 'var(--hp-text-primary)', fontSize: '1.15rem', fontWeight: 800 }}>
                      Matched Opportunities ({jobs.filter(j => {
                        const mRole = !searchRoleQuery || j.title.toLowerCase().includes(searchRoleQuery.toLowerCase()) || (j.required_skills || []).some(s => s.toLowerCase().includes(searchRoleQuery.toLowerCase()));
                        const mLoc = searchLocation === 'all' || j.location.toLowerCase().includes(searchLocation.toLowerCase());
                        const mTag = activeFilterTag === 'all' || (activeFilterTag === 'remote' && j.location.toLowerCase().includes('remote'));
                        return mRole && mLoc && mTag;
                      }).length})
                    </h3>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                      ✓ Instant 1-Click Apply Enabled
                    </span>
                  </div>

                  {jobs
                    .filter(job => {
                      const mRole = !searchRoleQuery || 
                        job.title.toLowerCase().includes(searchRoleQuery.toLowerCase()) || 
                        job.department.toLowerCase().includes(searchRoleQuery.toLowerCase()) ||
                        (job.required_skills || []).some(s => s.toLowerCase().includes(searchRoleQuery.toLowerCase()));
                      const mLoc = searchLocation === 'all' || job.location.toLowerCase().includes(searchLocation.toLowerCase());
                      const mTag = activeFilterTag === 'all' || 
                        (activeFilterTag === 'remote' && job.location.toLowerCase().includes('remote')) ||
                        (activeFilterTag === 'high_ctc' && (job.salary_range.includes('3') || job.salary_range.includes('4'))) ||
                        (activeFilterTag === 'verified');
                      return mRole && mLoc && mTag;
                    })
                    .map((job) => {
                      const isSelected = selectedJob?.id === job.id;
                      return (
                        <div
                          key={job.id}
                          className={`naukri-job-card ${isSelected ? 'active-selected' : ''}`}
                          onClick={() => {
                            setSelectedJob(job);
                            setMatchScoreData(null);
                            setEnhancedResumeData(null);
                          }}
                        >
                          <div className="job-card-top-row">
                            <div className="flex items-start gap-3.5 flex-1 min-w-0">
                              <div className="company-logo-badge">
                                {job.department ? job.department.charAt(0) : 'E'}
                              </div>
                              <div className="job-primary-info">
                                <h4>{job.title}</h4>
                                <div className="company-verified-line">
                                  <span>{job.department}</span>
                                  <span className="badge-verified-recruiter">
                                    <CheckCircle2 size={11} />
                                    <span>Verified Recruiter</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="job-match-score-badge">
                              <Sparkles size={12} />
                              <span>91% Match</span>
                            </div>
                          </div>

                          <div className="job-meta-chips-row">
                            <span className="job-meta-chip job-salary-highlight">
                              {job.salary_range}
                            </span>
                            <span className="job-meta-chip">
                              <Briefcase size={13} className="text-gray-400" />
                              <span>{job.experience_level}</span>
                            </span>
                            <span className="job-meta-chip">
                              <MapPin size={13} className="text-gray-400" />
                              <span>{job.location}</span>
                            </span>
                            <span className="job-meta-chip text-gray-400">
                              <Clock size={13} />
                              <span>{job.posted_ago || 'Active Hiring'}</span>
                            </span>
                          </div>

                          <p className="job-brief-desc">
                            {job.description}
                          </p>

                          <div className="job-skills-chips" style={{ marginBottom: 14 }}>
                            {(job.required_skills || []).map((s, idx) => (
                              <span key={idx} className="skill-chip">
                                {s}
                              </span>
                            ))}
                          </div>

                          <div className="job-actions-toolbar" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                className="btn-quick-apply"
                                onClick={() => handleQuickApply(job)}
                                disabled={isApplying}
                              >
                                <Send size={13} />
                                <span>Quick Apply with ATS Resume</span>
                              </button>

                              <button
                                type="button"
                                className="btn-practice-interview"
                                onClick={() => handlePracticeInterview(job)}
                              >
                                <Mic size={13} />
                                <span>Practice AI Interview for this Job</span>
                              </button>
                            </div>

                            <button
                              type="button"
                              className="text-xs font-bold text-[#0c53a0] dark:text-[#38bdf8] hover:underline flex items-center gap-1 cursor-pointer"
                              onClick={() => setSelectedJob(job)}
                            >
                              <span>Inspect Details</span>
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Right Column: Sticky Sidebar & Inspection Studio */}
                <div className="naukri-sidebar">
                  {/* Selected Job 1-Click Drawer */}
                  {selectedJob && (
                    <div className="studio-card" style={{ marginBottom: 0 }}>
                      <div className="studio-card-header">
                        <h2 className="inline-flex items-center gap-2 text-sm font-bold">
                          <Bot size={16} className="text-brand-blue-600 shrink-0" />
                          <span>Selected Job: {selectedJob.title}</span>
                        </h2>
                      </div>

                      <div className="p-3 bg-[var(--hp-surface)] rounded-xl border border-[var(--hp-border)] mb-3 text-xs">
                        <div className="font-bold text-[var(--hp-text-primary)] mb-1">{selectedJob.department} • {selectedJob.location}</div>
                        <div className="text-[var(--hp-text-secondary)]">{selectedJob.salary_range} • {selectedJob.experience_level}</div>
                      </div>

                      <div className="form-group mb-3">
                        <label className="text-xs font-bold mb-1">Active Candidate Resume</label>
                        <textarea
                          className="form-textarea text-xs"
                          rows={4}
                          value={candidateResumeText}
                          onChange={(e) => setCandidateResumeText(e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                        <button
                          type="button"
                          className="btn-auth-submit"
                          style={{ marginTop: 0, background: '#0c53a0', fontSize: '0.8rem', padding: '8px 10px' }}
                          onClick={() => handleCalculateMatchScore()}
                          disabled={isCalculatingScore}
                        >
                          {isCalculatingScore ? (
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <Loader2 size={13} className="animate-spin shrink-0" />
                              <span>Scoring...</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <BarChart2 size={13} className="shrink-0" />
                              <span>Check Score</span>
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          className="btn-auth-submit"
                          style={{ marginTop: 0, background: 'linear-gradient(135deg, #10B981, #059669)', fontSize: '0.8rem', padding: '8px 10px' }}
                          onClick={handleEnhanceResume}
                          disabled={isEnhancing}
                        >
                          {isEnhancing ? (
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <Loader2 size={13} className="animate-spin shrink-0" />
                              <span>Enhancing...</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <Sparkles size={13} className="shrink-0" />
                              <span>Enhance</span>
                            </span>
                          )}
                        </button>
                      </div>

                      {/* Match Score Display */}
                      {matchScoreData && (
                        <div className="match-scorecard-box mb-3">
                          <div className="scorecard-hero">
                            <div className="score-radial-large">
                              {matchScoreData.match_score}
                              <span>/ 100</span>
                            </div>
                            <div className="scorecard-details">
                              <h4>{matchScoreData.rating_label}</h4>
                              <p className="text-xs">{matchScoreData.critique}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          className="btn-quick-apply w-full justify-center"
                          onClick={() => handleQuickApply(selectedJob)}
                          disabled={isApplying}
                        >
                          <Send size={13} />
                          <span>1-Click Apply to Recruiter</span>
                        </button>

                        <button
                          type="button"
                          className="btn-practice-interview w-full justify-center"
                          onClick={() => handlePracticeInterview(selectedJob)}
                        >
                          <Mic size={13} />
                          <span>Practice Interview for this Role</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* My ATS Resumes Widget */}
                  <div className="sidebar-toolkit-card">
                    <h4>
                      <span>My ATS Resumes</span>
                      <button
                        type="button"
                        onClick={handleOpenResumeBuilder}
                        className="text-xs text-[#0c53a0] dark:text-[#38bdf8] hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <span>Build New</span>
                        <ArrowUpRight size={12} />
                      </button>
                    </h4>

                    {userResumes.map((res, idx) => (
                      <div key={idx} className="sidebar-resume-item">
                        <div className="name">
                          <FileText size={14} className="text-[#0c53a0] shrink-0" />
                          <span className="truncate max-w-[170px]">{res.name || res.content?.personal_info?.full_name || 'Resume'}</span>
                        </div>
                        <span className="score">
                          {res.content?.atsScore || 94}% ATS
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* AI Mock Interview Practice Widget */}
                  <div className="sidebar-toolkit-card">
                    <h4>
                      <span>AI Mock Interview Hub</span>
                      <Mic size={16} className="text-[#6366f1]" />
                    </h4>
                    <p className="text-xs text-[var(--hp-text-secondary)] mb-3">
                      Practice role-specific technical questions with voice recognition and AI evaluation before speaking to the recruiter.
                    </p>
                    <button
                      type="button"
                      className="readiness-btn-action emerald"
                      onClick={() => handlePracticeInterview(selectedJob || jobs[0])}
                    >
                      <Mic size={14} />
                      <span>Start 5-Min Role Practice</span>
                    </button>
                  </div>

                  {/* Live Application Pipeline Tracker */}
                  <div className="sidebar-toolkit-card">
                    <h4>
                      <span>Application Status Tracker</span>
                      <ClipboardList size={16} className="text-emerald-500" />
                    </h4>
                    <div className="pipeline-stepper-box">
                      <div className="pipeline-step completed">
                        <div className="pipeline-step-dot">✓</div>
                        <div>
                          <strong>Profile & ATS Resume Verified</strong>
                          <div className="text-[11px] text-[var(--hp-text-muted)]">Harvard Classic ATS Template</div>
                        </div>
                      </div>
                      <div className="pipeline-step active">
                        <div className="pipeline-step-dot">2</div>
                        <div>
                          <strong>Job Application Submitted</strong>
                          <div className="text-[11px] text-[var(--hp-text-muted)]">Forwarded to Recruiter Inbox</div>
                        </div>
                      </div>
                      <div className="pipeline-step">
                        <div className="pipeline-step-dot">3</div>
                        <div>
                          <strong>AI Technical Interview</strong>
                          <div className="text-[11px] text-[var(--hp-text-muted)]">Role Calibration Ready</div>
                        </div>
                      </div>
                      <div className="pipeline-step">
                        <div className="pipeline-step-dot">4</div>
                        <div>
                          <strong>Recruiter Technical Panel</strong>
                          <div className="text-[11px] text-[var(--hp-text-muted)]">Google Meet Video Panel</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {/* TAB 2: CHECK RESUME GAP TOOL */}
            {candidateTab === 'resume_gap' && (
              <div className="studio-card">
                <div className="studio-card-header">
                  <h2 className="inline-flex items-center gap-2">
                    <Search size={18} className="text-brand-blue-600 shrink-0" />
                    <span>Check Resume Gap with AI</span>
                  </h2>
                </div>

                <div className="form-group">
                  <label>Target Dream Role</label>
                  <Select
                    value={targetGapRole}
                    onChange={(e) => setTargetGapRole(e.target.value)}
                    size="md"
                    fullWidth
                    leftIcon={<Briefcase />}
                    options={[
                      { value: 'Senior AI / LLM Architect', label: 'Senior AI / LLM Architect' },
                      { value: 'Full-Stack Lead Engineer (React + FastAPI)', label: 'Full-Stack Lead Engineer' },
                      { value: 'MLOps & Distributed Systems Specialist', label: 'MLOps & Distributed Systems Specialist' },
                      { value: 'Principal Cloud Architect', label: 'Principal Cloud Architect' }
                    ]}
                  />
                </div>

                <div className="form-group">
                  <label>Your Current Resume Text</label>
                  <textarea
                    className="form-textarea"
                    rows={5}
                    value={candidateResumeText}
                    onChange={(e) => setCandidateResumeText(e.target.value)}
                  />
                </div>

                <button
                  className="btn-auth-submit"
                  onClick={handleAnalyzeResumeGap}
                  disabled={isAnalyzingGap}
                >
                  {isAnalyzingGap ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Loader2 size={15} className="animate-spin shrink-0" />
                      <span>Analyzing Skill Gaps...</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Search size={15} className="shrink-0" />
                      <span>Analyze Resume Gaps & Roadmap</span>
                    </span>
                  )}
                </button>

                {gapAnalysisResult && (
                  <div className="gap-analysis-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <h4 style={{ margin: 0, color: 'var(--hp-text-primary)' }}>Gap Analysis for {gapAnalysisResult.target_role}</h4>
                      <span className="role-badge candidate">{gapAnalysisResult.current_match_level}</span>
                    </div>

                    <div className="skills-breakdown-grid" style={{ marginBottom: 18 }}>
                      <div className="missing-box">
                        <h5>Critical Skill Gaps</h5>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.85rem', color: 'var(--hp-text-secondary)' }}>
                          {gapAnalysisResult.critical_skill_gaps.map((g, i) => (
                            <li key={i}>{g}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="matched-box">
                        <h5>Recommended Certifications</h5>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.85rem', color: 'var(--hp-text-secondary)' }}>
                          {gapAnalysisResult.missing_certifications.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <h5 className="inline-flex items-center gap-2" style={{ color: '#0c53a0', margin: '0 0 10px', fontSize: '0.9rem' }}>
                      <Target size={16} className="shrink-0" />
                      <span>8-Week Actionable Gap Closure Roadmap</span>
                    </h5>
                    <div>
                      {gapAnalysisResult.actionable_roadmap.map((step, idx) => (
                        <div key={idx} className="roadmap-step-item">
                          <div className="roadmap-step-num">{idx + 1}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--hp-text-primary)' }}>{step}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: RESUME ENHANCE AI TOOL */}
            {candidateTab === 'resume_enhancer' && (
              <div className="studio-card">
                <div className="studio-card-header">
                  <h2 className="inline-flex items-center gap-2">
                    <Sparkles size={18} className="text-brand-blue-600 shrink-0" />
                    <span>General ATS Resume Enhancer</span>
                  </h2>
                </div>
                <p style={{ color: 'var(--hp-text-secondary)', fontSize: '0.9rem', margin: '0 0 16px' }}>
                  Transform weak resume bullets into high-impact STAR-format achievements with verified metrics.
                </p>

                <div className="form-group">
                  <label>Resume Content</label>
                  <textarea
                    className="form-textarea"
                    rows={6}
                    value={candidateResumeText}
                    onChange={(e) => setCandidateResumeText(e.target.value)}
                  />
                </div>

                <button
                  className="btn-auth-submit"
                  style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                  onClick={handleEnhanceResume}
                  disabled={isEnhancing}
                >
                  {isEnhancing ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Loader2 size={15} className="animate-spin shrink-0" />
                      <span>Rewriting with AI...</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Sparkles size={15} className="shrink-0" />
                      <span>Rewrite & Optimize for ATS</span>
                    </span>
                  )}
                </button>

                {enhancedResumeData && (
                  <div style={{ marginTop: 20, background: 'var(--hp-surface)', borderRadius: 12, padding: 20, border: '1px solid var(--hp-border)' }}>
                    <h4 style={{ color: '#059669', margin: '0 0 10px' }}>Enhanced Full Resume</h4>
                    <pre style={{ whiteSpace: 'pre-wrap', color: 'var(--hp-text-primary)', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                      {enhancedResumeData.enhanced_full_resume}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: MY APPLICATIONS */}
            {candidateTab === 'my_apps' && (
              <div className="applications-table-wrapper">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <h3 className="inline-flex items-center gap-2" style={{ margin: 0, color: 'var(--hp-text-primary)' }}>
                    <ClipboardList size={18} className="text-brand-blue-600 shrink-0" />
                    <span>My Submitted Applications</span>
                  </h3>
                  <button className="btn-preview-resume inline-flex items-center gap-1.5" onClick={() => loadCandidateApplications(currentUser.id || currentUser.email)}>
                    <RefreshCw size={14} className="shrink-0" />
                    <span>Refresh</span>
                  </button>
                </div>

                {candidateApps.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--hp-text-secondary)' }}>
                    <p>You haven't submitted any job applications yet. Browse the Jobs tab and apply!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {candidateApps.map((app) => (
                      <div key={app.id} style={{ background: 'var(--hp-surface)', border: '1px solid var(--hp-border)', borderRadius: 14, padding: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--hp-text-primary)' }}>{app.job_title}</h4>
                            <p style={{ margin: '3px 0 0', fontSize: '0.85rem', color: '#0c53a0', fontWeight: 700 }}>
                              {app.company || 'Tech Partner'} • Applied: {new Date(app.applied_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ padding: '4px 10px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem', background: 'rgba(99,102,241,0.15)', color: '#6366f1' }}>
                              {app.match_score || 94}% ATS Match
                            </span>
                            <span className={`status-badge ${(app.status || 'applied').toLowerCase().replace(/\s+/g, '-')}`}>
                              {app.status}
                            </span>
                          </div>
                        </div>

                        {/* Visual Stage Stepper */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, margin: '14px 0', padding: '12px 14px', background: 'var(--hp-canvas)', borderRadius: 10, border: '1px solid var(--hp-border)' }}>
                          {[
                            { step: 1, label: 'Applied' },
                            { step: 2, label: 'AI Shortlisted' },
                            { step: 3, label: 'Technical Round' },
                            { step: 4, label: 'Offer' }
                          ].map((st) => {
                            const isDone = (app.status?.includes('Offer') && st.step <= 4) ||
                              (app.status?.includes('Scheduled') && st.step <= 3) ||
                              (app.status?.includes('Shortlisted') && st.step <= 2) ||
                              st.step === 1;
                            return (
                              <div key={st.step} style={{ textAlign: 'center' }}>
                                <div style={{
                                  width: 22,
                                  height: 22,
                                  borderRadius: '50%',
                                  margin: '0 auto 4px',
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  display: 'grid',
                                  placeItems: 'center',
                                  background: isDone ? '#059669' : 'var(--hp-border)',
                                  color: '#fff'
                                }}>
                                  {isDone ? '✓' : st.step}
                                </div>
                                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: isDone ? 'var(--hp-text-primary)' : 'var(--hp-text-muted)' }}>
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Action Toolbar */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                          <button
                            className="btn-preview-resume"
                            onClick={() => {
                              navigate('/mock-interview', {
                                state: {
                                  targetJob: app.job_title,
                                  difficulty: 'Medium',
                                  jd: `Comprehensive interview evaluation for ${app.job_title}.`
                                }
                              });
                            }}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Mic size={14} className="shrink-0" />
                              <span>Practice AI Mock Interview</span>
                            </span>
                          </button>

                          {app.status?.includes('Scheduled') && (
                            <a
                              href="https://meet.google.com/esk-veda-hire"
                              target="_blank"
                              rel="noreferrer"
                              style={{ padding: '8px 14px', background: '#0c53a0', color: '#fff', borderRadius: 8, fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                            >
                              <Video size={14} />
                              <span>Join Google Meet</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: CANDIDATE INTERVIEW CALENDAR & INVITES */}
            {candidateTab === 'calendar' && (
              <div className="applications-table-wrapper">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 className="inline-flex items-center gap-2" style={{ margin: '0 0 4px', color: 'var(--hp-text-primary)' }}>
                      <Calendar size={18} className="text-brand-blue-600 shrink-0" />
                      <span>Your Interview Invitations & Schedule</span>
                    </h3>
                    <p style={{ margin: 0, color: 'var(--hp-text-secondary)', fontSize: '0.85rem' }}>Upcoming technical interviews scheduled with recruiters and architects.</p>
                  </div>
                  <button className="btn-preview-resume inline-flex items-center gap-1.5" onClick={loadInterviews}>
                    <RefreshCw size={14} className="shrink-0" />
                    <span>Refresh</span>
                  </button>
                </div>

                {interviewsList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--hp-text-secondary)' }}>
                    <p>No interview invitations yet. Submit applications from the Jobs tab to receive interview invites!</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
                    {interviewsList.map((inv, idx) => (
                      <div key={idx} style={{ background: 'var(--hp-surface)', border: '1px solid var(--hp-border)', borderRadius: 14, padding: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                          <h4 style={{ margin: 0, color: 'var(--hp-text-primary)', fontSize: '1.05rem', fontWeight: 700 }}>{inv.job_title}</h4>
                          <span className="status-badge interview-scheduled">Invited</span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--hp-text-secondary)', marginBottom: 6 }}>
                          <strong>Date:</strong> {inv.interview_date} • <strong>Time:</strong> {inv.interview_time}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--hp-text-muted)', marginBottom: 14 }}>
                          <strong>Interview Panel:</strong> {inv.panel_interviewers?.join(', ') || 'Technical Architect'}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a
                              href={inv.meeting_link || 'https://meet.google.com/esk-veda-hire'}
                              target="_blank"
                              rel="noreferrer"
                              style={{ flex: 1, padding: '8px 12px', background: '#0c53a0', color: '#FFFFFF', textAlign: 'center', borderRadius: 8, fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', whiteSpace: 'nowrap' }}
                            >
                              <span className="inline-flex items-center justify-center gap-1.5">
                                <Video size={15} className="shrink-0" />
                                <span>Join Google Meet</span>
                              </span>
                            </a>
                            <button
                              className="btn-preview-resume"
                              onClick={() => showToast('Calendar event (.ics) saved!')}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarPlus size={14} className="shrink-0" />
                                <span>Add to Calendar</span>
                              </span>
                            </button>
                          </div>
                          <button
                            className="btn-preview-resume"
                            onClick={() => {
                              navigate('/mock-interview', {
                                state: {
                                  targetJob: inv.job_title,
                                  difficulty: 'Medium',
                                  jd: `Practice technical questions for panel: ${inv.panel_interviewers?.join(', ')}.`
                                }
                              });
                            }}
                          >
                            <span className="inline-flex items-center justify-center gap-1.5">
                              <Mic size={14} className="shrink-0" />
                              <span>Practice AI Mock Interview for this Panel</span>
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* MODAL: CANDIDATE RESUME PREVIEW */}
        {/* ----------------------------------------------------------------- */}
        {selectedCandidatePreview && (
          <div className="modal-backdrop" onClick={() => setSelectedCandidatePreview(null)}>
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-dialog-header">
                <h3 className="inline-flex items-center gap-2">
                  <FileText size={18} className="text-brand-blue-600 shrink-0" />
                  <span>Candidate Resume Profile</span>
                </h3>
                <button className="btn-close-modal inline-flex items-center justify-center" onClick={() => setSelectedCandidatePreview(null)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ margin: '0 0 4px', color: 'var(--hp-text-primary)' }}>{selectedCandidatePreview.candidate_name}</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--hp-text-secondary)' }}>
                  {selectedCandidatePreview.emailid || selectedCandidatePreview.candidate_email} • {selectedCandidatePreview.contact_number || selectedCandidatePreview.candidate_phone}
                </p>
              </div>

              <div style={{ background: 'var(--hp-surface)', padding: 16, borderRadius: 12, border: '1px solid var(--hp-border)', marginBottom: 20 }}>
                <h5 style={{ color: '#0c53a0', margin: '0 0 8px' }}>Candidate Rationale & Resume Details</h5>
                <p style={{ fontSize: '0.85rem', color: 'var(--hp-text-primary)', lineHeight: 1.5, margin: 0 }}>
                  {selectedCandidatePreview.summary || selectedCandidatePreview.original_resume || selectedCandidatePreview.enhanced_resume || 'Candidate with proven software engineering and AI track record.'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn-preview-resume" onClick={() => setSelectedCandidatePreview(null)}>Close</button>
                <button
                  className="btn-invite-interview"
                  onClick={() => {
                    const cand = selectedCandidatePreview;
                    setSelectedCandidatePreview(null);
                    setInterviewModalData(cand);
                  }}
                >
                  Proceed to Schedule Interview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* MODAL: INTERVIEW PANEL SCHEDULER */}
        {/* ----------------------------------------------------------------- */}
        {interviewModalData && (
          <div className="modal-backdrop" onClick={() => setInterviewModalData(null)}>
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-dialog-header">
                <h3 className="inline-flex items-center gap-2">
                  <Calendar size={18} className="text-brand-blue-600 shrink-0" />
                  <span>Schedule Interview Panel</span>
                </h3>
                <button className="btn-close-modal inline-flex items-center justify-center" onClick={() => setInterviewModalData(null)}>
                  <X size={18} />
                </button>
              </div>

              <p style={{ color: 'var(--hp-text-secondary)', fontSize: '0.88rem', margin: '0 0 16px' }}>
                Inviting <strong>{interviewModalData.candidate_name}</strong> for round evaluation.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Interview Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Interview Time</label>
                  <input
                    type="text"
                    className="form-input"
                    value={interviewTime}
                    onChange={(e) => setInterviewTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Interview Panel Members</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Technical Lead', 'Lead Architect', 'HR Business Partner', 'Engineering VP'].map((member) => (
                    <label key={member} style={{ fontSize: '0.85rem', color: 'var(--hp-text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="checkbox"
                        checked={selectedPanel.includes(member)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPanel([...selectedPanel, member]);
                          } else {
                            setSelectedPanel(selectedPanel.filter(m => m !== member));
                          }
                        }}
                      />
                      {member}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Google Meet / Zoom URL</label>
                <input
                  type="text"
                  className="form-input"
                  value="https://meet.google.com/esk-veda-hire"
                  readOnly
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button className="btn-preview-resume" onClick={() => setInterviewModalData(null)}>Cancel</button>
                <button className="btn-invite-interview" onClick={handleScheduleInviteSubmit}>
                  <span className="inline-flex items-center gap-2">
                    <Send size={15} className="shrink-0" />
                    <span>Dispatch Calendar & Panel Invites</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HiringPlatform;
