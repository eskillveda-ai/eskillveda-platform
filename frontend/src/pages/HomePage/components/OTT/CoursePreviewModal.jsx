import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Star, Share2, Check } from 'lucide-react';
import { Modal, Button, Badge } from '../../../../components/ui';
import { cn } from '../../../../lib/utils';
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
    toast.success(`"${course.title}" added to My List!`);
  };

  return (
    <Modal isOpen={Boolean(course)} onClose={onClose} size="xl" showCloseButton={true}>
      {/* Modal Hero Banner */}
      <div
        className="relative w-full h-44 sm:h-52 bg-cover bg-center overflow-hidden shrink-0"
        style={{ backgroundImage: `url(${course.bannerImage || course.thumbnail})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-surface)] via-[var(--color-bg-surface)]/60 to-transparent" />

        <div className="absolute bottom-3 left-6 right-6 z-10 flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-1.5">
            <Badge variant="pro" size="sm">
              {course.badge || 'Masterclass'}
            </Badge>
          </div>

          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white drop-shadow-md m-0 line-clamp-1">
            {course.title}
          </h2>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-200 font-medium">
            <span className="text-emerald-400 font-bold">98% Match</span>
            <span className="flex items-center gap-1 text-amber-400 font-bold">
              <Star size={14} fill="#fcd00f" /> {course.rating}
            </span>
            <span>•</span>
            <span>{course.duration}</span>
            <span>•</span>
            <span className="text-[var(--color-accent)] font-bold">{course.level}</span>
          </div>
        </div>
      </div>

      {/* Modal Hero Quick Action Buttons */}
      <div className="px-6 py-3 border-b border-[var(--color-border-subtle)] flex flex-wrap items-center gap-3 bg-[var(--color-bg-canvas)]/50 shrink-0">
        <Button
          variant="primary"
          onClick={() => {
            navigate(`/roadmap/${course.id}`);
            onClose();
          }}
          leftIcon={<Play size={16} className="fill-current" />}
        >
          Open Visual Roadmap
        </Button>

        {isEnrolled ? (
          <Button
            onClick={() => {
              navigate(`/roadmap/${course.id}`);
              onClose();
            }}
            className="bg-[#0c53a0] text-white hover:bg-[#0a4484] font-bold"
          >
            Resume Masterclass
          </Button>
        ) : (
          <>
            <Button
              onClick={() => {
                navigate(`/checkout/${course.id}?plan=paid`);
                onClose();
              }}
              className="bg-[#fcd00f] text-slate-950 font-bold hover:bg-[#e6bd05] shadow-sm"
            >
              Buy Course ({course.price > 0 ? `₹${course.price}` : '₹0'})
            </Button>

            <Button
              onClick={() => {
                navigate(`/checkout/${course.id}?plan=free`);
                onClose();
              }}
              className="bg-[#10b981] text-white font-extrabold hover:bg-[#059669] shadow-sm"
            >
              Buy for Free (₹0)
            </Button>
          </>
        )}

        <button
          type="button"
          onClick={handleMyList}
          className="h-10 w-10 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          title="Add to My List"
          aria-label="Add to My List"
        >
          <Plus size={18} />
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="h-10 w-10 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          title="Share Course"
          aria-label="Share Course"
        >
          <Share2 size={16} />
        </button>
      </div>

      {/* Modal Content Details */}
      <div className="p-6 overflow-y-auto flex-1 min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left 2 Columns: Description, Skills & Curriculum */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
                Overview
              </h4>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed m-0">
                {course.description}
              </p>
            </div>

            {/* Skills You Will Master */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-2.5">
                Skills You Will Master
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {course.skills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border border-[var(--color-primary)]/20"
                  >
                    <Check size={12} className="shrink-0" />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Curriculum Episodes / Modules */}
            {course.modules && course.modules.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] m-0">
                    Curriculum Episodes ({course.modules.length} Modules)
                  </h4>
                  <span className="text-xs text-[var(--color-text-muted)] font-medium">
                    Certificate Included
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-border-subtle)] rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] overflow-hidden bg-[var(--color-bg-canvas)]">
                  {course.modules.map((mod) => (
                    <div
                      key={mod.episode}
                      className="p-3.5 flex items-center justify-between text-sm hover:bg-[var(--color-bg-surface)] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--color-bg-surface)] text-[var(--color-text-muted)] border border-[var(--color-border-subtle)]">
                          EP {mod.episode}
                        </span>
                        <span className="font-medium text-[var(--color-text-primary)]">
                          {mod.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                        <span>{mod.duration}</span>
                        <Play size={12} className="text-[var(--color-accent)] fill-current" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Instructor & Metadata Panel */}
          <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] space-y-5 h-fit">
            {course.instructor && (
              <div className="text-center">
                <img
                  src={course.instructor.image}
                  alt={course.instructor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[var(--color-accent)] mx-auto mb-3"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
                  }}
                />
                <h4 className="font-bold text-base text-[var(--color-text-primary)] m-0">
                  {course.instructor.name}
                </h4>
                <p className="text-xs font-semibold text-[var(--color-accent)] mt-0.5 mb-1">
                  {course.instructor.role}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] m-0">
                  {course.instructor.company}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Enrolled Students</span>
                <strong className="text-[var(--color-text-primary)]">
                  {course.studentsCount || '10k+'}
                </strong>
              </div>
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Access Type</span>
                <strong className="text-[var(--color-text-primary)]">Lifetime Access</strong>
              </div>
              <div className="flex items-center justify-between text-[var(--color-text-secondary)]">
                <span>Certification</span>
                <strong className="text-[var(--color-accent)]">Verified eSkillVeda</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CoursePreviewModal;
