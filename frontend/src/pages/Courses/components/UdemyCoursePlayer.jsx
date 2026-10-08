import React, { useState } from 'react';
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
  Tv
} from 'lucide-react';
import toast from 'react-hot-toast';

const defaultPlaylist = [
  { episode: 1, title: "Foundations & Architectural Overview", duration: "4h 15m", youtubeId: "bMknfKXIFA8", isCompleted: true },
  { episode: 2, title: "Core Implementation & Hands-on Coding", duration: "6h 30m", youtubeId: "kCc8FmEb1nY", isCompleted: false },
  { episode: 3, title: "Optimization, Vector Indices & Scaling", duration: "5h 45m", youtubeId: "aircAruvnKk", isCompleted: false },
  { episode: 4, title: "Autonomous Workflows & Production Deployment", duration: "7h 10m", youtubeId: "qz0aGYrrlhU", isCompleted: false }
];

import { resolveCoursePlaylistWithTavily } from '../../../services/tavilyVideoService';

const mockRelatedBlogs = [
  { id: 1, title: "Building Production-Grade RAG Systems in 2026", author: "Dr. Sujeet Pandey", readTime: "6 min read", url: "/blogs" },
  { id: 2, title: "React 19 Server Actions vs API Routes: Complete Benchmark", author: "Mrs. Bhagyashri Deori", readTime: "8 min read", url: "/blogs" },
  { id: 3, title: "Microservices with FastAPI, Docker & Kafka Explained", author: "Mr. Aneesh Jain", readTime: "10 min read", url: "/blogs" }
];

const UdemyCoursePlayer = ({ course, onBack }) => {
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
  }, [course?.id]);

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

  // QA state
  const [qaMessages, setQaMessages] = useState([
    { role: 'assistant', content: `Welcome to ${activeEpisode.title}! Ask me any questions about this lecture's code, concepts, or assignments.` }
  ]);
  const [qaInput, setQaInput] = useState('');
  const [isQaThinking, setIsQaThinking] = useState(false);

  // Toggle completion
  const handleToggleComplete = (index) => {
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
            <span style={{ color: '#0c53a0', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              eSkillVeda Learning Studio
            </span>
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
          {/* YouTube Video Player Iframe Container */}
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: '#000', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--color-border-subtle)', boxShadow: 'var(--shadow-md)' }}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeEpisode.youtubeId}?autoplay=0&rel=0`}
              title={activeEpisode.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </div>

          {/* Current Lesson Title Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1.25rem 0', padding: '1rem 1.25rem', background: 'var(--color-bg-surface)', borderRadius: '12px', border: '1px solid var(--color-border-subtle)', boxShadow: 'var(--shadow-sm)', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                <span style={{ color: '#0c53a0', fontSize: '0.8rem', fontWeight: '800' }}>EPISODE {activeEpisode.episode}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#059669', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.25)', padding: '0.15rem 0.55rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Sparkles size={11} /> Tavily Sourced Video
                </span>
                <button
                  type="button"
                  onClick={handleRefreshTavily}
                  disabled={isLoadingVideos}
                  style={{ fontSize: '0.72rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: '#0c53a0', cursor: 'pointer' }}
                  title="Search Tavily for relevant YouTube video for this topic"
                >
                  {isLoadingVideos ? 'Searching Tavily...' : '🔄 Refresh with Tavily'}
                </button>
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0.2rem 0' }}>{activeEpisode.title}</h2>
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Duration: {activeEpisode.duration} • HD 1080p</span>
            </div>

            <button 
              onClick={() => handleToggleComplete(activeEpisodeIndex)}
              style={{ padding: '0.65rem 1.25rem', background: activeEpisode.isCompleted ? '#22c55e' : 'var(--color-bg-canvas)', color: activeEpisode.isCompleted ? '#ffffff' : 'var(--color-text-primary)', border: activeEpisode.isCompleted ? 'none' : '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <CheckCircle2 size={16} />
              {activeEpisode.isCompleted ? 'Completed' : 'Mark as Done'}
            </button>
          </div>

          {/* Navigation Tabs (Overview, Related Blogs, Course QA, Notes) */}
          <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '1.25rem' }}>
            {[
              { id: 'overview', label: 'Overview & Syllabus', icon: BookOpen },
              { id: 'blogs', label: 'Related Tech Blogs', icon: FileText },
              { id: 'qa', label: 'AI Course QA Agent', icon: MessageSquareCode },
              { id: 'notes', label: 'Notes & Resources', icon: Sparkles },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.75rem 1.25rem', background: 'none', border: 'none', borderBottom: activeTab === tab.id ? '2px solid #0c53a0' : '2px solid transparent', color: activeTab === tab.id ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: activeTab === tab.id ? '800' : '600', fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content Panels */}
          <div style={{ background: 'var(--color-bg-surface)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
            {activeTab === 'overview' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>What You Will Learn in This Episode</h3>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
                  {course?.description || "In-depth video lecture covering architectural design patterns, live coding demonstrations, and enterprise best practices."}
                </p>
                <h4 style={{ color: '#0c53a0', fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.5rem' }}>Key Learning Objectives:</h4>
                <ul style={{ paddingLeft: '1.25rem', color: 'var(--color-text-secondary)', lineHeight: '1.7', fontSize: '0.9rem' }}>
                  <li>Understand end-to-end data flow and architectural trade-offs.</li>
                  <li>Write clean, modular code with step-by-step test execution.</li>
                  <li>Implement production-level error handling and telemetry.</li>
                </ul>
              </div>
            )}

            {activeTab === 'blogs' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '1rem' }}>Recommended Reading & Topic Deep Dives</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {mockRelatedBlogs.map(blog => (
                    <div key={blog.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.9rem 1.25rem', background: 'var(--color-bg-canvas)', borderRadius: '8px', border: '1px solid var(--color-border-subtle)' }}>
                      <div>
                        <h4 style={{ color: 'var(--color-text-primary)', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.2rem' }}>{blog.title}</h4>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>By {blog.author} • {blog.readTime}</p>
                      </div>
                      <a href={blog.url} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#0c53a0', fontSize: '0.85rem', fontWeight: '700', textDecoration: 'none' }}>
                        Read <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'qa' && (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sparkles size={16} color="#22c55e" /> Lecture AI Assistant
                </h3>
                <div style={{ height: '220px', overflowY: 'auto', background: 'var(--color-bg-canvas)', borderRadius: '8px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem', border: '1px solid var(--color-border-subtle)' }}>
                  {qaMessages.map((msg, i) => (
                    <div key={i} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: msg.role === 'user' ? '#0c53a0' : 'var(--color-bg-surface)', color: msg.role === 'user' ? '#ffffff' : 'var(--color-text-primary)', border: msg.role === 'user' ? 'none' : '1px solid var(--color-border-subtle)', padding: '0.6rem 0.9rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                      {msg.content}
                    </div>
                  ))}
                  {isQaThinking && <span style={{ color: '#22c55e', fontSize: '0.8rem' }}>Agent typing...</span>}
                </div>
                <form onSubmit={handleQaSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    placeholder="Ask a technical question regarding this video..." 
                    value={qaInput} 
                    onChange={e => setQaInput(e.target.value)} 
                    style={{ flex: 1, background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.6rem 0.9rem', color: 'var(--color-text-primary)', fontSize: '0.85rem' }} 
                  />
                  <button type="submit" style={{ padding: '0.6rem 1.2rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer' }}>
                    Ask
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
          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--color-text-primary)', marginBottom: '0.2rem' }}>
            Course Playlist
          </h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
            {playlist.length} Lessons • Lifetime Access
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {playlist.map((item, idx) => {
              const isActive = idx === activeEpisodeIndex;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveEpisodeIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    background: isActive ? 'rgba(12, 83, 160, 0.12)' : 'var(--color-bg-canvas)',
                    border: isActive ? '1px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleComplete(idx);
                      }}
                      style={{ color: item.isCompleted ? '#22c55e' : 'var(--color-text-muted)', cursor: 'pointer' }}
                    >
                      <CheckCircle2 size={18} />
                    </div>

                    <div style={{ overflow: 'hidden' }}>
                      <span style={{ fontSize: '0.75rem', color: isActive ? '#0c53a0' : 'var(--color-text-muted)', fontWeight: '800' }}>
                        EP {item.episode}
                      </span>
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
    </div>
  );
};

export default UdemyCoursePlayer;
