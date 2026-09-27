import React, { useState, useEffect } from 'react';
import { Play, Plus, Info, Star, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Button, Badge } from '../../../../components/ui';
import { cn } from '../../../../lib/utils';
import toast from 'react-hot-toast';

const featuredShowcase = [
  {
    id: "gen-ai-mastery",
    title: "Generative AI & LLM Engineering Masterclass",
    tagline: "Master Transformer models, LangChain, RAG architectures & fine-tuning with hands-on lab deployments.",
    badge: "eSkillVeda Original • TOP #1 TRENDING",
    bannerImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&auto=format&fit=crop&q=80",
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

  // Auto rotation every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredShowcase.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const handleMyList = () => {
    toast.success(`"${current.title}" added to My List!`);
  };

  return (
    <div className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex items-center bg-white dark:bg-slate-950 overflow-hidden select-none -mt-15 sm:-mt-16 pt-15 sm:pt-16">
      {/* Dynamic Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out scale-105 opacity-35 dark:opacity-75"
        style={{ backgroundImage: `url(${current.bannerImage})` }}
      />

      {/* Platform Brand Blue Ambient Atmosphere (Expanding from Top-Right diagonally to Bottom-Left) */}
      <div
        className="absolute inset-0 pointer-events-none z-10 transition-all duration-700"
        style={{
          background:
            'radial-gradient(ellipse 100% 85% at 95% 8%, rgba(12, 83, 160, 0.30) 0%, rgba(27, 116, 203, 0.20) 28%, rgba(56, 189, 248, 0.10) 55%, rgba(219, 235, 249, 0.03) 75%, transparent 90%), linear-gradient(225deg, rgba(12, 83, 160, 0.25) 0%, rgba(27, 116, 203, 0.15) 25%, rgba(56, 189, 248, 0.07) 50%, transparent 75%)',
        }}
      />

      {/* Top-Right Soft Diffused Blue Orb */}
      <div
        className="absolute -top-24 -right-24 w-[600px] sm:w-[780px] lg:w-[950px] h-[600px] sm:h-[780px] lg:h-[950px] rounded-full pointer-events-none z-10 transition-all duration-700 opacity-80 dark:opacity-70"
        style={{
          background: 'radial-gradient(circle at 65% 35%, rgba(12, 83, 160, 0.35) 0%, rgba(27, 116, 203, 0.22) 30%, rgba(56, 189, 248, 0.12) 55%, transparent 75%)',
          filter: 'blur(85px)',
        }}
      />
      <div
        className="absolute top-2 right-8 w-72 sm:w-96 h-72 sm:h-96 rounded-full pointer-events-none z-10 transition-all duration-700 opacity-60 dark:opacity-45"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.30) 0%, rgba(12, 83, 160, 0.18) 50%, transparent 75%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Cinematic Vignette Overlays (Softened to let the faded blue aura shine through seamlessly) */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/40 to-transparent dark:from-slate-950 dark:via-slate-950/70 dark:to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/50 to-transparent dark:from-slate-950 dark:via-slate-950/80 dark:to-transparent z-10 pointer-events-none" />

      {/* Main Content Area */}
      <div className="container-fluid relative z-20 py-12 lg:py-20 flex flex-col justify-end max-w-4xl">
        {/* Brand Tag / Badge */}
        <div className="inline-flex items-center gap-2 mb-3">
          <Badge
            variant="gradient"
            size="md"
            className="px-3.5 py-1 text-xs sm:text-[13px] tracking-wider"
          >
            <Sparkles size={14} className="shrink-0 text-[#fcd00f] fill-[#fcd00f]" />
            <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">{current.badge}</span>
          </Badge>
        </div>

        {/* Big Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-xs leading-[1.1] mb-3">
          {current.title}
        </h1>

        {/* Metadata Chips */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-medium mb-4">
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/30">
            {current.matchRate}
          </span>
          <span className="flex items-center gap-1 text-[#fcd00f] font-bold">
            <Star size={15} fill="#fcd00f" />
            {current.rating}
          </span>
          <span className="px-2 py-0.5 rounded text-[11px] bg-[#eff6fc] text-[#0c53a0] dark:bg-white/10 dark:text-white border border-[#bfdcf5] dark:border-white/20 uppercase tracking-wide font-semibold">
            4K Ultra HD
          </span>
          <span className="px-2 py-0.5 rounded text-[11px] bg-[#eff6fc] text-[#0c53a0] dark:bg-white/10 dark:text-white border border-[#bfdcf5] dark:border-white/20 uppercase tracking-wide font-semibold">
            Dolby 5.1
          </span>
          <span className="text-slate-600 dark:text-slate-400 font-semibold">{current.duration}</span>
          <span className="text-[#fcd00f] font-bold">{current.level}</span>
        </div>

        {/* Description / Tagline */}
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl mb-6 font-medium">
          {current.tagline}
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <Button
            size="lg"
            variant="accent"
            onClick={() => onEnroll(current)}
            leftIcon={<Play size={18} className="fill-current" />}
            className="font-bold shadow-md whitespace-nowrap"
          >
            {isEnrolled ? 'Continue Learning' : 'Start Learning Now'}
          </Button>

          <Button
            size="lg"
            variant="primary"
            onClick={() => onSelectPreview(current)}
            leftIcon={<Info size={18} />}
            className="shadow-md whitespace-nowrap"
          >
            More Info & Syllabus
          </Button>

          <button
            type="button"
            onClick={handleMyList}
            className="h-12 w-12 rounded-[var(--radius-lg)] bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-xs dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#0c53a0]"
            title="Add to My List"
            aria-label="Add to My List"
          >
            <Plus size={20} />
          </button>

          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="h-12 w-12 rounded-[var(--radius-lg)] bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-xs dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#0c53a0]"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="flex items-center gap-2">
          {featuredShowcase.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slide to ${item.title}`}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                idx === activeIndex
                  ? 'w-8 bg-[#fcd00f]'
                  : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/30 dark:hover:bg-white/50'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OTTHeroBillboard;
