import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { 
  User, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Users, 
  LogOut, 
  Play, 
  ArrowRight, 
  CheckCircle2, 
  Briefcase, 
  GraduationCap, 
  Award, 
  ExternalLink,
  TrendingUp,
  Bot,
  Calendar,
  Video,
  Star,
  Layers,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LinkedInStyleProfile from './components/LinkedInStyleProfile';
import StudentAITools from './components/StudentAITools';
import MentorCourseCreator from './components/MentorCourseCreator';
import MentorStudentsProgress from './components/MentorStudentsProgress';
import './Dashboard.css';
import toast from 'react-hot-toast';
import { fetchResumes, deleteResumeById } from '../../services/resumeAPI';

const Dashboard = () => {
  const { user, logout, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  // Active Role ('student' | 'mentor')
  const [role, setRole] = useState(user?.role || 'student');

  // Active Tab for Student: 'profile' | 'tools' | 'courses'
  // Active Tab for Mentor: 'create' | 'progress' | 'courses'
  const [activeTab, setActiveTab] = useState(user?.role === 'mentor' ? 'create' : 'profile');

  // Enrolled courses state
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  // Resume Docs state
  const [resumeDocs, setResumeDocs] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // Fetch real resume docs
  const loadResumeDocs = async () => {
    setLoadingResumes(true);
    try {
      const data = await fetchResumes();
      if (data && Array.isArray(data.resumes)) {
        setResumeDocs(data.resumes);
      }
    } catch (e) {
      console.warn("Could not load resumes in dashboard:", e);
    } finally {
      setLoadingResumes(false);
    }
  };

  useEffect(() => {
    loadResumeDocs();
  }, [activeTab]);

  useEffect(() => {
    if (user?.role) {
      setRole(user.role);
    }
  }, [user?.role]);

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      try {
        setEnrolledCourses(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    } else {
      const defaultCourses = [
        {
          id: "gen-ai-mastery",
          title: "Generative AI & LLM Engineering Masterclass",
          instructor: "Dr. Sujeet Pandey",
          progress: 75,
          duration: "10 weeks",
          skills: ["LangChain", "Vector DBs", "Llama-3", "RAG"]
        },
        {
          id: "react-development",
          title: "Full-Stack React 19 & Next.js 15 Masterclass",
          instructor: "Mrs. Bhagyashri Deori",
          progress: 40,
          duration: "10 weeks",
          skills: ["React 19", "Next.js", "TypeScript"]
        }
      ];
      setEnrolledCourses(defaultCourses);
      localStorage.setItem('enrolledCourses', JSON.stringify(defaultCourses));
    }
  }, []);

  const handleRoleSwitch = (newRole) => {
    setRole(newRole);
    loginAsDemo(newRole);
    setActiveTab(newRole === 'mentor' ? 'create' : 'profile');
    toast.success(`Switched to ${newRole === 'mentor' ? 'Mentor Workspace' : 'Student Dashboard'}!`, {
      style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div style={{ background: 'var(--color-bg-canvas)', minHeight: '100vh', color: 'var(--color-text-primary)', padding: '2rem 4%', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
      
      {/* 1. TOP CONTROL BAR (User Info + Role Switcher + Logout) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.25rem 2rem', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img 
            src={user?.avatar || (role === 'mentor' ? "/mentors/mentor2.jpg" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80")} 
            alt={user?.name || "User"}
            style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fcd00f' }} 
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                {user?.name || (role === 'mentor' ? "Dr. Sujeet Pandey" : "Alex Sharma")}
              </h2>
              <span style={{ padding: '0.2rem 0.6rem', background: role === 'mentor' ? 'rgba(252, 208, 15, 0.2)' : 'rgba(12, 83, 160, 0.12)', color: role === 'mentor' ? '#b45309' : '#0c53a0', border: `1px solid ${role === 'mentor' ? '#fcd00f' : 'rgba(12, 83, 160, 0.3)'}`, borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>
                {role === 'mentor' ? 'Mentor' : 'Student'}
              </span>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
              {user?.email || (role === 'mentor' ? "mentor@eskillveda.com" : "student@eskillveda.com")}
            </p>
          </div>
        </div>

        {/* Role Toggle & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'var(--color-bg-canvas)', padding: '0.3rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)' }}>
            <button
              onClick={() => handleRoleSwitch('student')}
              style={{ padding: '0.5rem 1rem', background: role === 'student' ? 'linear-gradient(135deg, #0c53a0, #0a4484)' : 'transparent', color: role === 'student' ? '#fff' : 'var(--color-text-muted)', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <GraduationCap size={16} /> Student View
            </button>
            <button
              onClick={() => handleRoleSwitch('mentor')}
              style={{ padding: '0.5rem 1rem', background: role === 'mentor' ? 'linear-gradient(135deg, #fcd00f, #e6bd05)' : 'transparent', color: role === 'mentor' ? '#080b12' : 'var(--color-text-muted)', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Briefcase size={16} /> Mentor View
            </button>
          </div>

          <button 
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#ef4444', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* 2. TAB NAVIGATION BAR */}
      <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
        {role === 'student' ? (
          <>
            <button
              onClick={() => setActiveTab('profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'profile' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'profile' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'profile' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <User size={18} /> LinkedIn-Style Profile & Resume
            </button>
            <button
              onClick={() => setActiveTab('resumeDocs')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'resumeDocs' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'resumeDocs' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'resumeDocs' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <FileText size={18} /> Resume Docs ({resumeDocs.length})
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'tools' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'tools' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'tools' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> Student AI Tools Hub
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'courses' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'courses' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'courses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <BookOpen size={18} /> Enrolled Courses ({enrolledCourses.length})
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'calendar' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'calendar' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'calendar' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Calendar size={18} />
              <span>Calendar & Interview Invites</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveTab('create')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'create' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'create' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'create' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> AI Course Creator Studio
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'progress' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'progress' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'progress' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Users size={18} /> Student Progress & Reviews
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'courses' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'courses' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'courses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Layers size={18} /> Manage Live Courses
            </button>
          </>
        )}
      </div>

      {/* 3. MAIN DASHBOARD CONTENT AREA */}
      <div>
        {/* STUDENT VIEWS */}
        {role === 'student' && activeTab === 'profile' && (
          <LinkedInStyleProfile user={user} />
        )}

        {role === 'student' && activeTab === 'tools' && (
          <StudentAITools />
        )}

        {role === 'student' && activeTab === 'courses' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {enrolledCourses.map((c) => (
              <div 
                key={c.id}
                style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)' }}
              >
                <div>
                  <span style={{ color: '#0c53a0', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>
                    Active Learning
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0.3rem 0 0.5rem 0' }}>
                    {c.title}
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Instructor: <strong style={{ color: 'var(--color-text-primary)' }}>{c.instructor}</strong> • {c.duration}
                  </p>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '0.35rem' }}>
                      <span>Progress</span>
                      <strong style={{ color: '#22c55e' }}>{c.progress || 50}%</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'var(--color-border-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${c.progress || 50}%`, height: '100%', background: 'linear-gradient(90deg, #0c53a0, #fcd00f)', borderRadius: '9999px' }} />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => navigate(`/roadmap/${c.id}`)}
                  style={{ width: '100%', padding: '0.75rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#fff', border: '1px solid rgba(12, 83, 160, 0.4)', borderRadius: '8px', fontWeight: '800', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <Play size={16} fill="#fff" /> Continue in Course Player
                </button>
              </div>
            ))}
          </div>
        )}

        {/* RESUME DOCS SECTION */}
        {role === 'student' && activeTab === 'resumeDocs' && (
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 className="inline-flex items-center gap-2" style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                  <FileText size={20} className="text-[#0c53a0] shrink-0" />
                  <span>Resume Docs & Saved Versions</span>
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.3rem 0 0 0' }}>
                  Real ATS-optimized resumes created and updated with the AI Resume Builder Agent.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate('/resume-builder', { state: { openAgentWorkflow: true } })}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.25rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(12, 83, 160, 0.25)' }}
                >
                  <Sparkles size={16} />
                  <span>Create with AI Agent</span>
                </button>
                <button
                  onClick={() => navigate('/resume-homepage')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1rem', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer' }}
                >
                  <ExternalLink size={16} />
                  <span>Resume Studio</span>
                </button>
              </div>
            </div>

            {loadingResumes ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                <div style={{ width: '32px', height: '32px', border: '3px solid #0c53a0', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }}></div>
                <p>Loading real resume documents...</p>
              </div>
            ) : resumeDocs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', background: 'var(--color-bg-canvas)', borderRadius: '12px', border: '1px dashed var(--color-border-subtle)' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(12, 83, 160, 0.1)', color: '#0c53a0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  <FileText size={28} />
                </div>
                <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.4rem' }}>
                  No Resumes in Docs Yet
                </h4>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', maxWidth: '460px', margin: '0 auto 1.5rem', lineHeight: '1.5' }}>
                  Create your first ATS-friendly resume from scratch using our AI Resume Builder Agent. Enter your education, contact, and job history with AI bullet enhancement!
                </p>
                <button
                  onClick={() => navigate('/resume-builder', { state: { openAgentWorkflow: true } })}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  <Sparkles size={16} />
                  <span>Create Resume from Scratch</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
                {resumeDocs.map((res) => {
                  const content = res.content || {};
                  const name = content.personal_info?.full_name || 'My Resume';
                  const roleTitle = content.targetRole || 'Software Professional';
                  const tpl = content.templateName || 'Harvard ATS Classic';
                  const ats = content.atsScore || 88;
                  const skills = content.skills || [];
                  const modified = res.updated_at ? new Date(res.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently';

                  return (
                    <div
                      key={res._id}
                      style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', transition: 'all 0.2s', position: 'relative' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0c53a0', background: 'rgba(12, 83, 160, 0.1)', padding: '0.2rem 0.6rem', borderRadius: '6px' }}>
                            {roleTitle}
                          </span>
                          <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.1rem', fontWeight: '800', margin: '0.45rem 0 0.15rem' }}>
                            {name}
                          </h4>
                          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', margin: 0 }}>
                            Template: <strong>{tpl.replace('.html.j2', '')}</strong> • Updated {modified}
                          </p>
                        </div>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '800', background: 'rgba(16, 185, 129, 0.15)', color: '#059669', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                          <CheckCircle2 size={12} /> ATS {ats}%
                        </span>
                      </div>

                      {skills.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {skills.slice(0, 5).map((sk, i) => (
                            <span key={i} style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '4px', color: 'var(--color-text-secondary)' }}>
                              {sk}
                            </span>
                          ))}
                          {skills.length > 5 && (
                            <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.4rem', color: 'var(--color-text-muted)' }}>
                              +{skills.length - 5} more
                            </span>
                          )}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                        <button
                          onClick={() => navigate(`/resume-builder?resume_id=${res._id}`)}
                          style={{ flex: 1, padding: '0.55rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
                        >
                          <Play size={13} fill="#fff" /> Open in Studio
                        </button>
                        <button
                          onClick={() => navigate(`/resume-builder?resume_id=${res._id}`, { state: { openAgentWorkflow: true } })}
                          style={{ padding: '0.55rem 0.75rem', background: 'rgba(12, 83, 160, 0.1)', color: '#0c53a0', border: '1px solid rgba(12, 83, 160, 0.3)', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}
                          title="Open in AI Agent Workflow to update template or content"
                        >
                          <Sparkles size={14} />
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm('Are you sure you want to delete this resume?')) {
                              await deleteResumeById(res._id);
                              toast.success('Resume deleted.');
                              loadResumeDocs();
                            }
                          }}
                          style={{ padding: '0.55rem 0.65rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '6px', cursor: 'pointer' }}
                          title="Delete resume"
                        >
                          <LogOut size={14} style={{ transform: 'rotate(180deg)' }} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {role === 'student' && activeTab === 'calendar' && (
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 className="inline-flex items-center gap-2" style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                  <Calendar size={20} className="text-[#0c53a0] shrink-0" />
                  <span>Scheduled Technical Interviews & Panel Invites</span>
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.3rem 0 0 0' }}>
                  Live evaluation rounds scheduled with company hiring managers and technical architects.
                </p>
              </div>
              <span style={{ padding: '0.3rem 0.8rem', background: 'rgba(16, 185, 129, 0.12)', color: '#059669', borderRadius: '20px', fontWeight: '700', fontSize: '0.8rem', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                2 Upcoming Rounds
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
              <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0, color: 'var(--color-text-primary)', fontSize: '1.05rem', fontWeight: '700' }}>Senior AI / LLM Architect</h4>
                  <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(252, 208, 15, 0.2)', color: '#b45309', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>Round 1</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '0.6rem' }}>
                  <strong>Date:</strong> 25 Sep 2026 • <strong>Time:</strong> 14:00 - 15:00 IST
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                  <strong>Panel:</strong> Technical Lead, Lead Architect, HR Business Partner
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a 
                    href="https://meet.google.com/esk-veda-hire" 
                    target="_blank" 
                    rel="noreferrer" 
                    style={{ flex: 1, padding: '0.6rem', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', textAlign: 'center', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', textDecoration: 'none' }}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <Video size={15} className="shrink-0" />
                      <span>Join Google Meet</span>
                    </span>
                  </a>
                  <button 
                    onClick={() => toast.success('Calendar event (.ics) downloaded!')}
                    style={{ padding: '0.6rem 1rem', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Add to Calendar
                  </button>
                </div>
              </div>

              <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0, color: 'var(--color-text-primary)', fontSize: '1.05rem', fontWeight: '700' }}>Full-Stack Lead Engineer</h4>
                  <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(12, 83, 160, 0.12)', color: '#0c53a0', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>Technical Deep Dive</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '0.6rem' }}>
                  <strong>Date:</strong> 28 Sep 2026 • <strong>Time:</strong> 16:30 - 17:30 IST
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                  <strong>Panel:</strong> Engineering VP, Staff Distributed Systems Architect
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a 
                    href="https://meet.google.com/esk-veda-hire" 
                    target="_blank" 
                    rel="noreferrer" 
                    style={{ flex: 1, padding: '0.6rem', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', textAlign: 'center', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', textDecoration: 'none' }}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <Video size={15} className="shrink-0" />
                      <span>Join Google Meet</span>
                    </span>
                  </a>
                  <button 
                    onClick={() => toast.success('Calendar event (.ics) downloaded!')}
                    style={{ padding: '0.6rem 1rem', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Add to Calendar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MENTOR VIEWS */}
        {role === 'mentor' && activeTab === 'create' && (
          <MentorCourseCreator mentor={user} onCoursePublished={() => setActiveTab('courses')} />
        )}

        {role === 'mentor' && activeTab === 'progress' && (
          <MentorStudentsProgress />
        )}

        {role === 'mentor' && activeTab === 'courses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-primary)' }}>Your Published Masterclasses</h3>
              <button 
                onClick={() => setActiveTab('create')}
                style={{ padding: '0.6rem 1.25rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                + Create New Course with AI
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {[
                { id: "gen-ai-mastery", title: "Generative AI & LLM Engineering Masterclass", students: "12.8k+", rating: 4.95, price: 1999 },
                { id: "system-design-architecture", title: "Distributed Systems & System Design for Scalable Apps", students: "10.4k+", rating: 4.96, price: 1999 }
              ].map(c => (
                <div key={c.id} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
                  <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(34, 197, 94, 0.15)', color: '#059669', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '800' }}>
                    Live on Catalog & Home
                  </span>
                  <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.15rem', fontWeight: '800', margin: '0.5rem 0' }}>{c.title}</h4>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Mentees: <strong style={{ color: 'var(--color-text-primary)' }}>{c.students}</strong> • Rating: <strong className="inline-flex items-center gap-1" style={{ color: '#0c53a0' }}><Star size={12} className="fill-[#0c53a0] text-[#0c53a0] shrink-0" /><span>{c.rating}</span></strong> • Price: <strong style={{ color: '#0c53a0' }}>₹{c.price}</strong>
                  </p>
                  <button 
                    onClick={() => navigate(`/roadmap/${c.id}`)}
                    style={{ width: '100%', padding: '0.65rem', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    View Curriculum & Video Lectures
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;