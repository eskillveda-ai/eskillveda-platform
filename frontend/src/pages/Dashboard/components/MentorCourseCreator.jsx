import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Video, 
  FileCheck, 
  DollarSign, 
  BookOpen, 
  CheckCircle, 
  Trash2, 
  ArrowRight,
  Tv,
  Tag,
  BarChart2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Select } from '../../../components/ui';

const defaultYoutubeIds = [
  "bMknfKXIFA8", // React 19 course
  "kCc8FmEb1nY", // Python AI
  "aircAruvnKk", // Neural Networks
  "qz0aGYrrlhU", // HTML/CSS
  "PkZNo7MFNFg"  // JavaScript
];

const MentorCourseCreator = ({ mentor, onCoursePublished }) => {
  const [courseTitle, setCourseTitle] = useState('');
  const [category, setCategory] = useState('AI & Machine Learning');
  const [level, setLevel] = useState('Beginner');
  const [price, setPrice] = useState(1499);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState(null);

  // AI Course Generation
  const handleGenerateCourse = (e) => {
    e.preventDefault();
    if (!courseTitle.trim()) {
      toast.error('Please enter a course topic/title');
      return;
    }

    setIsGenerating(true);
    setGeneratedCourse(null);

    setTimeout(() => {
      const slug = courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const courseId = `mentor-course-${slug}-${Date.now()}`;

      const aiCourse = {
        id: courseId,
        title: courseTitle,
        slug: slug,
        badge: "Mentor Original",
        category: category,
        level: level,
        duration: "8 weeks • 36 hours",
        rating: 5.0,
        reviewsCount: 1,
        studentsCount: "0",
        price: Number(price),
        originalPrice: Number(price) > 0 ? Number(price) * 2 : 0,
        instructor: {
          name: mentor?.name || "Dr. Sujeet Pandey",
          role: mentor?.title || "Lead AI Architect & Academic Mentor",
          image: mentor?.avatar || "/mentors/mentor2.jpg",
          company: "eSkillVeda Mentor"
        },
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
        bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
        description: `Comprehensive industry-grade training on ${courseTitle}. Designed by ${mentor?.name || 'eSkillVeda Mentor'} with hands-on projects, architectural patterns, and production deployments.`,
        skills: [category, "Hands-on Projects", "System Architecture", "Best Practices"],
        status: "Draft",
        modules: [
          { episode: 1, title: `Introduction & Fundamentals of ${courseTitle}`, duration: "3h 45m", youtubeId: defaultYoutubeIds[0] },
          { episode: 2, title: `Core Architectures & Practical Implementation`, duration: "5h 20m", youtubeId: defaultYoutubeIds[1] },
          { episode: 3, title: `Advanced Tooling, Optimization & Performance`, duration: "6h 15m", youtubeId: defaultYoutubeIds[2] },
          { episode: 4, title: `Capstone Project & Production Deployment`, duration: "7h 00m", youtubeId: defaultYoutubeIds[3] }
        ]
      };

      setGeneratedCourse(aiCourse);
      setIsGenerating(false);
      toast.success('AI Course Creator generated syllabus & video playlist!', {
        style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
      });
    }, 1500);
  };

  // Publish Course Live
  const handlePublishLive = () => {
    if (!generatedCourse) return;

    const published = {
      ...generatedCourse,
      status: "Active"
    };

    // Save to local storage courses list
    const existing = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
    const updated = [published, ...existing.filter(c => c.id !== published.id)];
    localStorage.setItem('eskillveda_courses', JSON.stringify(updated));

    // Notify parent or dispatch window event
    window.dispatchEvent(new Event('courses_updated'));
    if (onCoursePublished) onCoursePublished(published);

    setGeneratedCourse({ ...published, isLive: true });
    toast.success(`"${published.title}" is now LIVE on Home Page & Courses Catalog!`, {
      duration: 5000,
      style: { background: '#0f1624', color: '#fff', border: '1px solid #22c55e' }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 1. Header & AI Generator Form */}
      <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ color: '#0c53a0', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Mentor Studio • AI Agent
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '0.2rem' }}>
            AI Course Creator & Syllabus Studio
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.4rem' }}>
            Input your topic and our AI Agent will automatically generate curriculum episodes, video tutorial mappings, assignments, and pricing.
          </p>
        </div>

        <form onSubmit={handleGenerateCourse} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Course Title or Topic
            </label>
            <input 
              type="text" 
              placeholder="e.g. Agentic AI with LangGraph & CrewAI in Production"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              style={{ width: '100%', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', padding: '0.85rem 1.25rem', color: 'var(--color-text-primary)', fontSize: '0.95rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Category
            </label>
            <Select 
              fullWidth
              size="md"
              leftIcon={<Tag />}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Web Development">Web Development</option>
              <option value="Programming">Programming</option>
              <option value="Design">UI/UX Design</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Difficulty Level
            </label>
            <Select 
              fullWidth
              size="md"
              leftIcon={<BarChart2 />}
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="All Levels">All Levels</option>
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.4rem' }}>
              Price (₹ INR, 0 for Free)
            </label>
            <input 
              type="number" 
              min="0"
              step="100"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              style={{ width: '100%', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', padding: '0.85rem 1.25rem', color: 'var(--color-text-primary)', fontSize: '0.95rem' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem' }}>
            <button 
              type="submit"
              disabled={isGenerating}
              style={{ padding: '0.9rem 2rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '1rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}
            >
              <Sparkles size={18} color="#fcd00f" />
              {isGenerating ? 'AI Agent Synthesizing Course...' : 'Generate Course with AI'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Generated Course Preview & Live Publish */}
      {generatedCourse && (
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <span style={{ display: 'inline-block', padding: '0.25rem 0.75rem', background: 'rgba(12, 83, 160, 0.12)', border: '1px solid rgba(12, 83, 160, 0.3)', borderRadius: '9999px', color: '#0c53a0', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                AI Synthesized Course
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-text-primary)' }}>{generatedCourse.title}</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                Category: <strong style={{ color: '#0c53a0' }}>{generatedCourse.category}</strong> • Level: <strong>{generatedCourse.level}</strong> • Price: <strong style={{ color: '#22c55e' }}>{generatedCourse.price > 0 ? `₹${generatedCourse.price}` : 'Free'}</strong>
              </p>
            </div>

            <button 
              onClick={handlePublishLive}
              style={{ padding: '0.85rem 1.8rem', background: '#22c55e', color: '#080b12', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)' }}
            >
              <CheckCircle size={18} />
              {generatedCourse.isLive ? 'Published & Live' : 'Publish Course Live'}
            </button>
          </div>

          <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '1.5rem' }}>{generatedCourse.description}</p>

          {/* Episode Modules List */}
          <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Video size={18} color="#0c53a0" />
            Generated Curriculum Episodes ({generatedCourse.modules.length} Modules)
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {generatedCourse.modules.map((mod) => (
              <div key={mod.episode} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: '#0c53a0', fontWeight: '800', fontSize: '0.9rem' }}>EP {mod.episode}</span>
                  <span style={{ color: 'var(--color-text-primary)', fontWeight: '600' }}>{mod.title}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{mod.duration}</span>
                  <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: '700' }}>
                    <Tv size={14} /> YouTube
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorCourseCreator;
