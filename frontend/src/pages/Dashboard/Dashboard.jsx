import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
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
  Clock, 
  Award,
  Layers,
  Search,
  Bot
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LinkedInStyleProfile from './components/LinkedInStyleProfile';
import StudentAITools from './components/StudentAITools';
import MentorCourseCreator from './components/MentorCourseCreator';
import MentorStudentsProgress from './components/MentorStudentsProgress';
import './Dashboard.css';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, logout, updateUser, loginAsDemo } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Active Role ('student' | 'mentor')
  const [role, setRole] = useState(user?.role || 'student');

  // Active Tab for Student: 'profile' | 'tools' | 'courses'
  // Active Tab for Mentor: 'create' | 'progress' | 'courses'
  const [activeTab, setActiveTab] = useState(user?.role === 'mentor' ? 'create' : 'profile');

  // Enrolled courses state
  const [enrolledCourses, setEnrolledCourses] = useState([]);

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
      icon: newRole === 'mentor' ? '👨‍🏫' : '🎓',
      style: { background: '#0f1624', color: '#fff', border: '1px solid #fbb03b' }
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div style={{ background: '#080b12', minHeight: '100vh', color: '#fff', padding: '2rem 4%' }}>
      
      {/* 1. TOP CONTROL BAR (User Info + Role Switcher + Logout) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '16px', padding: '1.25rem 2rem', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.25rem', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img 
            src={user?.avatar || (role === 'mentor' ? "/mentors/mentor2.jpg" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80")} 
            alt={user?.name || "User"}
            style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbb03b' }} 
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#fff', margin: 0 }}>
                {user?.name || (role === 'mentor' ? "Dr. Sujeet Pandey" : "Alex Sharma")}
              </h2>
              <span style={{ padding: '0.2rem 0.6rem', background: role === 'mentor' ? 'rgba(251, 176, 59, 0.2)' : 'rgba(59, 130, 246, 0.2)', color: role === 'mentor' ? '#fbb03b' : '#60a5fa', border: `1px solid ${role === 'mentor' ? '#fbb03b' : '#3b82f6'}`, borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>
                {role === 'mentor' ? 'Mentor' : 'Student'}
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
              {user?.email || (role === 'mentor' ? "mentor@eskillveda.com" : "student@eskillveda.com")}
            </p>
          </div>
        </div>

        {/* Role Toggle & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'rgba(8, 11, 18, 0.8)', padding: '0.3rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <button
              onClick={() => handleRoleSwitch('student')}
              style={{ padding: '0.5rem 1rem', background: role === 'student' ? 'linear-gradient(135deg, #0c53a0, #1e40af)' : 'transparent', color: role === 'student' ? '#fff' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <GraduationCap size={16} /> Student View
            </button>
            <button
              onClick={() => handleRoleSwitch('mentor')}
              style={{ padding: '0.5rem 1rem', background: role === 'mentor' ? 'linear-gradient(135deg, #fbb03b, #f59e0b)' : 'transparent', color: role === 'mentor' ? '#080b12' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Briefcase size={16} /> Mentor View
            </button>
          </div>

          <button 
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 1rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* 2. TAB NAVIGATION BAR */}
      <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
        {role === 'student' ? (
          <>
            <button
              onClick={() => setActiveTab('profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'profile' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'profile' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'profile' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <User size={18} /> LinkedIn-Style Profile & Resume
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'tools' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'tools' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'tools' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> Student AI Tools Hub
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'courses' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'courses' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'courses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <BookOpen size={18} /> Enrolled Courses ({enrolledCourses.length})
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveTab('create')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'create' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'create' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'create' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={18} /> AI Course Creator Studio
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'progress' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'progress' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'progress' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              <Users size={18} /> Student Progress & Reviews
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'none', border: 'none', borderBottom: activeTab === 'courses' ? '3px solid #fbb03b' : '3px solid transparent', color: activeTab === 'courses' ? '#fbb03b' : '#94a3b8', fontWeight: activeTab === 'courses' ? '800' : '600', fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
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
                style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}
              >
                <div>
                  <span style={{ color: '#fbb03b', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>
                    Active Learning
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', margin: '0.3rem 0 0.5rem 0' }}>
                    {c.title}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Instructor: <strong style={{ color: '#cbd5e1' }}>{c.instructor}</strong> • {c.duration}
                  </p>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                      <span>Progress</span>
                      <strong style={{ color: '#4ade80' }}>{c.progress || 50}%</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${c.progress || 50}%`, height: '100%', background: 'linear-gradient(90deg, #0c53a0, #fbb03b)', borderRadius: '9999px' }} />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => navigate(`/roadmap/${c.id}`)}
                  style={{ width: '100%', padding: '0.75rem', background: 'linear-gradient(135deg, #0c53a0, #1d4ed8)', color: '#fff', border: '1px solid rgba(59, 130, 246, 0.4)', borderRadius: '8px', fontWeight: '800', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <Play size={16} fill="#fff" /> Continue in Course Player
                </button>
              </div>
            ))}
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
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#fff' }}>Your Published Masterclasses</h3>
              <button 
                onClick={() => setActiveTab('create')}
                style={{ padding: '0.6rem 1.25rem', background: '#fbb03b', color: '#080b12', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                + Create New Course with AI
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {[
                { id: "gen-ai-mastery", title: "Generative AI & LLM Engineering Masterclass", students: "12.8k+", rating: 4.95, price: 1999 },
                { id: "system-design-architecture", title: "Distributed Systems & System Design for Scalable Apps", students: "10.4k+", rating: 4.96, price: 1999 }
              ].map(c => (
                <div key={c.id} style={{ background: '#0f1624', border: '1px solid rgba(251, 176, 59, 0.3)', borderRadius: '16px', padding: '1.5rem' }}>
                  <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '800' }}>
                    Live on Catalog & Home
                  </span>
                  <h4 style={{ color: '#fff', fontSize: '1.15rem', fontWeight: '800', margin: '0.5rem 0' }}>{c.title}</h4>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Mentees: <strong style={{ color: '#fff' }}>{c.students}</strong> • Rating: <strong style={{ color: '#fbbf24' }}>★ {c.rating}</strong> • Price: <strong style={{ color: '#fbb03b' }}>₹{c.price}</strong>
                  </p>
                  <button 
                    onClick={() => navigate(`/roadmap/${c.id}`)}
                    style={{ width: '100%', padding: '0.65rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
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