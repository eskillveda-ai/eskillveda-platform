import React from 'react';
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
      title: '1:1 Live Mock & Mentorship',
      description:
        'Book customized resume reviews, technical mock interviews, and career navigation sessions.',
      icon: Calendar,
      badge: '1:1 Sessions',
      onClick: () => navigate('/contact'),
    },
  ];

  return (
    <section className="py-8 sm:py-12 w-full" aria-label="Learning Ecosystem & Community">
      <div className="container-fluid">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Comprehensive Ecosystem
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2 mt-1">
            <ShieldCheck size={22} className="text-[var(--color-accent)]" />
            Premium Learning Experience & Thriving Tech Community
          </h2>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Column 1: Learning Excellence */}
          <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-border-subtle)]">
              <Sparkles size={18} className="text-[var(--color-primary)]" />
              <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                Smart Learning Experience
              </h3>
            </div>

            <div className="space-y-3">
              {learningPillars.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className={cn(
                      'p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]',
                      'transition-all duration-200 cursor-pointer flex items-start gap-4 hover:-translate-y-0.5 shadow-xs',
                      'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
                    )}
                    onClick={item.onClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        item.onClick();
                      }
                    }}
                  >
                    <div className="p-2.5 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] shrink-0 mt-0.5">
                      <IconComponent size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="text-sm font-bold text-[var(--color-text-primary)] m-0 truncate">
                          {item.title}
                        </h4>
                        <Badge variant="ai" size="sm">
                          {item.badge}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: Career & Community */}
          <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-border-subtle)]">
              <Users size={18} className="text-[var(--color-accent)]" />
              <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                Career-First Community
              </h3>
            </div>

            <div className="space-y-3">
              {communityHighlights.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className={cn(
                      'p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] hover:border-[var(--color-accent)]',
                      'transition-all duration-200 cursor-pointer flex items-start gap-4 hover:-translate-y-0.5 shadow-xs',
                      'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
                    )}
                    onClick={item.onClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        item.onClick();
                      }
                    }}
                  >
                    <div className="p-2.5 rounded-[var(--radius-md)] bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                      <IconComponent size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="text-sm font-bold text-[var(--color-text-primary)] m-0 truncate">
                          {item.title}
                        </h4>
                        <Badge variant="pro" size="sm">
                          {item.badge}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CombinedSections;
