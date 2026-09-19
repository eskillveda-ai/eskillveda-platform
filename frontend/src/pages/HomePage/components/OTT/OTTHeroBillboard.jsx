import React, { useState, useEffect } from 'react';
import { Play, Plus, Info, Star, Volume2, VolumeX, Sparkles, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const featuredShowcase = [
  {
    id: "gen-ai-mastery",
    title: "Generative AI & LLM Engineering Masterclass",
    tagline: "Master Transformer models, LangChain, RAG architectures & fine-tuning with hands-on lab deployments.",
    badge: "eSkillVeda Original • TOP #1 TRENDING",
    bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
    rating: 4.95,
    matchRate: "99% Match",
    duration: "10 Weeks • 48h Masterclass",
    level: "Advanced",
    price: 1999,
    skills: ["LangChain", "Vector Databases", "Llama-3", "Multi-Agent AI", "FastAPI"]
  },
  {
    id: "react-development",
    title: "Full-Stack React 19 & Next.js 15 Masterclass",
    tagline: "Build high-performance web apps, Server Actions, microservices, and AI-powered interfaces from scratch.",
    badge: "eSkillVeda Original • HIGH DEMAND",
    bannerImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80",
    rating: 4.88,
    matchRate: "97% Match",
    duration: "10 Weeks • 45h Masterclass",
    level: "Intermediate",
    price: 1499,
    skills: ["React 19", "Next.js 15", "TypeScript", "Tailwind CSS", "Microservices"]
  },
  {
    id: "devops-docker-kubernetes",
    title: "Cloud DevOps Engineering: Docker, K8s & AWS",
    tagline: "Production-grade cloud infrastructure, automated CI/CD pipelines, Terraform IaC, and Kubernetes orchestration.",
    badge: "eSkillVeda Cloud Lab • CERTIFIED",
    bannerImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80",
    rating: 4.93,
    matchRate: "98% Match",
    duration: "10 Weeks • 40h Masterclass",
    level: "Intermediate to Advanced",
    price: 1799,
    skills: ["Docker", "Kubernetes", "AWS Cloud", "Terraform", "GitHub Actions"]
  }
];

const OTTHeroBillboard = ({ onSelectPreview, onEnroll, enrolledCourseIds = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const current = featuredShowcase[activeIndex];
  const isEnrolled = enrolledCourseIds.includes(current.id);

  // Auto rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredShowcase.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const handleMyList = () => {
    toast.success(`"${current.title}" added to My List!`, {
      icon: '✨',
      style: {
        borderRadius: '10px',
        background: '#0f1624',
        color: '#fff',
        border: '1px solid #fbb03b',
      },
    });
  };

  return (
    <div 
      className="ott-hero-billboard"
      style={{ backgroundImage: `url(${current.bannerImage})` }}
    >
      <div className="ott-hero-backdrop-overlay"></div>

      {/* Hero Main Content */}
      <div className="ott-hero-content">
        {/* Brand Pill with Official Logo */}
        <div className="ott-brand-pill">
          <img 
            src="/logo.png" 
            alt="eSkillVeda Logo" 
            className="ott-brand-logo-icon" 
          />
          <span>{current.badge}</span>
        </div>

        {/* Big Title */}
        <h1 className="ott-hero-title">{current.title}</h1>

        {/* Metadata Chips */}
        <div className="ott-hero-meta">
          <span className="ott-match-badge">{current.matchRate}</span>
          <span className="ott-rating-badge">
            <Star size={16} fill="#fbbf24" /> {current.rating}
          </span>
          <span className="ott-quality-badge">4K ULTRA HD</span>
          <span className="ott-quality-badge">DOLBY 5.1</span>
          <span>{current.duration}</span>
          <span style={{ color: '#fbb03b' }}>{current.level}</span>
        </div>

        {/* Description / Tagline */}
        <p className="ott-hero-description">{current.tagline}</p>

        {/* Call to Action Buttons */}
        <div className="ott-hero-actions">
          <button 
            type="button"
            className="ott-btn-play"
            onClick={() => onEnroll(current)}
          >
            <Play size={20} fill="#080b12" />
            {isEnrolled ? "Continue Learning" : "Start Learning Now"}
          </button>

          <button 
            type="button"
            className="ott-btn-secondary"
            onClick={() => onSelectPreview(current)}
          >
            <Info size={19} />
            More Info & Syllabus
          </button>

          <button 
            type="button"
            className="ott-btn-icon-round"
            onClick={handleMyList}
            title="Add to My List"
          >
            <Plus size={20} />
          </button>

          <button 
            type="button"
            className="ott-btn-icon-round"
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? "Unmute Preview Audio" : "Mute Preview Audio"}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>

        {/* Carousel Slide Indicators */}
        <div className="ott-hero-pagination">
          {featuredShowcase.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`ott-hero-dot ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slide to ${item.title}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OTTHeroBillboard;
