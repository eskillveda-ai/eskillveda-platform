import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  CheckCircle2, 
  BookOpen, 
  MessageSquareCode, 
  FileText, 
  ExternalLink, 
  Sparkles, 
  ChevronRight, 
  Award, 
  ArrowLeft,
  Share2,
  Tv,
  Lock,
  Unlock,
  ShieldCheck,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const defaultPlaylist = [
  { episode: 1, title: "Foundations & Architectural Overview", duration: "4h 15m", youtubeId: "bMknfKXIFA8", isCompleted: true },
  { episode: 2, title: "Core Implementation & Hands-on Coding", duration: "6h 30m", youtubeId: "kCc8FmEb1nY", isCompleted: false },
  { episode: 3, title: "Optimization, Vector Indices & Scaling", duration: "5h 45m", youtubeId: "aircAruvnKk", isCompleted: false },
  { episode: 4, title: "Autonomous Workflows & Production Deployment", duration: "7h 10m", youtubeId: "qz0aGYrrlhU", isCompleted: false },
  { episode: 5, title: "Enterprise Scaling, Monitoring & Observability", duration: "6h 00m", youtubeId: "PkZNo7MFNFg", isCompleted: false },
  { episode: 6, title: "Capstone Project Defense & Final Certification", duration: "8h 30m", youtubeId: "bMknfKXIFA8", isCompleted: false }
];

import { resolveCoursePlaylistWithTavily } from '../../../services/tavilyVideoService';

const mockRelatedBlogs = [
  { id: 1, title: "Building Production-Grade RAG Systems in 2026", author: "Dr. Sujeet Pandey", readTime: "6 min read", url: "/blogs" },
  { id: 2, title: "React 19 Server Actions vs API Routes: Complete Benchmark", author: "Mrs. Bhagyashri Deori", readTime: "8 min read", url: "/blogs" },
  { id: 3, title: "Microservices with FastAPI, Docker & Kafka Explained", author: "Mr. Aneesh Jain", readTime: "10 min read", url: "/blogs" }
];

const UdemyCoursePlayer = ({ course, onBack }) => {
  const navigate = useNavigate();

  // Determine if course is Free or Paid
  const isFreeCourse = useMemo(() => {
    return !course?.price || course?.price === 0 || course?.tier === 'free';
  }, [course?.price, course?.tier]);

  // Determine if student has purchased / enrolled in this course
  const isEnrolled = useMemo(() => {
    try {
      const saved = localStorage.getItem('enrolledCourses');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.some(c => c.id === course?.id);
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  }, [course?.id]);

  // Full access condition
  const hasFullAccess = isFreeCourse || isEnrolled;

  // Paywall Modal State
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [lockedEpisodeTarget, setLockedEpisodeTarget] = useState(null);

  const [playlist, setPlaylist] = useState(() => {
    const saved = localStorage.getItem(`course_progress_${course?.id || 'default'}`);
    return saved ? JSON.parse(saved) : (course?.modules?.map((m, idx) => ({
      episode: m.episode || idx + 1,
      title: m.title,
      duration: m.duration || "45 mins",
      youtubeId: m.youtubeId || defaultPlaylist[idx % defaultPlaylist.length].youtubeId,
      isCompleted: idx === 0
    })) || defaultPlaylist);
  });
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);

  // Load relevant YouTube videos for course episodes using Tavily search
  React.useEffect(() => {
    let active = true;
    const fetchTavilyVideos = async () => {
      try {
        setIsLoadingVideos(true);
        const resolved = await resolveCoursePlaylistWithTavily(course);
        if (active && resolved && resolved.length > 0) {
          setPlaylist(resolved);
        }
      } catch (e) {
        console.warn("Tavily video resolve error:", e);
      } finally {
        if (active) setIsLoadingVideos(false);
      }
    };
    fetchTavilyVideos();
    return () => { active = false; };
  }, [course]);

  const handleRefreshTavily = async () => {
    setIsLoadingVideos(true);
    try {
      localStorage.removeItem(`tavily_videos_${course?.id}`);
      const fresh = await resolveCoursePlaylistWithTavily(course);
      setPlaylist(fresh);
      toast.success('Found fresh relevant lecture videos via Tavily Search!', {
        style: { background: '#0f1624', color: '#fff', border: '1px solid #22c55e' }
      });
    } catch {
      toast.error('Could not refresh videos.');
    } finally {
      setIsLoadingVideos(false);
    }
  };

  const [activeEpisodeIndex, setActiveEpisodeIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'blogs' | 'qa' | 'notes'
  const activeEpisode = playlist[activeEpisodeIndex] || playlist[0];

  // Check if a specific episode index is locked
  const isLessonLocked = (idx) => {
    if (hasFullAccess) return false;
    return idx >= 3; // First 3 lessons are free preview; 4th and beyond are locked
  };

  const currentEpisodeIsLocked = isLessonLocked(activeEpisodeIndex);

  // Handle episode select
  const handleSelectEpisode = (idx) => {
    if (isLessonLocked(idx)) {
      setLockedEpisodeTarget(playlist[idx]);
      setShowPaywallModal(true);
      return;
    }
    setActiveEpisodeIndex(idx);
  };

  // QA state
  const [qaMessages, setQaMessages] = useState([
    { role: 'assistant', content: `Welcome to ${activeEpisode.title}! Ask me any questions about this lecture's code, concepts, or assignments.` }
  ]);
  const [qaInput, setQaInput] = useState('');
  const [isQaThinking, setIsQaThinking] = useState(false);

  // Toggle completion
  const handleToggleComplete = (index) => {
    if (isLessonLocked(index)) {
      toast.error('This lesson is locked. Enroll to complete premium modules!');
      return;
    }
    const updated = [...playlist];
    updated[index].isCompleted = !updated[index].isCompleted;
    setPlaylist(updated);
    localStorage.setItem(`course_progress_${course?.id || 'default'}`, JSON.stringify(updated));
    
    if (updated[index].isCompleted) {
      toast.success(`Completed Episode ${updated[index].episode}: ${updated[index].title}!`, {
        style: { background: '#0f1624', color: '#fff', border: '1px solid #22c55e' }
      });
    }
  };

  // Calculate Progress %
  const completedCount = playlist.filter(p => p.isCompleted).length;
  const progressPercent = Math.round((completedCount / playlist.length) * 100);

  // QA Submit
  const handleQaSubmit = (e) => {
    e.preventDefault();
    if (!qaInput.trim()) return;

    const userMsg = { role: 'user', content: qaInput };
    setQaMessages(prev => [...prev, userMsg]);
    setQaInput('');
    setIsQaThinking(true);

    setTimeout(() => {
      setQaMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: `In "${activeEpisode.title}", this concept is implemented with asynchronous streaming. Make sure to check the code notes and verify your API keys in .env!` 
        }
      ]);
      setIsQaThinking(false);
    }, 800);
  };

  const handleGoToCheckout = () => {
    navigate(`/checkout/${course?.id || 'gen-ai-mastery'}`);
  };

  return (
    <div style={{ background: 'var(--color-bg-canvas)', minHeight: '100vh', color: 'var(--color-text-primary)', padding: '1.5rem 2rem', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
      {/* Top Header Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {onBack && (
            <button 
              onClick={onBack}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.9rem', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
            >
              <ArrowLeft size={16} /> Back to Catalog
            </button>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: '#0c53a0', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                eSkillVeda Learning Studio
              </span>
              {isFreeCourse ? (
                <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '0.1rem 0.5rem', borderRadius: '9999px', background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                  100% Free Course
                </span>
              ) : isEnrolled ? (
                <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '0.1rem 0.5rem', borderRadius: '9999px', background: 'rgba(12, 83, 160, 0.15)', color: '#0c53a0', border: '1px solid rgba(12, 83, 160, 0.3)' }}>
                  Enrolled • Lifetime Access
                </span>
              ) : (
                <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '0.1rem 0.5rem', borderRadius: '9999px', background: 'rgba(245, 158, 11, 0.15)', color: '#d97706', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                  Paid Course • 3 Free Previews
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
              {course?.title || "Generative AI & LLM Engineering Masterclass"}
            </h1>
          </div>
        </div>

        {/* Progress Tracker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Course Completion</span>
            <p style={{ margin: 0, fontWeight: '800', color: progressPercent === 100 ? '#22c55e' : '#0c53a0', fontSize: '0.95rem' }}>
              {completedCount} of {playlist.length} Lessons ({progressPercent}%)
            </p>
          </div>
          <div style={{ width: '80px', height: '8px', background: 'var(--color-border-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: progressPercent === 100 ? '#22c55e' : 'linear-gradient(90deg, #0c53a0, #fcd00f)', borderRadius: '9999px' }} />
          </div>
        </div>
      </div>

      {/* Main Player Grid: 70% Video & Notes / 30% Episode Playlist */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2.3fr) minmax(0, 1fr)', gap: '1.75rem' }}>
        
        {/* Left Column: Embedded Video & Tabs */}
        <div>
          {/* YouTube Video Player or Paywall Container */}
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: '#000', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--color-border-subtle)', boxShadow: 'var(--shadow-md)' }}>
            {currentEpisodeIsLocked ? (
              /* Paywall Locked Video Screen */
              <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)', color: '#fff' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: '#f59e0b' }}>
                  <Lock size={30} />
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f59e0b', background: 'rgba(245, 158, 11, 0.12)', padding: '0.2rem 0.7rem', borderRadius: '9999px', marginBottom: '0.6rem' }}>
                  Premium Module Locked
                </span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: '800', margin: '0 0 0.5rem 0', maxWidth: '520px' }}>
                  Unlock Episode {activeEpisode.episode}: {activeEpisode.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.75)', maxWidth: '480px', lineHeight: 1.5, margin: '0 0 1.5rem 0' }}>
                  In this paid course, the first 3 lessons are completely free previews. To unlock this lecture, all remaining {playlist.length - 3} modules, and the certificate of completion, enroll today.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    onClick={handleGoToCheckout}
                    style={{ padding: '0.75rem 1.75rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 14px rgba(12, 83, 160, 0.4)' }}
                  >
                    <CreditCard size={16} /> Enroll & Unlock All Modules (₹{course?.price || 1499})
                  </button>
                  <button
                    onClick={() => setActiveEpisodeIndex(0)}
                    style={{ padding: '0.75rem 1.25rem', background: 'rgba(255, 255, 255, 0.1)', color: '#fff', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Watch Free Previews (Episodes 1 - 3)
                  </button>
                </div>
              </div>
            ) : (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeEpisode.youtubeId}?autoplay=0&rel=0`}
                title={activeEpisode.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            )}
          </div>

          {/* Current Lesson Title Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1.25rem 0', padding: '1rem 1.25rem', background: 'var(--color-bg-surface)', borderRadius: '12px', border: '1px solid var(--color-border-subtle)', boxShadow: 'var(--shadow-sm)', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                <span style={{ color: '#0c53a0', fontSize: '0.8rem', fontWeight: '800' }}>EPISODE {activeEpisode.episode}</span>
                {isLessonLocked(activeEpisodeIndex) ? (
                  <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#d97706', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '0.15rem 0.55rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Lock size={11} /> Locked
                  </span>
                ) : (
                  <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#059669', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.25)', padding: '0.15rem 0.55rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Unlock size={11} /> {isFreeCourse || isEnrolled ? 'Unlocked' : 'Free Preview'}
                  </span>
                )}
                {!currentEpisodeIsLocked && (
                  <button
                    type="button"
                    onClick={handleRefreshTavily}
                    disabled={isLoadingVideos}
                    style={{ fontSize: '0.72rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: '#0c53a0', cursor: 'pointer' }}
                    title="Search Tavily for relevant YouTube video for this topic"
                  >
                    {isLoadingVideos ? 'Searching...' : '🔄 Refresh with Tavily'}
                  </button>
                )}
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0.2rem 0' }}>{activeEpisode.title}</h2>
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Duration: {activeEpisode.duration} • HD 1080p</span>
            </div>

            {!currentEpisodeIsLocked ? (
              <button 
                onClick={() => handleToggleComplete(activeEpisodeIndex)}
                style={{ padding: '0.65rem 1.25rem', background: activeEpisode.isCompleted ? '#22c55e' : 'var(--color-bg-canvas)', color: activeEpisode.isCompleted ? '#ffffff' : 'var(--color-text-primary)', border: activeEpisode.isCompleted ? 'none' : '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <CheckCircle2 size={16} />
                {activeEpisode.isCompleted ? 'Completed' : 'Mark as Done'}
              </button>
            ) : (
              <button 
                onClick={handleGoToCheckout}
                style={{ padding: '0.65rem 1.25rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Lock size={15} /> Unlock Full Course
              </button>
            )}
          </div>

          {/* Navigation Tabs (Overview, Related Blogs, Course QA, Notes) */}
          <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '1.25rem' }}>
            {[
              { id: 'overview', label: 'Lecture Overview', icon: BookOpen },
              { id: 'blogs', label: 'Mentor Tech Blogs', icon: FileText },
              { id: 'qa', label: 'Episode Q&A', icon: MessageSquareCode },
              { id: 'notes', label: 'Code & Architecture Notes', icon: Sparkles }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.75rem 1.1rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '2px solid #0c53a0' : '2px solid transparent',
                  color: activeTab === tab.id ? '#0c53a0' : 'var(--color-text-muted)',
                  fontWeight: activeTab === tab.id ? '800' : '600',
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                <tab.icon size={15} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Panels */}
          <div style={{ background: 'var(--color-bg-surface)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--color-border-subtle)', minHeight: '180px' }}>
            {activeTab === 'overview' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>Lecture Learning Objectives</h3>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, fontSize: '0.9rem' }}>
                  In Episode {activeEpisode.episode}, you will master the foundational primitives of {activeEpisode.title}. We walk through hands-on code examples, error recovery strategies, and test-driven design.
                </p>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem', background: 'var(--color-bg-canvas)', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                    🎯 Concept Demonstration
                  </span>
                  <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem', background: 'var(--color-bg-canvas)', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                    ⚡ Production Architecture
                  </span>
                  <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem', background: 'var(--color-bg-canvas)', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                    🧪 Interactive Lab Code
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'blogs' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.75rem' }}>Related Mentor Articles</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {mockRelatedBlogs.map(blog => (
                    <div 
                      key={blog.id} 
                      onClick={() => navigate(blog.url)}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--color-bg-canvas)', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', cursor: 'pointer' }}
                    >
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#0c53a0' }}>{blog.title}</h4>
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>By {blog.author} • {blog.readTime}</span>
                      </div>
                      <ExternalLink size={15} color="var(--color-text-muted)" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'qa' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>Live Lecture AI Assistant</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '180px', overflowY: 'auto', marginBottom: '1rem', paddingRight: '0.5rem' }}>
                  {qaMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        background: msg.role === 'user' ? '#0c53a0' : 'var(--color-bg-canvas)',
                        color: msg.role === 'user' ? '#ffffff' : 'var(--color-text-primary)',
                        padding: '0.6rem 0.9rem',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        maxWidth: '85%',
                        border: msg.role === 'user' ? 'none' : '1px solid var(--color-border-subtle)'
                      }}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {isQaThinking && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                      Assistant is typing...
                    </div>
                  )}
                </div>

                <form onSubmit={handleQaSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                    placeholder="Ask about this specific video segment or code snippet..."
                    style={{ flex: 1, padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.85rem', outline: 'none' }}
                  />
                  <button 
                    type="submit" 
                    style={{ padding: '0.65rem 1.25rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Send
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'notes' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>Lecture Cheatsheet & Code Notes</h3>
                <pre style={{ background: 'var(--color-bg-canvas)', padding: '1rem', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.85rem', overflowX: 'auto', border: '1px solid var(--color-border-subtle)', fontFamily: 'monospace' }}>
                  {`// Course Episode ${activeEpisode.episode} Code Notes\n// Topic: ${activeEpisode.title}\n\n// 1. Initial configuration\nconst config = {\n  model: "llama-3-70b-instruct",\n  temperature: 0.1,\n  maxTokens: 4096\n};\n\n// 2. Vector indexing strategy\n// Dense embeddings + BM25 hybrid ranking`}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Udemy Playlist Episodes Sidebar */}
        <div style={{ background: 'var(--color-bg-surface)', borderRadius: '14px', border: '1px solid var(--color-border-subtle)', padding: '1.25rem', display: 'flex', flexDirection: 'column', height: 'fit-content', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.2rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
              Course Playlist
            </h3>
            {isFreeCourse ? (
              <span style={{ fontSize: '0.68rem', fontWeight: '800', color: '#22c55e', background: 'rgba(34, 197, 94, 0.12)', padding: '0.1rem 0.5rem', borderRadius: '9999px' }}>
                All Free
              </span>
            ) : hasFullAccess ? (
              <span style={{ fontSize: '0.68rem', fontWeight: '800', color: '#0c53a0', background: 'rgba(12, 83, 160, 0.12)', padding: '0.1rem 0.5rem', borderRadius: '9999px' }}>
                Full Access
              </span>
            ) : (
              <span style={{ fontSize: '0.68rem', fontWeight: '800', color: '#d97706', background: 'rgba(245, 158, 11, 0.12)', padding: '0.1rem 0.5rem', borderRadius: '9999px' }}>
                3 Free Previews
              </span>
            )}
          </div>

          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', marginBottom: '1rem' }}>
            {playlist.length} Lessons • {isFreeCourse ? 'Open to everyone' : hasFullAccess ? 'Lifetime Enrolled' : 'Episodes 4+ require enrollment'}
          </p>

          {/* Paywall Banner for Unenrolled Students on Paid Courses */}
          {!hasFullAccess && (
            <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#d97706', fontWeight: '700', marginBottom: '0.2rem' }}>
                <Lock size={12} /> Paid Course Preview Active
              </div>
              <span>First 3 lessons are open to watch. Enroll to unlock the remaining {playlist.length - 3} lessons!</span>
              <button
                onClick={handleGoToCheckout}
                style={{ width: '100%', marginTop: '0.5rem', padding: '0.45rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.75rem', cursor: 'pointer' }}
              >
                Enroll Now (₹{course?.price || 1499})
              </button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {playlist.map((item, idx) => {
              const isActive = idx === activeEpisodeIndex;
              const locked = isLessonLocked(idx);

              return (
                <div
                  key={idx}
                  onClick={() => handleSelectEpisode(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    background: isActive ? 'rgba(12, 83, 160, 0.12)' : 'var(--color-bg-canvas)',
                    border: isActive ? '1px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    opacity: locked ? 0.75 : 1
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleComplete(idx);
                      }}
                      style={{ color: item.isCompleted ? '#22c55e' : locked ? '#d97706' : 'var(--color-text-muted)', cursor: locked ? 'not-allowed' : 'pointer' }}
                    >
                      {locked ? <Lock size={16} /> : <CheckCircle2 size={18} />}
                    </div>

                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.72rem', color: isActive ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: '800' }}>
                          EP {item.episode}
                        </span>
                        {!hasFullAccess && (
                          <span style={{ fontSize: '0.62rem', fontWeight: '700', padding: '0.05rem 0.35rem', borderRadius: '4px', background: locked ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)', color: locked ? '#d97706' : '#22c55e' }}>
                            {locked ? 'LOCKED' : 'FREE PREVIEW'}
                          </span>
                        )}
                      </div>
                      <h4 style={{ color: isActive ? '#0c53a0' : 'var(--color-text-primary)', fontSize: '0.85rem', fontWeight: '700', margin: 0, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {item.title}
                      </h4>
                    </div>
                  </div>

                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
                    {item.duration}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Paywall Modal when user clicks locked lesson */}
      {showPaywallModal && lockedEpisodeTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 100 }}>
          <div style={{ width: '100%', maxWidth: '440px', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.75rem', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
              <Lock size={26} />
            </div>

            <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Premium Lesson Locked
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0.3rem 0 0.5rem 0' }}>
              Episode {lockedEpisodeTarget.episode}: {lockedEpisodeTarget.title}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '0 0 1.25rem 0' }}>
              This course offers the first 3 lessons as free previews. Unlock this module, all remaining lectures, source code, and your verified certificate by completing enrollment.
            </p>

            <div style={{ padding: '0.85rem', background: 'var(--color-bg-canvas)', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Complete Masterclass</span>
                <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--color-text-primary)' }}>₹{course?.price || 1499}</div>
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#22c55e', background: 'rgba(34, 197, 94, 0.12)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                Lifetime Access
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                onClick={handleGoToCheckout}
                style={{ width: '100%', padding: '0.75rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.88rem', cursor: 'pointer' }}
              >
                Enroll Now to Unlock All Lessons
              </button>
              <button
                onClick={() => setShowPaywallModal(false)}
                style={{ width: '100%', padding: '0.5rem', background: 'transparent', color: 'var(--color-text-muted)', border: 'none', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Back to Free Previews
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UdemyCoursePlayer;
