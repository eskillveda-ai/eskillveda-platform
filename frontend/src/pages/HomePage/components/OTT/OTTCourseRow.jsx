import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OTTCourseCard from './OTTCourseCard';

const OTTCourseRow = ({
  title,
  subtitle,
  courses = [],
  showRank = false,
  enrolledCourseIds = [],
  onSelectPreview,
  onEnroll,
}) => {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!trackRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [courses]);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (!courses || courses.length === 0) return null;

  return (
    <section className="py-6 sm:py-8 w-full" aria-label={title}>
      <div className="container-fluid">
        {/* Row Header & Slider Controls */}
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="flex flex-col gap-1">
            {subtitle && (
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                {subtitle}
              </span>
            )}
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Previous courses"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Next courses"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Slider Track */}
        <div
          ref={trackRef}
          onScroll={checkScroll}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto py-2 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {courses.map((course) => (
            <OTTCourseCard
              key={course.id}
              course={course}
              showRank={showRank}
              isEnrolled={enrolledCourseIds.includes(course.id)}
              onSelectPreview={onSelectPreview}
              onEnroll={onEnroll}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default OTTCourseRow;
