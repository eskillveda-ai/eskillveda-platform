import React from 'react';
import { Play, Star, Check, Info } from 'lucide-react';
import { Button } from '../../../../components/ui';
import { cn } from '../../../../lib/utils';

const OTTCourseCard = ({
  course,
  showRank = false,
  isEnrolled = false,
  onSelectPreview,
  onEnroll,
}) => {
  return (
    <div className={cn('relative flex items-center shrink-0 select-none group', showRank && 'pl-8')}>
      {/* Top 10 Large Rank Number (Netflix / OTT style) */}
      {showRank && course.rank && (
        <span className="absolute -left-2 bottom-4 text-7xl sm:text-8xl font-black italic tracking-tighter text-slate-400/40 dark:text-slate-600/40 select-none pointer-events-none z-0">
          {course.rank}
        </span>
      )}

      {/* Main Course Card */}
      <div
        onClick={() => onSelectPreview(course)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectPreview(course);
          }
        }}
        className={cn(
          'relative z-10 w-[270px] sm:w-[300px] md:w-[320px] rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] overflow-hidden shadow-xs',
          'transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-[var(--color-primary)] cursor-pointer text-left flex flex-col',
          'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
        )}
      >
        {/* Media Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Top-Left Origin Badge */}
          <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/70 text-white backdrop-blur-md border border-white/15 uppercase tracking-wide shadow-xs select-none">
            <img src="/logo.png" alt="Logo" className="w-2.5 h-2.5 object-contain" />
            <span>{course.badge || 'Masterclass'}</span>
          </span>

          {/* Glassmorphed Amount / Free Badge — attached flush to top-right corner */}
          <span
            className={cn(
              'absolute -top-0 -right-0 z-10 px-2.5 py-0.5 rounded-bl-lg text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md border-b border-l shadow-sm select-none',
              course.price > 0
                ? 'bg-[#fcd00f]/95 text-slate-950 border-amber-400/40'
                : 'bg-emerald-600/90 text-white border-emerald-400/30'
            )}
          >
            {course.price > 0 ? `₹${course.price}` : 'Free'}
          </span>

          {/* Mentor Profile Pill */}
          {course.instructor && (
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-2 px-2 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-white/10 z-10">
              <img
                src={course.instructor.image || '/mentors/mentor1.jpg'}
                alt={course.instructor.name}
                className="w-5 h-5 rounded-full object-cover shrink-0"
                onError={(e) => {
                  e.currentTarget.src =
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
                }}
              />
              <span className="text-[11px] font-semibold text-white truncate">
                {course.instructor.name}
              </span>
              <span className="text-[10px] text-slate-300 ml-auto shrink-0 truncate">
                {course.instructor.company || 'Industry Mentor'}
              </span>
            </div>
          )}

          {/* Hover Play Overlay */}
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
              <Play size={20} className="fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card Content Details */}
        <div className="p-4 flex flex-col gap-2.5 flex-1">
          <h3 className="font-bold text-sm sm:text-base text-[var(--color-text-primary)] line-clamp-1 m-0">
            {course.title}
          </h3>

          <div className="flex items-center gap-2.5 text-xs text-[var(--color-text-muted)] font-medium">
            <span className="flex items-center gap-1 text-[#fcd00f] font-bold">
              <Star size={13} fill="#fcd00f" />
              {course.rating}
            </span>
            <span>•</span>
            <span>{course.duration ? course.duration.split('•')[0] : '8 Weeks'}</span>
            <span>•</span>
            <span className="text-[var(--color-accent)] font-bold">{course.level}</span>
          </div>

          {/* Skills Tags */}
          <div className="flex flex-wrap gap-1 mt-0.5">
            {(course.skills || []).slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
              >
                {skill}
              </span>
            ))}
          </div>

          {/* Action Footer */}
          <div
            className="pt-3 border-t border-[var(--color-border-subtle)] mt-auto flex items-center justify-between gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              size="sm"
              variant={isEnrolled ? 'secondary' : 'primary'}
              onClick={() => onEnroll(course)}
              className="flex-1"
              leftIcon={isEnrolled ? <Check size={14} /> : undefined}
            >
              {isEnrolled ? 'Continue' : course.price > 0 ? `Enroll ₹${course.price}` : 'Start Free'}
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => onSelectPreview(course)}
              title="View Syllabus & Details"
            >
              <Info size={14} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTTCourseCard;
