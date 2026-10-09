import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Users,
  Linkedin,
  Instagram,
  Facebook,
  Twitter,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Video
} from 'lucide-react';
import { mentorData } from '../mentorData';
import { Button } from '../../../../components/ui';
import { cn } from '../../../../lib/utils';

const MentorProfileSlider = () => {
  const navigate = useNavigate();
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
      behavior: 'smooth',
    });
  };

  const handleBookSession = (mentor) => {
    navigate(`/book-mentor/${mentor.id}`);
  };

  return (
    <section className="py-6 sm:py-8 w-full" aria-label="Book 1:1 with Mentor Slider">
      <div className="container-fluid">
        {/* Section Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)] flex items-center gap-1.5">
              <Sparkles size={13} />
              Top Industry Guidance • Verified Academic Council
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2">
              <Users size={22} className="text-[var(--color-accent)]" />
              Book 1:1 with World-Class Mentors
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              Personalized mock interviews, architecture reviews, portfolio audits & tech leadership coaching.
            </p>
          </div>

          {/* Action and Scroll Controls */}
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/book-mentor')}
              className="text-xs hidden md:inline-flex"
              rightIcon={<ArrowRight size={13} />}
            >
              All Mentors & Slots
            </Button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                onClick={() => handleScroll('left')}
                disabled={!canScrollLeft}
                aria-label="Previous mentors"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                onClick={() => handleScroll('right')}
                disabled={!canScrollRight}
                aria-label="Next mentors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Mentor Slider Track */}
        <div
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto py-2 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          ref={trackRef}
          onScroll={checkScroll}
        >
          {mentorData.map((mentor) => (
            <div
              key={mentor.id}
              className={cn(
                'w-[250px] sm:w-[270px] md:w-[290px] shrink-0 rounded-[var(--radius-xl)] p-5 flex flex-col items-center text-center transition-all duration-200 select-none group',
                'bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:border-[var(--color-primary)] hover:-translate-y-1 hover:shadow-xl'
              )}
            >
              {/* Avatar with Ring & Online Status */}
              <div className="relative mb-3">
                <img
                  src={mentor.image}
                  alt={mentor.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[var(--color-primary)] p-0.5 group-hover:scale-105 transition-transform"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
                  }}
                />
                <span
                  className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--color-bg-surface)]"
                  title="Slots Available"
                />
              </div>

              {/* Company / Category Pill */}
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)] bg-[var(--color-primary-subtle)] px-2 py-0.5 rounded-full mb-1">
                {mentor.company || 'eSkillVeda Mentor'}
              </span>

              {/* Name & Role */}
              <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0 line-clamp-1 group-hover:text-[var(--color-primary)] transition-colors">
                {mentor.name}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5 mb-2 line-clamp-1">
                {mentor.role}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] font-medium mb-3">
                <div className="flex items-center gap-1 text-[#fcd00f] font-bold">
                  <Star size={13} fill="#fcd00f" />
                  <span>{mentor.rating || 4.9}</span>
                </div>
                <span>•</span>
                <span className="text-[var(--color-text-muted)]">
                  {mentor.students || '2.5k+'} Mentees
                </span>
                <span>•</span>
                <span className="text-[var(--color-text-muted)]">
                  {mentor.experience || '8+ Yrs'}
                </span>
              </div>

              {/* Fee Pill */}
              <div className="mb-3 px-3 py-1 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs font-bold text-[var(--color-accent)]">
                ₹{mentor.sessionFee || 799} <span className="text-[10px] font-normal text-[var(--color-text-muted)]">/ 45m Session</span>
              </div>

              {/* Specialization Tags */}
              <div className="flex flex-wrap gap-1 justify-center mb-4">
                {(mentor.skills || ['Mentorship', 'Tech Leadership']).slice(0, 2).map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-2 mb-4 mt-auto">
                {mentor.socials?.linkedin && (
                  <a
                    href={mentor.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 w-7 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                    title="LinkedIn"
                  >
                    <Linkedin size={13} />
                  </a>
                )}
                {mentor.socials?.instagram && (
                  <a
                    href={mentor.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 w-7 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                    title="Instagram"
                  >
                    <Instagram size={13} />
                  </a>
                )}
                {mentor.socials?.facebook && (
                  <a
                    href={mentor.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 w-7 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                    title="Facebook"
                  >
                    <Facebook size={13} />
                  </a>
                )}
                {mentor.socials?.twitter && (
                  <a
                    href={mentor.socials.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 w-7 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                    title="Twitter"
                  >
                    <Twitter size={13} />
                  </a>
                )}
              </div>

              {/* Book Mentorship Button */}
              <Button
                size="sm"
                className="w-full font-bold shadow-sm"
                onClick={() => handleBookSession(mentor)}
                leftIcon={<Calendar size={14} />}
              >
                Book 1:1 Call
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MentorProfileSlider;
