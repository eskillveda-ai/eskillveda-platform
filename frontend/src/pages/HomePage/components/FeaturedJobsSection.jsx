import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, DollarSign, Building2, ArrowRight, Clock, Bot, Zap, Shield, Palette } from 'lucide-react';
import { cn } from '../../../lib/utils';

const featuredJobsData = [
  {
    id: 'job-1',
    role: 'Full-Stack GenAI Engineer',
    company: 'Nexus AI Labs',
    icon: Bot,
    iconColor: 'bg-indigo-500/10 text-indigo-500',
    packageRange: '₹18 - ₹28 LPA',
    experience: '1 - 3 yrs',
    location: 'Bengaluru / Remote',
    type: 'Full-Time',
    tags: ['React 19', 'LangChain', 'FastAPI', 'Python'],
    posted: '2 days ago',
    applicantsCount: '48 Applicants',
    badge: 'Hot Job',
  },
  {
    id: 'job-2',
    role: 'Senior Frontend Architect',
    company: 'CloudScale Technologies',
    icon: Zap,
    iconColor: 'bg-amber-500/10 text-amber-500',
    packageRange: '₹22 - ₹34 LPA',
    experience: '3 - 6 yrs',
    location: 'Hyderabad / Hybrid',
    type: 'Full-Time',
    tags: ['Next.js 15', 'TypeScript', 'Tailwind', 'Microfrontends'],
    posted: '1 day ago',
    applicantsCount: '32 Applicants',
    badge: 'Urgent',
  },
  {
    id: 'job-3',
    role: 'DevOps & Kubernetes Engineer',
    company: 'FinStack Global',
    icon: Shield,
    iconColor: 'bg-emerald-500/10 text-emerald-500',
    packageRange: '₹16 - ₹25 LPA',
    experience: '2 - 4 yrs',
    location: 'Pune / Remote',
    type: 'Full-Time',
    tags: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
    posted: 'Just now',
    applicantsCount: '19 Applicants',
    badge: 'Direct Interview',
  },
  {
    id: 'job-4',
    role: 'Product UI/UX Designer',
    company: 'HyperGrowth Media',
    icon: Palette,
    iconColor: 'bg-rose-500/10 text-rose-500',
    packageRange: '₹12 - ₹20 LPA',
    experience: '1 - 3 yrs',
    location: 'Mumbai / Remote',
    type: 'Full-Time',
    tags: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    posted: '3 days ago',
    applicantsCount: '54 Applicants',
    badge: 'Actively Hiring',
  },
];

const FeaturedJobsSection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-6 sm:py-8 w-full" aria-label="Featured Jobs and Hiring Leads">
      <div className="container-fluid">
        {/* Section Header Row */}
        <div className="flex items-end justify-between gap-4 mb-5">
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              <Briefcase size={14} />
              <span>Verified Career Openings</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2">
              <Building2 size={22} className="text-[var(--color-accent)]" />
              Top Tech Roles & Hiring Opportunities
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/hiring-platform')}
            className="text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Hiring Platform</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {featuredJobsData.map((job) => (
            <div
              key={job.id}
              className={cn(
                'relative overflow-hidden rounded-[var(--radius-lg)] p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer select-none',
                'bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:border-[var(--color-primary)] hover:-translate-y-1 hover:shadow-lg',
                'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
              )}
              onClick={() => navigate('/hiring-platform')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/hiring-platform');
                }
              }}
            >
              {/* Glassmorphed Badge — absolute top-right */}
              <span className="absolute -top-0 -right-0 z-10 px-2 py-0.5 rounded-bl-lg rounded-tr-[var(--radius-lg)] text-[9px] font-bold uppercase tracking-wider text-white bg-[#0c53a0]/80 backdrop-blur-md border-b border-l border-white/20 shadow-sm select-none">
                {job.badge}
              </span>

              {/* Top row: Company Logo & Role */}
              <div>
                <div className="flex items-center gap-2.5 mb-3 pr-16">
                  {React.createElement(job.icon, { size: 20, className: "shrink-0" })}
                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] leading-tight m-0 line-clamp-1">
                      {job.role}
                    </h3>
                    <span className="text-xs text-[var(--color-text-muted)] font-medium">
                      {job.company}
                    </span>
                  </div>
                </div>

                {/* Compensation & Meta */}
                <div className="space-y-1.5 my-3 text-xs text-[var(--color-text-secondary)] font-medium">
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                    <DollarSign size={14} />
                    <span>{job.packageRange}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
                    <MapPin size={14} />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
                    <Clock size={14} />
                    <span>{job.experience}</span>
                  </div>
                </div>

                {/* Skills Pills */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {job.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer Apply CTA */}
              <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--color-text-muted)] text-[11px] truncate mr-2">
                  {job.posted}
                </span>
                <div className="inline-flex items-center gap-1 font-bold text-[var(--color-primary)] shrink-0 group-hover:underline">
                  <span>AI Match</span>
                  <ArrowRight size={13} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedJobsSection;
