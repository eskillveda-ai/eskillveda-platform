import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Play, Check, Plus, Star, Clock, Users, BookOpen, Share2, Award } from 'lucide-react';
import toast from 'react-hot-toast';

const CoursePreviewModal = ({ course, onClose, isEnrolled, onEnroll }) => {
  const navigate = useNavigate();

  if (!course) return null;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin + `/roadmap/${course.id}`);
      toast.success('Course link copied to clipboard!');
    } else {
      toast.success('Course: ' + course.title);
    }
  };

  const handleMyList = () => {
    toast.success(`"${course.title}" added to My List!`, {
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
    <div className="ott-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="ott-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="ott-modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {/* Modal Hero Preview */}
        <div 
          className="ott-modal-hero" 
          style={{ backgroundImage: `url(${course.bannerImage || course.thumbnail})` }}
        >
          <div className="ott-modal-hero-overlay"></div>
          <div className="ott-modal-hero-content">
            <div className="ott-brand-pill">
              <img src="/logo.png" alt="eSkillVeda" className="ott-brand-logo-icon" />
              <span>{course.badge || "eSkillVeda Masterclass"}</span>
            </div>
            <h2 className="ott-modal-title">{course.title}</h2>
            
            <div className="ott-hero-meta">
              <span className="ott-match-badge">98% Match</span>
              <span className="ott-rating-badge">
                <Star size={16} fill="#fbbf24" /> {course.rating} ({course.reviewsCount || 850}+ reviews)
              </span>
              <span className="ott-quality-badge">4K ULTRA HD</span>
              <span>{course.duration}</span>
              <span className="ott-quality-badge">{course.level}</span>
            </div>

            <div className="ott-hero-actions">
              <button 
                className="ott-btn-play"
                onClick={() => {
                  navigate(`/roadmap/${course.id}`);
                  onClose();
                }}
              >
                🗺️ Open Visual Roadmap
              </button>

              <button 
                className="ott-btn-play"
                style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}
                onClick={() => {
                  onEnroll(course);
                  onClose();
                }}
              >
                <Play size={18} fill="#fff" />
                {isEnrolled ? "Resume Masterclass" : course.price > 0 ? `Enroll for ₹${course.price}` : "Watch Masterclass"}
              </button>

              <button className="ott-btn-icon-round" onClick={handleMyList} title="Add to My List">
                <Plus size={20} />
              </button>

              <button className="ott-btn-icon-round" onClick={handleShare} title="Share Course">
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Body Info */}
        <div className="ott-modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }}>
            <div>
              <p className="ott-modal-description">{course.description}</p>

              {/* Skills covered */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Skills You Will Master
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {course.skills?.map((skill, idx) => (
                    <span key={idx} className="ott-skill-tag" style={{ padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}>
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Curriculum Episodes / Modules */}
              {course.modules && course.modules.length > 0 && (
                <div className="ott-modal-modules-section">
                  <div className="ott-modal-modules-title">
                    <span>Curriculum Episodes ({course.modules.length} Modules)</span>
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>
                      Certificate Included
                    </span>
                  </div>

                  <div className="ott-modules-list">
                    {course.modules.map((mod) => (
                      <div key={mod.episode} className="ott-module-item">
                        <div className="ott-module-left">
                          <span className="ott-module-index">EP {mod.episode}</span>
                          <span className="ott-module-name">{mod.title}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span className="ott-module-duration">{mod.duration}</span>
                          <Play size={14} color="#fbb03b" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Instructor & Details */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              {course.instructor && (
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                  <img 
                    src={course.instructor.image} 
                    alt={course.instructor.name}
                    style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbb03b', margin: '0 auto 0.75rem auto' }} 
                  />
                  <h4 style={{ color: '#fff', fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.2rem' }}>
                    {course.instructor.name}
                  </h4>
                  <p style={{ color: '#fbb03b', fontSize: '0.82rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                    {course.instructor.role}
                  </p>
                  <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{course.instructor.company}</p>
                </div>
              )}

              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span style={{ color: '#94a3b8' }}>Enrolled Students</span>
                  <strong>{course.studentsCount || '10k+'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span style={{ color: '#94a3b8' }}>Access Type</span>
                  <strong>Lifetime Access</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span style={{ color: '#94a3b8' }}>Certification</span>
                  <strong style={{ color: '#fbb03b' }}>Verified eSkillVeda</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePreviewModal;
