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
  onEnroll 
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
      behavior: 'smooth'
    });
  };

  if (!courses || courses.length === 0) return null;

  return (
    <section className="ott-course-section">
      <div className="ott-section-header-row">
        <div className="ott-section-title-wrap">
          {subtitle && <span className="ott-section-subtitle">{subtitle}</span>}
          <h2 className="ott-section-title">{title}</h2>
        </div>

        {/* Row Slider Controls */}
        <div className="ott-row-controls">
          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Slider Track */}
      <div className="ott-slider-container">
        <div 
          className="ott-slider-track" 
          ref={trackRef} 
          onScroll={checkScroll}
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
