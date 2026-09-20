import React from 'react';
import { Play, Star, Clock, Info, Check, ShieldCheck } from 'lucide-react';

const OTTCourseCard = ({ 
  course, 
  showRank = false, 
  isEnrolled = false, 
  onSelectPreview, 
  onEnroll 
}) => {
  return (
    <div className={`ott-card-wrapper ${showRank ? 'with-rank' : ''}`}>
      {/* Top 10 Large Rank Number */}
      {showRank && course.rank && (
        <div className="ott-rank-number">
          {course.rank}
        </div>
      )}

      <div 
        className="ott-course-card" 
        onClick={() => onSelectPreview(course)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectPreview(course);
          }
        }}
      >
        {/* Media Thumbnail with Integrated Mentor Profile */}
        <div className="ott-card-media">
          <img 
            src={course.thumbnail} 
            alt={course.title} 
            className="ott-card-thumbnail"
            loading="lazy" 
          />
          <div className="ott-card-gradient"></div>

          {/* Top Badges */}
          <div className="ott-card-top-badges">
            <span className="ott-card-brand-tag">
              <img src="/logo.png" alt="eSkillVeda" style={{ width: '13px', height: '13px', objectFit: 'contain' }} />
              {course.badge || "Masterclass"}
            </span>

            <span className={`ott-price-pill ${course.price > 0 ? 'paid' : 'free'}`}>
              {course.price > 0 ? `₹${course.price}` : 'Free'}
            </span>
          </div>

          {/* Mentor Profile Badge on Thumbnail */}
          {course.instructor && (
            <div className="ott-thumbnail-mentor-pill">
              <img 
                src={course.instructor.image || "/mentors/mentor1.jpg"} 
                alt={course.instructor.name}
                className="ott-thumbnail-mentor-avatar"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";
                }}
              />
              <div className="ott-thumbnail-mentor-meta">
                <span className="ott-thumbnail-mentor-name">{course.instructor.name}</span>
                <span className="ott-thumbnail-mentor-company">{course.instructor.company || "Industry Mentor"}</span>
              </div>
            </div>
          )}

          {/* Hover Play Overlay */}
          <div className="ott-play-overlay">
            <div className="ott-play-circle">
              <Play size={22} fill="#080b12" />
            </div>
          </div>
        </div>

        {/* Content Details */}
        <div className="ott-card-content">
          <h3 className="ott-card-title">{course.title}</h3>

          <div className="ott-card-meta-line">
            <span className="ott-card-rating">
              <Star size={13} fill="#fbbf24" color="#fbbf24" /> {course.rating}
            </span>
            <span>{course.duration ? course.duration.split('•')[0] : '8 Weeks'}</span>
            <span style={{ color: '#fbb03b', fontWeight: '700' }}>{course.level}</span>
          </div>

          {/* Skills Tags */}
          <div className="ott-card-skills">
            {(course.skills || []).slice(0, 3).map((skill, index) => (
              <span key={index} className="ott-skill-tag">
                {skill}
              </span>
            ))}
          </div>

          {/* Action Footer */}
          <div className="ott-card-footer" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button"
              className="ott-card-btn-action primary"
              onClick={() => onEnroll(course)}
            >
              {isEnrolled ? (
                <>
                  <Check size={14} /> Continue
                </>
              ) : course.price > 0 ? (
                `Enroll ₹${course.price}`
              ) : (
                'Start Free'
              )}
            </button>

            <button 
              type="button"
              className="ott-card-btn-action secondary"
              onClick={() => onSelectPreview(course)}
              title="View Syllabus & Details"
            >
              <Info size={14} /> Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTTCourseCard;
