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
  Clock,
  ShieldCheck,
  Search,
  Building,
  MapPin,
  DollarSign,
  PlusCircle,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MentorCourseCreator from './components/MentorCourseCreator';
import MentorStudentsProgress from './components/MentorStudentsProgress';
import StudentDashboard from './StudentDashboard';
import './Dashboard.css';
import toast from 'react-hot-toast';
import { fetchResumes } from '../../services/resumeAPI';

// Curated job postings across AI, Life Sciences, Robotics & Quantum
const curatedJobPostings = [
  {
    id: 'job-1',
    title: 'AI & LLM Systems Engineer',
    company: 'NeuralMesh AI Labs',
    location: 'Bangalore (Hybrid)',
    type: 'Full-time',
    salary: '₹18,00,000 - ₹28,00,000 / yr',
    domain: 'ai',
    skills: ['LangChain', 'Vector DBs', 'Python', 'RAG Architectures'],
    posted: '2 days ago',
    logo: '🤖'
  },
  {
    id: 'job-2',
    title: 'Cosmetics Formulation Scientist',
    company: 'BioOrganics Skincare Innovations',
    location: 'Mumbai / Remote',
    type: 'Full-time',
    salary: '₹14,00,000 - ₹22,00,000 / yr',
    domain: 'life-science',
    skills: ['Cosmetics Science', 'Organic Formulation', 'Emulsion Chemistry', 'GLP'],
    posted: '1 day ago',
    logo: '🌿'
  },
  {
    id: 'job-3',
    title: 'Clinical Research Associate (CRA - Phase II/III)',
    company: 'ClinPharma Global Research',
    location: 'Hyderabad (On-site)',
    type: 'Full-time',
    salary: '₹12,00,000 - ₹20,00,000 / yr',
    domain: 'life-science',
    skills: ['Clinical Trials', 'GCP Compliance', 'Protocol Design', 'EDC Platforms'],
    posted: '3 days ago',
    logo: '🧬'
  },
  {
    id: 'job-4',
    title: 'Autonomous Navigation & Robotics Engineer',
    company: 'RoboDynamics India',
    location: 'Pune (Hybrid)',
    type: 'Full-time',
    salary: '₹16,00,000 - ₹26,00,000 / yr',
    domain: 'robotics',
    skills: ['ROS 2', 'SLAM', 'C++', 'Computer Vision', 'LiDAR'],
    posted: '4 days ago',
    logo: '🦾'
  },
  {
    id: 'job-5',
    title: 'Quantum Algorithm Developer & Fellow',
    company: 'Q-Compute Horizons',
    location: 'Delhi NCR (Remote)',
    type: 'Full-time',
    salary: '₹22,00,000 - ₹35,00,000 / yr',
    domain: 'quantum',
    skills: ['Qiskit', 'Quantum Circuits', 'Linear Algebra', 'Python'],
    posted: 'Just now',
    logo: '⚛️'
  },
  {
    id: 'job-6',
    title: 'Full-Stack React 19 & Cloud Architect',
    company: 'VedaScale Technologies',
    location: 'Bengaluru / Remote',
    type: 'Full-time',
    salary: '₹15,00,000 - ₹25,00,000 / yr',
    domain: 'tech',
    skills: ['React 19', 'Next.js 15', 'TypeScript', 'Node.js', 'PostgreSQL'],
    posted: '3 days ago',
    logo: '💻'
  }
];

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  // Strict role enforcement: Student and Mentor dashboards are mutually exclusive
  const isMentor = user?.role === 'mentor';

  // Active Tab for Student: 'courses' | 'resume' | 'jobs' | 'profile' | 'tools'
  // Active Tab for Mentor: 'create' | 'progress' | 'liveCourses'
  const [activeTab, setActiveTab] = useState(isMentor ? 'create' : 'courses');

  // Mentor Application state (for students)
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [mentorApplicationSubmitted, setMentorApplicationSubmitted] = useState(false);
  const [mentorName, setMentorName] = useState(user?.name || '');
  const [mentorDomain, setMentorDomain] = useState('AI & Machine Learning');
  const [mentorExp, setMentorExp] = useState('3-5 years');
  const [mentorOrg, setMentorOrg] = useState('');
  const [mentorBio, setMentorBio] = useState('');
  const [mentorTerms, setMentorTerms] = useState(false);

  // Enrolled courses state
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  // Job domain filter
  const [selectedJobDomain, setSelectedJobDomain] = useState('all');
  const [appliedJobs, setAppliedJobs] = useState([]);

  // Resume Docs state
  const [resumeDocs, setResumeDocs] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // Synchronize active tab if role changes
  useEffect(() => {
    setActiveTab(isMentor ? 'create' : 'courses');
  }, [isMentor]);

  // Load resume documents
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

  // Load enrolled courses from localStorage
  useEffect(() => {
    const loadCourses = () => {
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
    };
    loadCourses();

    window.addEventListener('storage', loadCourses);
    return () => window.removeEventListener('storage', loadCourses);
  }, []);

  // Handle Mentor Application Submit
  const handleRegisterMentor = async (e, instantApprove = false) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!mentorTerms) {
      toast.error('Please accept the Mentor Academic Guidelines.');
      return;
    }

    try {
      if (instantApprove) {
        await updateUser({
          role: 'mentor',
          title: `${mentorDomain} Mentor`,
          mentorDomain,
          mentorExp,
          mentorOrg,
          mentorBio,
          isMentorVerified: true
        });
        setShowMentorModal(false);
        toast.success('🎉 Mentor credentials verified! Welcome to the Mentor Command Center.', {
          duration: 5000,
          style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
        });
        window.location.reload();
      } else {
        setMentorApplicationSubmitted(true);
        setShowMentorModal(false);
        toast.success('📋 Application Submitted for Academic Review! Our accreditation panel will verify your profile within 24 hours.', {
          duration: 5000,
          icon: '🎓'
        });
      }
    } catch (err) {
      toast.error('Failed to process application: ' + (err.message || 'Error'));
    }
  };

  // Job Apply
  const handleApplyJob = (job) => {
    if (appliedJobs.includes(job.id)) return;
    setAppliedJobs([...appliedJobs, job.id]);
    toast.success(`Application sent to ${job.company} for "${job.title}" using your eSkillVeda Resume!`, {
      duration: 4000,
      icon: '🚀'
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  // Filtered jobs
  const filteredJobs = curatedJobPostings.filter((job) => {
    if (selectedJobDomain === 'all') return true;
    return job.domain === selectedJobDomain;
  });

  // Strict role enforcement: If user is a student, render the dedicated StudentDashboard workspace
  if (!isMentor) {
    return (
      <>
        <StudentDashboard
          user={user}
          onApplyMentor={() => {
            setMentorName(user?.name || '');
            setShowMentorModal(true);
          }}
          mentorApplicationSubmitted={mentorApplicationSubmitted}
          curatedJobPostings={curatedJobPostings}
          onLogout={handleLogout}
        />

        {/* ── BECOME A MENTOR REGISTRATION MODAL ─────────────────── */}
        {showMentorModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(5px)'
            }}
            onClick={() => setShowMentorModal(false)}
          >
            <div
              style={{
                position: 'relative',
                maxWidth: '560px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                background: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: '20px',
                padding: '2rem',
                boxShadow: 'var(--shadow-xl)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Close */}
              <button
                onClick={() => setShowMentorModal(false)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>

              {/* Header */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#0c53a0', fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase' }}>
                  <Briefcase size={14} />
                  <span>Mentor Application</span>
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--color-text-primary)', margin: '0.2rem 0 0.4rem 0' }}>
                  Become an eSkillVeda Mentor
                </h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: 0 }}>
                  Join our expert panel to create AI-designed roadmaps, publish courses, and guide ambitious students.
                </p>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleRegisterMentor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={mentorName}
                    onChange={(e) => setMentorName(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Domain of Mentorship Expertise
                  </label>
                  <select
                    value={mentorDomain}
                    onChange={(e) => setMentorDomain(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                  >
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Life Sciences - Cosmetics Formulation">Life Sciences - Cosmetics Formulation</option>
                    <option value="Life Sciences - Clinical Research">Life Sciences - Clinical Research & Trials</option>
                    <option value="Robotics & Autonomous Systems">Robotics & Autonomous Systems</option>
                    <option value="Quantum Computing">Quantum Computing</option>
                    <option value="Full-Stack Web & Cloud">Full-Stack Web & Cloud</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Years of Experience
                    </label>
                    <select
                      value={mentorExp}
                      onChange={(e) => setMentorExp(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                    >
                      <option value="1-3 years">1 - 3 years</option>
                      <option value="3-5 years">3 - 5 years</option>
                      <option value="5-8 years">5 - 8 years</option>
                      <option value="8+ years">8+ years</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Current Organization
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Google, Biocon, IIT"
                      value={mentorOrg}
                      onChange={(e) => setMentorOrg(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Mentor Bio & Course Vision
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Share a brief summary of your background and what you plan to teach..."
                    value={mentorBio}
                    onChange={(e) => setMentorBio(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem', resize: 'vertical' }}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    required
                    checked={mentorTerms}
                    onChange={(e) => setMentorTerms(e.target.checked)}
                    style={{ marginTop: '0.2rem' }}
                  />
                  <span>
                    I pledge to maintain professional mentorship integrity and comply with eSkillVeda quality standards.
                  </span>
                </label>

                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowMentorModal(false)}
                    style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleRegisterMentor(e, true)}
                    style={{ padding: '0.75rem 1.25rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-primary)', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                    title="Directly authorize and switch account to Mentor"
                  >
                    Fast-Track Authorization
                  </button>
                  <button
                    type="submit"
                    style={{ padding: '0.75rem 1.5rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer' }}
                  >
                    Submit Application for Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div style={{ background: 'var(--color-bg-canvas)', minHeight: '100vh', color: 'var(--color-text-primary)', padding: '2rem 4%', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
      
      {/* ── STRICT TOP CONTROL BAR: MENTOR vs STUDENT (MUTUALLY EXCLUSIVE) ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.25rem 2rem', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img 
            src={user?.avatar || (isMentor ? "/mentors/mentor2.jpg" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80")} 
            alt={user?.name || "User"}
            style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${isMentor ? '#fcd00f' : '#0c53a0'}` }} 
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                {user?.name || (isMentor ? "Dr. Sujeet Pandey" : "Student User")}
              </h2>
              <span style={{ 
                padding: '0.25rem 0.75rem', 
                background: isMentor ? 'rgba(252, 208, 15, 0.15)' : 'rgba(12, 83, 160, 0.12)', 
                color: isMentor ? '#b45309' : '#0c53a0', 
                border: `1px solid ${isMentor ? '#fcd00f' : 'rgba(12, 83, 160, 0.3)'}`, 
                borderRadius: '9999px', 
                fontSize: '0.75rem', 
                fontWeight: '800', 
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}>
                {isMentor ? (
                  <>
                    <ShieldCheck size={13} color="#b45309" />
                    <span>Verified Academic Mentor</span>
                  </>
                ) : (
                  <>
                    <GraduationCap size={13} color="#0c53a0" />
                    <span>Personal Student Portal</span>
                  </>
                )}
              </span>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>
              {user?.email || (isMentor ? "mentor@eskillveda.com" : "student@eskillveda.com")}
            </p>
          </div>
        </div>

        {/* Header Action Tools - Strictly Role-Specific */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {isMentor ? (
            /* MENTOR ONLY TOOLS */
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 0.85rem', background: 'rgba(252, 208, 15, 0.1)', border: '1px solid rgba(252, 208, 15, 0.3)', borderRadius: '8px', fontSize: '0.78rem', color: '#b45309', fontWeight: '700' }}>
                <Star size={14} fill="#fcd00f" color="#fcd00f" />
                <span>Mentor Rating: 4.95/5</span>
              </div>
              <button
                onClick={() => setActiveTab('create')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.6rem 1.15rem',
                  background: 'linear-gradient(135deg, #0c53a0, #0a4484)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                <PlusCircle size={15} />
                <span>New AI Course</span>
              </button>
            </div>
          ) : (
            /* STUDENT ONLY TOOLS: Apply to Become a Mentor */
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {mentorApplicationSubmitted ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', fontSize: '0.8rem', color: '#059669', fontWeight: '700' }}>
                  <CheckCircle2 size={15} />
                  <span>Mentor Application Under Review</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMentorName(user?.name || '');
                    setShowMentorModal(true);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem 1.15rem',
                    background: 'linear-gradient(135deg, #fcd00f, #e6bd05)',
                    color: '#080b12',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(252, 208, 15, 0.25)'
                  }}
                >
                  <Briefcase size={15} />
                  <span>Apply to Become a Mentor</span>
                </button>
              )}
            </div>
          )}

          <button 
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#ef4444', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* ── 2. TAB NAVIGATION BAR: STRICTLY MUTUALLY EXCLUSIVE ──────── */}
      <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
        {isMentor ? (
          /* MENTOR NAVIGATION TABS ONLY - STUDENT CANNOT SEE THESE */
          <>
            <button
              onClick={() => setActiveTab('create')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'create' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'create' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'create' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> AI Course Creator Agent
            </button>
            <button
              onClick={() => setActiveTab('liveCourses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'liveCourses' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'liveCourses' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'liveCourses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Layers size={18} /> Manage Published Courses
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'progress' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'progress' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'progress' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Users size={18} /> Student Progress & Reviews
            </button>
          </>
        ) : (
          /* STUDENT NAVIGATION TABS ONLY - MENTOR CANNOT SEE THESE */
          <>
            <button
              onClick={() => setActiveTab('courses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'courses' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'courses' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'courses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <BookOpen size={18} /> Enrolled Courses ({enrolledCourses.length})
            </button>
            <button
              onClick={() => setActiveTab('resume')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'resume' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'resume' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'resume' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> Resume Builder Agent ({resumeDocs.length})
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'jobs' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'jobs' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'jobs' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Briefcase size={18} /> Jobs & Internships Posting ({curatedJobPostings.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'profile' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'profile' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'profile' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <User size={18} /> Profile & Learning Portfolio
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'tools' ? '3px solid #0c53a0' : '3px solid transparent', color: activeTab === 'tools' ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === 'tools' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Bot size={18} /> Student AI Tools Hub
            </button>
          </>
        )}
      </div>

      {/* ── 3. MAIN DASHBOARD CONTENT AREA ────────────────────────── */}
      <div>
        
        {/* STUDENT TAB 1: ENROLLED COURSES VIEW */}
        {!isMentor && activeTab === 'courses' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                  Your Active Learning Roadmaps
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                  Continue learning with interactive visual mindmaps and 24/7 Gemini 3.8 Flash AI Tutoring.
                </p>
              </div>

              <button
                onClick={() => navigate('/courses')}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer' }}
              >
                <span>Browse All Courses</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {enrolledCourses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 1.5rem', background: 'var(--color-bg-surface)', borderRadius: '16px', border: '1px dashed var(--color-border-subtle)' }}>
                <BookOpen size={48} color="#0c53a0" style={{ margin: '0 auto 1rem auto' }} />
                <h4 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '0.5rem' }}>No Courses Enrolled Yet</h4>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
                  Explore top-rated masterclasses in AI, Life Sciences, Robotics, and Quantum Computing.
                </p>
                <button
                  onClick={() => navigate('/courses')}
                  style={{ padding: '0.75rem 1.5rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer' }}
                >
                  Explore Courses Catalog
                </button>
              </div>
            ) : (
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
                          <span>Course Progress</span>
                          <strong style={{ color: '#22c55e' }}>{c.progress || 45}%</strong>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: 'var(--color-border-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
                          <div style={{ width: `${c.progress || 45}%`, height: '100%', background: 'linear-gradient(90deg, #0c53a0, #fcd00f)', borderRadius: '9999px' }} />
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
          </div>
        )}

        {/* STUDENT TAB 2: RESUME BUILDER AGENT */}
        {!isMentor && activeTab === 'resume' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* AI Resume Agent Banner */}
            <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ maxWidth: '600px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.65rem', background: 'rgba(12, 83, 160, 0.12)', color: '#0c53a0', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    <Sparkles size={13} />
                    <span>Agentic ATS Resume Builder</span>
                  </div>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: '900', color: 'var(--color-text-primary)', margin: '0.2rem 0 0.5rem 0' }}>
                    AI Resume Architect & Career Agent
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: '1.5', margin: 0 }}>
                    Our AI Agent scans industry job descriptions, formulates high-impact bullet points, checks keyword density, and builds Harvard-standard ATS-friendly resumes.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => navigate('/resume-builder', { state: { openAgentWorkflow: true } })}
                    style={{ padding: '0.85rem 1.6rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.92rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(12, 83, 160, 0.25)' }}
                  >
                    <Sparkles size={16} />
                    <span>Launch Resume Builder</span>
                  </button>
                  <button
                    onClick={() => navigate('/resume-homepage')}
                    style={{ padding: '0.85rem 1.25rem', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '700', fontSize: '0.92rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <ExternalLink size={16} />
                    <span>Templates Hub</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Saved Resumes List */}
            <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                    Saved Resume Versions & ATS Scores ({resumeDocs.length})
                  </h4>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
                    Access, edit, or download your optimized resumes ready for recruiter submissions.
                  </p>
                </div>
              </div>

              {loadingResumes ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                  <p>Loading resumes...</p>
                </div>
              ) : resumeDocs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: 'var(--color-bg-canvas)', borderRadius: '12px', border: '1px dashed var(--color-border-subtle)' }}>
                  <FileText size={40} color="#0c53a0" style={{ margin: '0 auto 0.75rem auto' }} />
                  <h5 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.35rem' }}>No Saved Resumes Yet</h5>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', maxWidth: '400px', margin: '0 auto 1.25rem auto' }}>
                    Generate your first ATS-vetted resume using the AI Resume Builder Agent in under 3 minutes.
                  </p>
                  <button
                    onClick={() => navigate('/resume-builder', { state: { openAgentWorkflow: true } })}
                    style={{ padding: '0.7rem 1.4rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Create Resume Now
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
                  {resumeDocs.map((res) => {
                    const content = res.content || {};
                    const name = content.personal_info?.full_name || 'My Resume';
                    const roleTitle = content.targetRole || 'Software Professional';
                    const tpl = content.templateName || 'Harvard ATS Classic';
                    const ats = content.atsScore || 90;

                    return (
                      <div
                        key={res._id}
                        style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0c53a0' }}>{roleTitle}</span>
                            <h4 style={{ margin: '0.2rem 0', fontSize: '1.05rem', fontWeight: '800' }}>{name}</h4>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Template: {tpl}</p>
                          </div>
                          <span style={{ padding: '0.25rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '800', background: 'rgba(16, 185, 129, 0.15)', color: '#059669' }}>
                            ATS {ats}%
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <button
                            onClick={() => navigate('/resume-builder', { state: { resumeId: res._id } })}
                            style={{ flex: 1, padding: '0.55rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}
                          >
                            Edit with AI
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STUDENT TAB 3: JOBS POSTING */}
        {!isMentor && activeTab === 'jobs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            
            {/* Header & Filter Pills */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                  Curated Job & Internship Openings
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                  Hand-picked technical & life science roles matching your skills and roadmap progress.
                </p>
              </div>

              {/* Domain Filter Pills */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All Openings' },
                  { id: 'life-science', label: 'Life Science & Pharma' },
                  { id: 'ai', label: 'AI & Machine Learning' },
                  { id: 'robotics', label: 'Robotics' },
                  { id: 'quantum', label: 'Quantum' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedJobDomain(f.id)}
                    style={{
                      padding: '0.45rem 0.9rem',
                      borderRadius: '8px',
                      border: selectedJobDomain === f.id ? '1px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                      background: selectedJobDomain === f.id ? '#0c53a0' : 'var(--color-bg-surface)',
                      color: selectedJobDomain === f.id ? '#ffffff' : 'var(--color-text-secondary)',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Job Listings Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {filteredJobs.map((job) => {
                const isApplied = appliedJobs.includes(job.id);

                return (
                  <div
                    key={job.id}
                    style={{
                      background: 'var(--color-bg-surface)',
                      border: '1px solid var(--color-border-subtle)',
                      borderRadius: '16px',
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <div>
                      {/* Company & Domain */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontSize: '1.6rem' }}>{job.logo}</span>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-text-primary)' }}>
                              {job.title}
                            </h4>
                            <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.82rem', color: '#0c53a0', fontWeight: '700' }}>
                              {job.company}
                            </p>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-text-muted)' }}>
                          {job.posted}
                        </span>
                      </div>

                      {/* Location & Salary */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: '0.75rem 0 1rem 0' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={14} color="#0c53a0" />
                          <span>{job.location}</span>
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#22c55e', fontWeight: '700' }}>
                          <DollarSign size={14} />
                          <span>{job.salary}</span>
                        </span>
                      </div>

                      {/* Skills tags */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
                        {job.skills.map((s, idx) => (
                          <span
                            key={idx}
                            style={{
                              padding: '0.2rem 0.6rem',
                              background: 'var(--color-bg-canvas)',
                              border: '1px solid var(--color-border-subtle)',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              color: 'var(--color-text-secondary)'
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleApplyJob(job)}
                      disabled={isApplied}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: isApplied ? '#22c55e' : '#0c53a0',
                        color: '#ffffff',
                        fontWeight: '800',
                        fontSize: '0.88rem',
                        cursor: isApplied ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      {isApplied ? (
                        <>
                          <CheckCircle2 size={16} />
                          <span>Application Submitted</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} color="#fcd00f" />
                          <span>Quick Apply with eSkillVeda Resume</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STUDENT TAB 4: PROFILE */}
        {!isMentor && activeTab === 'profile' && (
          <LinkedInStyleProfile user={user} />
        )}

        {/* STUDENT TAB 5: AI TOOLS */}
        {!isMentor && activeTab === 'tools' && (
          <StudentAITools />
        )}

        {/* ── MENTOR DASHBOARD VIEWS ───────────────────────────────── */}
        {isMentor && activeTab === 'create' && (
          <MentorCourseCreator 
            mentor={user} 
            onCoursePublished={() => {
              setActiveTab('liveCourses');
            }} 
          />
        )}

        {isMentor && activeTab === 'progress' && (
          <MentorStudentsProgress />
        )}

        {isMentor && activeTab === 'liveCourses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
                  Your Published Live Masterclasses
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: '0.2rem 0 0 0' }}>
                  Live on eSkillVeda courses section with syllabus, video lectures, and student enrollments.
                </p>
              </div>

              <button 
                onClick={() => setActiveTab('create')}
                style={{ padding: '0.7rem 1.4rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Sparkles size={16} color="#fcd00f" />
                <span>Create New Course with AI</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {[
                { id: "gen-ai-mastery", title: "Generative AI & LLM Engineering Masterclass", students: "12.8k+", rating: 4.95, price: 1999 },
                { id: "system-design-architecture", title: "Distributed Systems & System Design for Scalable Apps", students: "10.4k+", rating: 4.96, price: 1999 }
              ].map((c) => (
                <div key={c.id} style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
                  <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(34, 197, 94, 0.15)', color: '#059669', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '800' }}>
                    Live on Catalog & Home
                  </span>
                  <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.15rem', fontWeight: '800', margin: '0.5rem 0' }}>{c.title}</h4>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Mentees: <strong style={{ color: 'var(--color-text-primary)' }}>{c.students}</strong> • Rating: <strong style={{ color: '#0c53a0' }}>★ {c.rating}</strong> • Price: <strong style={{ color: '#0c53a0' }}>₹{c.price}</strong>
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

      {/* ── 4. BECOME A MENTOR REGISTRATION MODAL ─────────────────── */}
      {showMentorModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(5px)'
          }}
          onClick={() => setShowMentorModal(false)}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '560px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: '20px',
              padding: '2rem',
              boxShadow: 'var(--shadow-xl)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Close */}
            <button
              onClick={() => setShowMentorModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#0c53a0', fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase' }}>
                <Briefcase size={14} />
                <span>Mentor Application</span>
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--color-text-primary)', margin: '0.2rem 0 0.4rem 0' }}>
                Become an eSkillVeda Mentor
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: 0 }}>
                Join our expert panel to create AI-designed roadmaps, publish courses, and guide ambitious students.
              </p>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleRegisterMentor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={mentorName}
                  onChange={(e) => setMentorName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Domain of Mentorship Expertise
                </label>
                <select
                  value={mentorDomain}
                  onChange={(e) => setMentorDomain(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                >
                  <option value="AI & Machine Learning">AI & Machine Learning</option>
                  <option value="Life Sciences - Cosmetics Formulation">Life Sciences - Cosmetics Formulation</option>
                  <option value="Life Sciences - Clinical Research">Life Sciences - Clinical Research & Trials</option>
                  <option value="Robotics & Autonomous Systems">Robotics & Autonomous Systems</option>
                  <option value="Quantum Computing">Quantum Computing</option>
                  <option value="Full-Stack Web & Cloud">Full-Stack Web & Cloud</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Years of Experience
                  </label>
                  <select
                    value={mentorExp}
                    onChange={(e) => setMentorExp(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                  >
                    <option value="1-3 years">1 - 3 years</option>
                    <option value="3-5 years">3 - 5 years</option>
                    <option value="5-8 years">5 - 8 years</option>
                    <option value="8+ years">8+ years</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Current Organization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google, Biocon, IIT"
                    value={mentorOrg}
                    onChange={(e) => setMentorOrg(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Mentor Bio & Course Vision
                </label>
                <textarea
                  rows={3}
                  placeholder="Share a brief summary of your background and what you plan to teach..."
                  value={mentorBio}
                  onChange={(e) => setMentorBio(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  required
                  checked={mentorTerms}
                  onChange={(e) => setMentorTerms(e.target.checked)}
                  style={{ marginTop: '0.2rem' }}
                />
                <span>
                  I pledge to maintain professional mentorship integrity and comply with eSkillVeda quality standards.
                </span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setShowMentorModal(false)}
                  style={{ padding: '0.75rem 1.25rem', background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={(e) => handleRegisterMentor(e, true)}
                  style={{ padding: '0.75rem 1.25rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-primary)', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                  title="Directly authorize and switch account to Mentor"
                >
                  Fast-Track Authorization
                </button>
                <button
                  type="submit"
                  style={{ padding: '0.75rem 1.5rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer' }}
                >
                  Submit Application for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;