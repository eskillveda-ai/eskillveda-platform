import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, Users, Linkedin, Instagram, Facebook, Twitter, Calendar, CheckCircle } from 'lucide-react';
import { mentorData } from '../mentorData';
import toast from 'react-hot-toast';

const MentorProfileSlider = () => {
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
  }, []);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const handleBookSession = (mentor) => {
    toast.success(`Booking request sent to ${mentor.name}! Our mentor team will contact you.`, {
      icon: '📅',
      style: {
        borderRadius: '10px',
        background: '#0f1624',
        color: '#fff',
        border: '1px solid #fbb03b',
      },
    });
  };

  return (
    <section className="ott-mentors-section">
      <div className="ott-section-header-row" style={{ padding: '0 4%' }}>
        <div className="ott-section-title-wrap">
          <span className="ott-section-subtitle">Top Industry Guidance</span>
          <h2 className="ott-section-title">
            <Users size={24} color="#fbb03b" />
            Learn Directly From World-Class Mentors
          </h2>
        </div>

        {/* Controls */}
        <div className="ott-row-controls">
          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous mentors"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            type="button"
            className="ott-arrow-btn" 
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Next mentors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Mentor Slider Track */}
      <div className="ott-slider-container" style={{ padding: '0 4%' }}>
        <div 
          className="ott-slider-track" 
          ref={trackRef} 
          onScroll={checkScroll}
        >
          {mentorData.map((mentor) => (
            <div key={mentor.id} className="ott-mentor-card">
              {/* Avatar with Glow Ring & Online Status */}
              <div className="ott-mentor-avatar-wrap">
                <img 
                  src={mentor.image} 
                  alt={mentor.name} 
                  className="ott-mentor-avatar"
                  loading="lazy"
                />
                <span className="ott-mentor-online-badge" title="Active Mentor"></span>
              </div>

              {/* Name & Role */}
              <h3 className="ott-mentor-name">{mentor.name}</h3>
              <p className="ott-mentor-role">{mentor.role}</p>

              {/* Stats */}
              <div className="ott-mentor-stats">
                <div className="ott-mentor-stat-item">
                  <Star size={13} fill="#fbbf24" color="#fbbf24" />
                  <span><strong>{mentor.rating || 4.9}</strong></span>
                </div>
                <span>•</span>
                <div className="ott-mentor-stat-item">
                  <Users size={13} color="#94a3b8" />
                  <span>{mentor.students || '2.5k+'} Mentees</span>
                </div>
              </div>

              {/* Specialization Tags */}
              <div className="ott-card-skills" style={{ justifyContent: 'center', marginBottom: '1.2rem' }}>
                {(mentor.skills || ["Mentorship", "Tech Leadership"]).slice(0, 2).map((skill, idx) => (
                  <span key={idx} className="ott-skill-tag" style={{ background: 'rgba(12, 83, 160, 0.3)', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                    {skill}
                  </span>
                ))}
              </div>

              {/* Social Links */}
              <div className="ott-mentor-socials">
                {mentor.socials?.linkedin && (
                  <a href={mentor.socials.linkedin} target="_blank" rel="noopener noreferrer" className="ott-mentor-social-link" title="LinkedIn">
                    <Linkedin size={15} />
                  </a>
                )}
                {mentor.socials?.instagram && (
                  <a href={mentor.socials.instagram} target="_blank" rel="noopener noreferrer" className="ott-mentor-social-link" title="Instagram">
                    <Instagram size={15} />
                  </a>
                )}
                {mentor.socials?.facebook && (
                  <a href={mentor.socials.facebook} target="_blank" rel="noopener noreferrer" className="ott-mentor-social-link" title="Facebook">
                    <Facebook size={15} />
                  </a>
                )}
                {mentor.socials?.twitter && (
                  <a href={mentor.socials.twitter} target="_blank" rel="noopener noreferrer" className="ott-mentor-social-link" title="Twitter">
                    <Twitter size={15} />
                  </a>
                )}
              </div>

              {/* Book Mentorship Button */}
              <button 
                type="button"
                className="ott-mentor-btn-book"
                onClick={() => handleBookSession(mentor)}
              >
                <Calendar size={15} />
                Book 1:1 Mentorship
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MentorProfileSlider;
