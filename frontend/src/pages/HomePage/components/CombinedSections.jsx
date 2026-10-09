import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Calendar,
  BookOpen,
  Target,
  Users,
  Award,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { Badge } from '../../../components/ui';
import { cn } from '../../../lib/utils';

const CombinedSections = () => {
  const navigate = useNavigate();

  const learningPillars = [
    {
      title: 'Career-Focused Roadmaps',
      description:
        'Follow curated learning trajectories built with verified industry syllabi and real job requirements.',
      icon: Target,
      badge: 'Job Ready',
      onClick: () => navigate('/courses'),
    },
    {
      title: 'Real-World Capstone Projects',
      description:
        'Build deployable full-stack systems, AI agents, and production architectures with mentor code reviews.',
      icon: BookOpen,
      badge: 'Hands-on',
      onClick: () => navigate('/courses'),
    },
    {
      title: 'Globally Recognized Certificates',
      description:
        'Earn cryptographic, shareable credentials for your LinkedIn profile and resume upon mastery.',
      icon: Award,
      badge: 'Verified',
      onClick: () => navigate('/courses'),
    },
  ];

  const communityHighlights = [
    {
      title: 'Peer-to-Peer Cohort Groups',
      description:
        'Collaborate in real-time study spaces with thousands of active tech learners across India.',
      icon: Users,
      badge: 'Live Community',
      onClick: () => navigate('/community'),
    },
    {
      title: 'Interactive Community Q&A',
      description:
        'Get unblocked 24/7 with peer discussions, mentor feedback threads, and verified solution pins.',
      icon: MessageSquare,
      badge: 'Active 24/7',
      onClick: () => navigate('/community'),
    },
    {
      title: 'Live Technical Mock & Mentorship',
      description:
        'Book customized resume reviews, technical mock interviews, and career navigation sessions with senior mentors.',
      icon: Calendar,
      badge: '1:1 Sessions',
      onClick: () => navigate('/book-mentor'),
    },
  ];

  // Auto-sliding State
  const [learningActiveIdx, setLearningActiveIdx] = useState(0);
  const [communityActiveIdx, setCommunityActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Interval timer for auto-sliding to next item
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setLearningActiveIdx((prev) => (prev + 1) % learningPillars.length);
      setCommunityActiveIdx((prev) => (prev + 1) % communityHighlights.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused, learningPillars.length, communityHighlights.length]);

  return (
    <section className="py-8 sm:py-12 w-full" aria-label="Learning Ecosystem & Community">
      <div className="container-fluid">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Comprehensive Ecosystem
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2 mt-1">
              <ShieldCheck size={22} className="text-[var(--color-accent)]" />
              Premium Learning Experience & Thriving Tech Community
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Interactive slides cycling through our core pillars of hands-on learning and peer engagement.
            </p>
          </div>

          {/* Slider controls & pause indicator */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[var(--color-text-muted)]">
              Auto-Sliding • Next in 3s
            </span>
            <button
              onClick={() => {
                setLearningActiveIdx((prev) => (prev === 0 ? learningPillars.length - 1 : prev - 1));
                setCommunityActiveIdx((prev) => (prev === 0 ? communityHighlights.length - 1 : prev - 1));
              }}
              className="p-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => {
                setLearningActiveIdx((prev) => (prev + 1) % learningPillars.length);
                setCommunityActiveIdx((prev) => (prev + 1) % communityHighlights.length);
              }}
              className="p-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 2-Column Sliding Cards with Auto-Rotation */}
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Column 1: Learning Excellence Slider */}
          <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] space-y-4 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} className="text-[var(--color-primary)]" />
                  <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                    Smart Learning Experience
                  </h3>
                </div>
                {/* Dots indicator */}
                <div className="flex items-center gap-1.5">
                  {learningPillars.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setLearningActiveIdx(i)}
                      className={cn(
                        'h-2 rounded-full transition-all',
                        i === learningActiveIdx
                          ? 'w-6 bg-[var(--color-primary)]'
                          : 'w-2 bg-[var(--color-border-subtle)] hover:bg-[var(--color-text-muted)]'
                      )}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Active Animated Slide Card */}
              <div className="mt-4 transition-all duration-300">
                {(() => {
                  const item = learningPillars[learningActiveIdx];
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={learningActiveIdx}
                      className={cn(
                        'p-5 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-primary)]/40',
                        'transition-all duration-300 cursor-pointer flex items-start gap-4 shadow-sm hover:border-[var(--color-primary)]',
                        'animate-in fade-in slide-in-from-right-4 duration-300'
                      )}
                      onClick={item.onClick}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] shrink-0 mt-0.5">
                        <IconComponent size={22} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <h4 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                            {item.title}
                          </h4>
                          <Badge variant="ai" size="sm">
                            {item.badge}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed m-0 mb-3">
                          {item.description}
                        </p>
                        <span className="text-xs font-semibold text-[var(--color-primary)] flex items-center gap-1">
                          Explore Syllabus <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Carousel navigation thumbnails */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
              {learningPillars.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setLearningActiveIdx(idx)}
                  className={cn(
                    'p-2 rounded-md text-left text-xs font-semibold transition-all border',
                    idx === learningActiveIdx
                      ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]/50'
                      : 'bg-transparent text-[var(--color-text-muted)] border-transparent hover:bg-[var(--color-bg-canvas)]'
                  )}
                >
                  <span className="line-clamp-1">{item.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Career & Community Slider */}
          <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] space-y-4 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-[var(--color-accent)]" />
                  <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                    Career-First Community
                  </h3>
                </div>
                {/* Dots indicator */}
                <div className="flex items-center gap-1.5">
                  {communityHighlights.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCommunityActiveIdx(i)}
                      className={cn(
                        'h-2 rounded-full transition-all',
                        i === communityActiveIdx
                          ? 'w-6 bg-[var(--color-accent)]'
                          : 'w-2 bg-[var(--color-border-subtle)] hover:bg-[var(--color-text-muted)]'
                      )}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Active Animated Slide Card */}
              <div className="mt-4 transition-all duration-300">
                {(() => {
                  const item = communityHighlights[communityActiveIdx];
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={communityActiveIdx}
                      className={cn(
                        'p-5 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-accent)]/40',
                        'transition-all duration-300 cursor-pointer flex items-start gap-4 shadow-sm hover:border-[var(--color-accent)]',
                        'animate-in fade-in slide-in-from-right-4 duration-300'
                      )}
                      onClick={item.onClick}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="p-3 rounded-[var(--radius-md)] bg-amber-500/10 text-amber-500 shrink-0 mt-0.5">
                        <IconComponent size={22} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <h4 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                            {item.title}
                          </h4>
                          <Badge variant="outline" size="sm" className="border-amber-400 text-amber-500 font-semibold">
                            {item.badge}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed m-0 mb-3">
                          {item.description}
                        </p>
                        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          Join Discussion <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Carousel navigation thumbnails */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--color-border-subtle)]">
              {communityHighlights.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setCommunityActiveIdx(idx)}
                  className={cn(
                    'p-2 rounded-md text-left text-xs font-semibold transition-all border',
                    idx === communityActiveIdx
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/50'
                      : 'bg-transparent text-[var(--color-text-muted)] border-transparent hover:bg-[var(--color-bg-canvas)]'
                  )}
                >
                  <span className="line-clamp-1">{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CombinedSections;
