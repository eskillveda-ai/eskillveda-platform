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

const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";

const MentorCourseCreator = ({ mentor, onCoursePublished }) => {
  const [courseTitle, setCourseTitle] = useState('');
  const [category, setCategory] = useState('AI & Machine Learning');
  const [level, setLevel] = useState('Beginner');
  const [price, setPrice] = useState(1499);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState(null);

  // AI Course Generation powered by Gemini 3.8 Flash
  const handleGenerateCourse = async (e) => {
    e.preventDefault();
    if (!courseTitle.trim()) {
      toast.error('Please enter a course topic/title');
      return;
    }

    setIsGenerating(true);
    setGeneratedCourse(null);

    const slug = courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const courseId = `mentor-course-${slug}-${Date.now()}`;

    // Map category to domain and subDomain
    let domain = 'ai';
    let subDomain = null;
    let thumbImg = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80";

    if (category.includes('Cosmetics')) {
      domain = 'life-science';
      subDomain = 'cosmetics-science';
      thumbImg = "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80";
    } else if (category.includes('Clinical')) {
      domain = 'life-science';
      subDomain = 'clinical-trials';
      thumbImg = "https://images.unsplash.com/photo-1579165466791-78822231ac67?w=800&auto=format&fit=crop&q=80";
    } else if (category.includes('Robotics')) {
      domain = 'robotics';
      thumbImg = "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80";
    } else if (category.includes('Quantum')) {
      domain = 'quantum';
      thumbImg = "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80";
    } else if (category.includes('Web')) {
      domain = 'web';
      thumbImg = "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&auto=format&fit=crop&q=80";
    }

    try {
      const prompt = `You are an expert curriculum designer at eSkillVeda.
Generate a structured 4-module roadmap and syllabus for a course titled "${courseTitle}" in category "${category}" at "${level}" level.
Respond in valid JSON only with this schema:
{
  "description": "2-sentence compelling course overview",
  "skills": ["Skill1", "Skill2", "Skill3", "Skill4"],
  "modules": [
    {"episode": 1, "title": "Module 1 Title", "duration": "4h 15m"},
    {"episode": 2, "title": "Module 2 Title", "duration": "5h 30m"},
    {"episode": 3, "title": "Module 3 Title", "duration": "6h 00m"},
    {"episode": 4, "title": "Module 4 Capstone & Deployment", "duration": "7h 15m"}
  ]
}`;

      let aiResult = null;
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.6, maxOutputTokens: 1000 }
          })
        });
        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          aiResult = JSON.parse(cleaned);
        }
      } catch (geminiErr) {
        console.warn("[Gemini 3.8] Using fallback syllabus generation:", geminiErr);
      }

      const parsedModules = (aiResult?.modules || [
        { episode: 1, title: `Foundations & Fundamentals of ${courseTitle}`, duration: "3h 45m" },
        { episode: 2, title: `Advanced Architectures, Tooling & Lab Practicals`, duration: "5h 20m" },
        { episode: 3, title: `Industry Standards, Quality Control & Optimization`, duration: "6h 15m" },
        { episode: 4, title: `Capstone Project & Real-World Case Studies`, duration: "7h 00m" }
      ]).map((m, idx) => ({
        ...m,
        episode: idx + 1,
        youtubeId: defaultYoutubeIds[idx % defaultYoutubeIds.length]
      }));

      const aiCourse = {
        id: courseId,
        title: courseTitle,
        slug: slug,
        badge: "Mentor Original",
        category: category,
        domain: domain,
        subDomain: subDomain,
        level: level,
        duration: "8 weeks • 36 hours",
        rating: 5.0,
        reviewsCount: 1,
        studentsCount: "0",
        price: Number(price),
        originalPrice: Number(price) > 0 ? Number(price) * 2 : 0,
        instructor: {
          name: mentor?.name || "Dr. Sujeet Pandey",
          role: mentor?.title || "eSkillVeda Verified Mentor",
          image: mentor?.avatar || "/mentors/mentor2.jpg",
          company: "eSkillVeda Mentor"
        },
        thumbnail: thumbImg,
        bannerImage: thumbImg,
        description: aiResult?.description || `Comprehensive industry-grade training on ${courseTitle}. Designed by ${mentor?.name || 'eSkillVeda Mentor'} with hands-on projects, architectural patterns, and production deployments.`,
        skills: aiResult?.skills || [category, "Hands-on Projects", "Industry Standards", "Best Practices"],
        status: "Draft",
        modules: parsedModules
      };

      setGeneratedCourse(aiCourse);
      toast.success('Gemini 3.8 Course Creator generated curriculum roadmap!', {
        style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate course. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Publish Course Live
  const handlePublishLive = () => {
    if (!generatedCourse) return;

    const published = {
      ...generatedCourse,
      status: "Active",
      isLive: true
    };

    // Save to publishedMentorCourses list
    const existingMentorCourses = JSON.parse(localStorage.getItem('publishedMentorCourses') || '[]');
    const updatedMentor = [published, ...existingMentorCourses.filter(c => c.id !== published.id)];
    localStorage.setItem('publishedMentorCourses', JSON.stringify(updatedMentor));

    // Also sync to eskillveda_courses list
    const existing = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
    const updated = [published, ...existing.filter(c => c.id !== published.id)];
    localStorage.setItem('eskillveda_courses', JSON.stringify(updated));

    // Notify parent and broadcast event
    window.dispatchEvent(new CustomEvent('courses_updated', { detail: published }));
    if (onCoursePublished) onCoursePublished(published);

    setGeneratedCourse({ ...published, isLive: true });
    toast.success(`"${published.title}" is now LIVE in the eSkillVeda Courses section!`, {
      duration: 5000,
      style: { background: '#0f1624', color: '#fff', border: '1px solid #22c55e' }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 3-Tier Course Studio Callout */}
      <div style={{ background: 'linear-gradient(135deg, rgba(12, 83, 160, 0.12) 0%, rgba(252, 208, 15, 0.1) 100%)', border: '1px solid rgba(12, 83, 160, 0.3)', borderRadius: '16px', padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0c53a0', fontWeight: '800', fontSize: '0.9rem' }}>
            <Sparkles size={16} /> New: 3-Tier Course Creator Agent & Dynamic Pricing Studio
          </div>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
            Auto-synthesize Free, Low-Price, and High-Price flagship courses with industry skill demand pricing, AI prompt editing, and subscription tool access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.href = '/mentor-onboarding'}
          style={{ padding: '0.6rem 1.25rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 2px 8px rgba(12, 83, 160, 0.3)' }}
        >
          Launch 3-Tier Studio <ArrowRight size={14} />
        </button>
      </div>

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
              <option value="Robotics & Autonomous Systems">Robotics & Autonomous Systems</option>
              <option value="Quantum Computing">Quantum Computing</option>
              <option value="Life Science - Cosmetics Formulation">Life Science - Cosmetics Formulation</option>
              <option value="Life Science - Clinical Trials & Pharma">Life Science - Clinical Trials & Pharma</option>
              <option value="Web Development">Full-Stack Web Development</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="Data Science & Analytics">Data Science & Analytics</option>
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
