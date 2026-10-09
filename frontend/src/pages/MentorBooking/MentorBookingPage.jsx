import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  Star,
  ShieldCheck,
  CreditCard,
  QrCode,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  User,
  Mail,
  Phone,
  Link2,
  Copy,
  ExternalLink,
  Award,
  Zap,
  Check,
  Search,
  Users,
  Linkedin,
  X,
  Briefcase
} from 'lucide-react';
import { mentorData } from '../HomePage/components/mentorData';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Badge } from '../../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';
import './MentorBookingPage.css';

// Available consultation topics with descriptions
const consultationTopics = [
  {
    id: 'system-design',
    title: 'System Design & Architecture',
    desc: 'Scalable backends, microservices, database sharding, high-availability caching',
    icon: '🏗️',
  },
  {
    id: 'tech-mock',
    title: 'Technical Mock Interview',
    desc: 'Live 1:1 coding, algorithmic problem solving & real-time interviewer feedback',
    icon: '💻',
  },
  {
    id: 'ai-ml',
    title: 'AI, LLMs & Generative Systems',
    desc: 'RAG pipelines, vector databases, model fine-tuning & AI project review',
    icon: '🤖',
  },
  {
    id: 'resume-portfolio',
    title: 'Resume & Portfolio Diagnostic',
    desc: 'ATS optimization, project storytelling, impact bullet points & GitHub audit',
    icon: '📄',
  },
  {
    id: 'career-growth',
    title: 'Career Switch & Promotion Strategy',
    desc: 'Salary negotiation, navigating tech roles, transition roadmaps & leadership',
    icon: '🚀',
  },
  {
    id: 'code-review',
    title: 'Custom Project & Code Review',
    desc: 'Deep-dive into your codebase, architecture bottlenecks & refactoring advice',
    icon: '🔍',
  },
];

// Experience level options
const experienceLevels = [
  'College Student / Fresher',
  'Junior Engineer (1-2 yrs)',
  'Mid-Level Engineer (3-5 yrs)',
  'Senior / Lead (5+ yrs)',
];

// Session durations
const durations = [
  { mins: 30, label: '30 Mins', tag: 'Quick Diagnostic', priceOffset: -150 },
  { mins: 45, label: '45 Mins', tag: 'Recommended', priceOffset: 0 },
  { mins: 60, label: '60 Mins', tag: 'Deep Dive & Mock', priceOffset: 350 },
];

// Time slot categories
const slotTimes = {
  morning: ['10:00 AM', '11:00 AM', '11:45 AM'],
  afternoon: ['02:00 PM', '03:30 PM', '04:45 PM'],
  evening: ['06:00 PM', '07:15 PM', '08:30 PM', '09:15 PM'],
};

// 1-Click Smart Goal Presets
const SMART_GOAL_PRESETS = [
  {
    label: '🏗️ Architecture Review',
    title: 'System Architecture & Microservices Scalability Review',
    desc: 'Reviewing our distributed backend architecture, caching strategy with Redis, and containerized deployment flow before scaling.'
  },
  {
    label: '🤖 RAG & AI Pipeline',
    title: 'Enterprise LLM Fine-Tuning & RAG Pipeline Guidance',
    desc: 'Need mentorship on vector embeddings indexing, hybrid search, reducing hallucinations, and evaluating generative AI agent workflows.'
  },
  {
    label: '💼 Mock Interview',
    title: 'Senior Technical Coding & System Design Mock Interview',
    desc: 'Preparing for Tier-1 software engineering interviews. Need realistic 1:1 mock interview practice with live rubric feedback.'
  },
  {
    label: '📄 Resume & Portfolio Audit',
    title: 'ATS Resume Review & GitHub Project Storytelling',
    desc: 'Optimizing my resume for ATS parsers and getting feedback on how to highlight engineering impact for competitive tech roles.'
  },
  {
    label: '🔍 Code & Repo Inspection',
    title: 'Codebase Review & Best Practices Refactoring',
    desc: 'Looking for expert feedback on repository modularity, asynchronous exception handling, and API schema design.'
  }
];

// Generate next 14 days starting tomorrow
const generateUpcomingDays = () => {
  const days = [];
  const today = new Date();
  
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthName = d.toLocaleDateString('en-US', { month: 'short' });
    const dateNum = d.getDate();
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    
    let label = '';
    if (i === 1) label = 'Tomorrow';
    else if (i === 2) label = 'Day After';
    else if (isWeekend) label = 'Weekend';

    days.push({
      dateStr: d.toISOString().split('T')[0],
      dayName,
      monthName,
      dateNum,
      fullDateFormatted: d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }),
      label,
    });
  }
  return days;
};

const MentorBookingPage = () => {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Find mentor from URL param or default
  const initialMentor = useMemo(() => {
    if (mentorId) {
      return mentorData.find((m) => String(m.id) === String(mentorId)) || mentorData[0];
    }
    return mentorData[0];
  }, [mentorId]);

  // View state: 'mentor-list' vs 'questionnaire'
  // If user arrives via specific /book-mentor/:mentorId, open questionnaire directly; otherwise show directory first
  const [currentView, setCurrentView] = useState(mentorId ? 'questionnaire' : 'mentor-list');
  const [selectedMentor, setSelectedMentor] = useState(initialMentor);

  // Profile modal preview state
  const [profilePreviewMentor, setProfilePreviewMentor] = useState(null);

  // Mentor directory search & domain filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState('all');

  // Days list
  const upcomingDays = useMemo(() => generateUpcomingDays(), []);

  // Questionnaire Booking Pipeline Form States
  const [selectedTopic, setSelectedTopic] = useState(consultationTopics[0].id);
  const [selectedDuration, setSelectedDuration] = useState(45);
  const [consultationTitle, setConsultationTitle] = useState('1:1 Technical Career Mentorship & Architecture Guidance');
  const [consultationDescription, setConsultationDescription] = useState('Looking forward to personalized guidance on engineering roadmap, architecture design decisions, and industry mock interview readiness.');
  const [experienceLevel, setExperienceLevel] = useState(experienceLevels[1]);
  const [projectLink, setProjectLink] = useState('');
  
  // Slot selection
  const [selectedDay, setSelectedDay] = useState(upcomingDays[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(slotTimes.morning[0]);

  // Student contact info
  const [studentName, setStudentName] = useState(user?.name || 'Alex Sharma');
  const [studentEmail, setStudentEmail] = useState(user?.email || 'alex.sharma@example.com');
  const [studentPhone, setStudentPhone] = useState('+91 98765 43210');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('student@oksbi');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  // Status & Confirmation
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Stepper Pipeline: 1: Goals & Questionnaire, 2: Duration & Focus, 3: Date & Slots, 4: Checkout & Pay
  const [currentBookingStep, setCurrentBookingStep] = useState(1);

  // Sync user if logged in
  useEffect(() => {
    if (user?.name) setStudentName(user.name);
    if (user?.email) setStudentEmail(user.email);
  }, [user]);

  // If mentorId changes in URL, update mentor
  useEffect(() => {
    if (mentorId) {
      const m = mentorData.find((item) => String(item.id) === String(mentorId));
      if (m) {
        setSelectedMentor(m);
        setCurrentView('questionnaire');
      }
    }
  }, [mentorId]);

  // Filtered Mentors for Directory
  const filteredMentors = useMemo(() => {
    return mentorData.filter((m) => {
      const matchesSearch = 
        !searchQuery.trim() ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchesDomain = true;
      if (selectedDomainFilter === 'ai') {
        matchesDomain = m.skills.some((s) => s.toLowerCase().includes('ai') || s.toLowerCase().includes('llm') || s.toLowerCase().includes('pytorch'));
      } else if (selectedDomainFilter === 'cloud') {
        matchesDomain = m.skills.some((s) => s.toLowerCase().includes('cloud') || s.toLowerCase().includes('docker') || s.toLowerCase().includes('kubernetes'));
      } else if (selectedDomainFilter === 'data') {
        matchesDomain = m.skills.some((s) => s.toLowerCase().includes('analytics') || s.toLowerCase().includes('bigquery') || s.toLowerCase().includes('sql'));
      } else if (selectedDomainFilter === 'fullstack') {
        matchesDomain = m.skills.some((s) => s.toLowerCase().includes('react') || s.toLowerCase().includes('node') || s.toLowerCase().includes('distributed'));
      } else if (selectedDomainFilter === 'bio') {
        matchesDomain = m.skills.some((s) => s.toLowerCase().includes('bio') || s.toLowerCase().includes('biology') || s.toLowerCase().includes('clinical'));
      }

      return matchesSearch && matchesDomain;
    });
  }, [searchQuery, selectedDomainFilter]);

  // Navigation handlers for questionnaire steps - smooth and NEVER gets stuck!
  const handleNextStep = () => {
    if (currentBookingStep === 1) {
      if (!consultationTitle.trim()) {
        setConsultationTitle('1:1 Technical Career Mentorship & Architecture Guidance');
      }
      if (!consultationDescription.trim()) {
        setConsultationDescription('Personalized consultation session to discuss technical projects, roadmaps, and architecture.');
      }
    }
    setCurrentBookingStep((prev) => Math.min(prev + 1, 4));
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setCurrentBookingStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  // Preset Click Handler
  const handleApplyPreset = (preset) => {
    setConsultationTitle(preset.title);
    setConsultationDescription(preset.desc);
    toast.success(`Loaded preset: "${preset.label}"`, { icon: '✨' });
  };

  // Pricing calculation
  const baseFee = selectedMentor.sessionFee || 799;
  const currentDurationObj = durations.find((d) => d.mins === selectedDuration) || durations[1];
  const durationAdjustedFee = Math.max(299, baseFee + currentDurationObj.priceOffset);
  const finalPayable = Math.max(99, durationAdjustedFee - discountAmount);

  // Apply Coupon
  const handleApplyCoupon = (e) => {
    e?.preventDefault();
    if (couponCode.trim().toUpperCase() === 'FIRST100') {
      setDiscountAmount(100);
      toast.success('Applied FIRST100! ₹100 discount applied.', { icon: '🎉' });
    } else if (couponCode.trim().toUpperCase() === 'VEDA50') {
      setDiscountAmount(50);
      toast.success('Applied VEDA50! ₹50 discount applied.', { icon: '🎉' });
    } else {
      toast.error('Invalid coupon code. Try FIRST100 or VEDA50');
    }
  };

  // Select Mentor and Switch View
  const handleSelectMentorForBooking = (mentor) => {
    setSelectedMentor(mentor);
    setCurrentView('questionnaire');
    setCurrentBookingStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Complete Payment & Booking
  const handleConfirmAndPay = (e) => {
    e?.preventDefault();
    setIsProcessing(true);

    const generatedMeetLink = `https://meet.google.com/esk-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`;

    const bookingPayload = {
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      mentorAvatar: selectedMentor.image,
      studentName: studentName.trim() || 'Alex Sharma',
      studentEmail: studentEmail.trim() || 'alex.sharma@example.com',
      studentPhone: studentPhone.trim() || '+91 98765 43210',
      sessionTopic: consultationTitle.trim() || '1:1 Career Consultation',
      sessionAgenda: consultationDescription.trim(),
      sessionDate: selectedDay.fullDateFormatted,
      sessionTime: selectedTimeSlot,
      duration: selectedDuration,
      totalFee: finalPayable,
      meetLink: generatedMeetLink,
      bookedAt: new Date().toISOString()
    };

    setTimeout(() => {
      // Save directly to localStorage so Mentor Dashboard immediately tracks it!
      try {
        const existing = JSON.parse(localStorage.getItem('bookedMentorSessions') || '[]');
        localStorage.setItem('bookedMentorSessions', JSON.stringify([bookingPayload, ...existing]));
      } catch {
        // ignore
      }

      setConfirmedBookingData(bookingPayload);
      setBookingConfirmed(true);
      setIsProcessing(false);
      toast.success(`Booking Confirmed with ${selectedMentor.name}!`, {
        icon: '🎉',
        duration: 5000
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1200);
  };

  const handleCopyLink = () => {
    if (confirmedBookingData?.meetLink) {
      navigator.clipboard.writeText(confirmedBookingData.meetLink);
      toast.success('Google Meet room link copied to clipboard!');
    }
  };

  const handleAddToCalendar = () => {
    const text = encodeURIComponent(`1:1 Consultation with ${confirmedBookingData?.mentorName} on eSkillVeda`);
    const details = encodeURIComponent(
      `Join Google Meet: ${confirmedBookingData?.meetLink}\nTopic: ${confirmedBookingData?.sessionTopic}\nAgenda: ${confirmedBookingData?.sessionAgenda}`
    );
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}`;
    window.open(googleCalUrl, '_blank');
  };

  return (
    <div className="mentor-booking-root">
      
      {/* ══════════════════════════════════════════════════════════════
          VIEW 1: VERIFIED MENTORS DIRECTORY & PROFILE SHOWCASE
         ══════════════════════════════════════════════════════════════ */}
      {currentView === 'mentor-list' && !bookingConfirmed && (
        <div>
          {/* Hero Banner */}
          <div className="mentor-dir-hero">
            <div className="mentor-hero-badge">
              <Sparkles size={14} />
              <span>Verified Industry Council</span>
            </div>
            <h1 className="mentor-hero-title">
              Connect 1:1 with Top Academic & Tech Mentors
            </h1>
            <p className="mentor-hero-desc">
              Browse verified leaders across Generative AI, Cloud Systems, Distributed Architecture, Big Data, and Computational Biology. Select a mentor to configure your custom session goals, pick an available slot, and launch direct Google Meet mentorship.
            </p>

            {/* Domain Filter Pills */}
            <div className="mentor-filters-bar">
              <button
                onClick={() => setSelectedDomainFilter('all')}
                className={`domain-filter-pill ${selectedDomainFilter === 'all' ? 'active' : ''}`}
              >
                All Mentors ({mentorData.length})
              </button>
              <button
                onClick={() => setSelectedDomainFilter('ai')}
                className={`domain-filter-pill ${selectedDomainFilter === 'ai' ? 'active' : ''}`}
              >
                AI & Deep Learning
              </button>
              <button
                onClick={() => setSelectedDomainFilter('cloud')}
                className={`domain-filter-pill ${selectedDomainFilter === 'cloud' ? 'active' : ''}`}
              >
                Cloud & DevOps
              </button>
              <button
                onClick={() => setSelectedDomainFilter('data')}
                className={`domain-filter-pill ${selectedDomainFilter === 'data' ? 'active' : ''}`}
              >
                Big Data & Analytics
              </button>
              <button
                onClick={() => setSelectedDomainFilter('fullstack')}
                className={`domain-filter-pill ${selectedDomainFilter === 'fullstack' ? 'active' : ''}`}
              >
                Full-Stack Architecture
              </button>
              <button
                onClick={() => setSelectedDomainFilter('bio')}
                className={`domain-filter-pill ${selectedDomainFilter === 'bio' ? 'active' : ''}`}
              >
                Life Sciences & Biotech
              </button>
            </div>
          </div>

          {/* Mentors Showcase Grid */}
          <div className="mentors-showcase-grid">
            {filteredMentors.map((mentor) => (
              <div key={mentor.id} className="mentor-profile-card">
                <div>
                  <div className="mentor-card-top">
                    <div className="mentor-photo-frame">
                      <img 
                        src={mentor.image} 
                        alt={mentor.name} 
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
                        }}
                      />
                      <span className="mentor-online-tag" title="Available for 1:1 Booking" />
                    </div>

                    <div className="mentor-card-info">
                      <h3>
                        <span>{mentor.name}</span>
                        <ShieldCheck size={16} color="#0c53a0" />
                      </h3>
                      <p className="mentor-card-role">{mentor.role}</p>
                      <div className="mentor-card-company">{mentor.company}</div>
                      
                      {/* Direct LinkedIn Profile Link */}
                      {mentor.socials?.linkedin && (
                        <a 
                          href={mentor.socials.linkedin} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn-card-linkedin"
                          title={`Open ${mentor.name}'s verified LinkedIn profile`}
                        >
                          <Linkedin size={13} />
                          <span>View Verified LinkedIn Profile</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Rating & Stats Bar */}
                  <div className="mentor-card-stats">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#b45309', fontWeight: 800 }}>
                      <Star size={14} fill="#fcd00f" color="#fcd00f" />
                      <span>{mentor.rating}</span>
                    </div>
                    <div style={{ color: 'var(--color-text-muted)' }}>
                      <strong>{mentor.students}</strong> mentees
                    </div>
                    <div style={{ color: 'var(--color-text-muted)' }}>
                      <strong>{mentor.experience}</strong> exp
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="mentor-card-bio">{mentor.bio}</p>

                  {/* Technical Skills */}
                  <div className="mentor-skills-tags">
                    {mentor.skills.map((skill, idx) => (
                      <span key={idx} className="skill-tag-pill">{skill}</span>
                    ))}
                  </div>
                </div>

                {/* Bottom Fee & Actions */}
                <div className="mentor-card-bottom">
                  <div className="mentor-fee-block">
                    <span className="mentor-fee-label">Consultation Fee</span>
                    <span className="mentor-fee-amount">₹{mentor.sessionFee} <small style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>/ 45m</small></span>
                  </div>

                  <div className="mentor-actions-row">
                    <button
                      type="button"
                      onClick={() => setProfilePreviewMentor(mentor)}
                      className="btn-card-profile"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectMentorForBooking(mentor)}
                      className="btn-card-book"
                    >
                      <span>Book 1:1</span>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          VIEW 2: STEPPED QUESTIONNAIRE & BOOKING PIPELINE
         ══════════════════════════════════════════════════════════════ */}
      {currentView === 'questionnaire' && !bookingConfirmed && (
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
          
          {/* Top Banner: Selected Mentor & Switch Link */}
          <div className="selected-mentor-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
              <div className="mentor-photo-frame" style={{ width: '58px', height: '58px' }}>
                <img 
                  src={selectedMentor.image} 
                  alt={selectedMentor.name} 
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
                  }}
                />
                <span className="mentor-online-tag" />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
                    {selectedMentor.name}
                  </h3>
                  <span style={{ padding: '0.2rem 0.65rem', background: 'rgba(252, 208, 15, 0.2)', color: '#b45309', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 800 }}>
                    ★ {selectedMentor.rating}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', margin: '0.2rem 0 0 0' }}>
                  {selectedMentor.role} • Starting at ₹{selectedMentor.sessionFee}
                </p>
                {selectedMentor.socials?.linkedin && (
                  <a 
                    href={selectedMentor.socials.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-card-linkedin"
                  >
                    <Linkedin size={12} />
                    <span>View Verified LinkedIn Profile</span>
                    <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('mentor-list')}
              className="btn-back-to-mentors"
            >
              <ArrowLeft size={14} />
              <span>Choose Another Mentor</span>
            </button>
          </div>

          {/* Stepped Questionnaire Navigation Bar */}
          <div className="booking-pipeline-stepper">
            {[
              { step: 1, label: '1. Goals & Questionnaire' },
              { step: 2, label: '2. Duration & Focus' },
              { step: 3, label: '3. Date & Slot Picker' },
              { step: 4, label: '4. Checkout & Pay' }
            ].map((st) => {
              const isActive = currentBookingStep === st.step;
              const isDone = currentBookingStep > st.step;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setCurrentBookingStep(st.step)}
                  className={`booking-step-pill ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`}
                >
                  <span className="step-circle">
                    {isDone ? <Check size={13} /> : st.step}
                  </span>
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>

          {/* Stepped Content Body */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '2rem', alignItems: 'start' }}>
            
            {/* Left Column: Active Step Details */}
            <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)' }}>
              
              {/* ── STEP 1: GOALS & QUESTIONNAIRE ──────────────────────── */}
              {currentBookingStep === 1 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', pb: '1rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                        Step 1: Describe Your Learning Goals & Questions
                      </h2>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                        Tell {selectedMentor.name} what specific areas you want to accomplish in your 1:1 session.
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">Step 1 of 4</Badge>
                  </div>

                  {/* 1-Click Smart Presets */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      ⚡ 1-Click Quick Goal Presets
                    </label>
                    <div className="goal-presets-wrap">
                      {SMART_GOAL_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          className="goal-preset-chip"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Goal Headline */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                      Consultation Goal Headline <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={consultationTitle}
                      onChange={(e) => setConsultationTitle(e.target.value)}
                      placeholder="e.g. Senior Full-Stack Architecture Review or RAG System Design"
                      style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                    />
                  </div>

                  {/* Specific Questions / Agenda */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                      Specific Questions / Roadblocks to Discuss <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={consultationDescription}
                      onChange={(e) => setConsultationDescription(e.target.value)}
                      placeholder="Share context on what you are currently building, challenges you're facing, or specific questions you'd like answered..."
                      style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.88rem', resize: 'vertical' }}
                    />
                  </div>

                  {/* Experience Level & Optional Repo */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                        Your Current Experience Level
                      </label>
                      <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.85rem' }}
                      >
                        {experienceLevels.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                        GitHub Repo / Resume URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={projectLink}
                        onChange={(e) => setProjectLink(e.target.value)}
                        placeholder="https://github.com/... or Google Drive"
                        style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.85rem' }}
                      />
                    </div>
                  </div>

                  {/* Next Action Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(12, 83, 160, 0.25)' }}
                    >
                      <span>Continue to Duration & Focus</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 2: DURATION & FOCUS ───────────────────────────── */}
              {currentBookingStep === 2 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', pb: '1rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                        Step 2: Choose Session Duration & Focus Area
                      </h2>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                        Select consultation length and target domain for your 1:1 call.
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">Step 2 of 4</Badge>
                  </div>

                  {/* Duration Selector */}
                  <div style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                      Select Session Duration
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                      {durations.map((d) => {
                        const isSelected = selectedDuration === d.mins;
                        const durationFee = Math.max(299, baseFee + d.priceOffset);
                        return (
                          <div
                            key={d.mins}
                            onClick={() => setSelectedDuration(d.mins)}
                            style={{
                              padding: '1.25rem 1rem',
                              borderRadius: '12px',
                              border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                              background: isSelected ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                              textAlign: 'center',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: isSelected ? '#0c53a0' : 'var(--color-text-primary)' }}>
                              {d.label}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '0.25rem 0 0.5rem 0' }}>
                              {d.tag}
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: 900, color: '#0c53a0' }}>
                              ₹{durationFee}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Consultation Topic Focus */}
                  <div style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                      Primary Consultation Focus Area
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                      {consultationTopics.map((topic) => {
                        const isSelected = selectedTopic === topic.id;
                        return (
                          <div
                            key={topic.id}
                            onClick={() => setSelectedTopic(topic.id)}
                            style={{
                              padding: '1rem',
                              borderRadius: '12px',
                              border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                              background: isSelected ? 'rgba(12, 83, 160, 0.06)' : 'var(--color-bg-canvas)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '0.75rem'
                            }}
                          >
                            <span style={{ fontSize: '1.5rem' }}>{topic.icon}</span>
                            <div>
                              <h4 style={{ fontSize: '0.92rem', fontWeight: 800, margin: '0 0 0.2rem 0' }}>{topic.title}</h4>
                              <p style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', margin: 0 }}>{topic.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigation */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      style={{ padding: '0.75rem 1.25rem', background: 'transparent', border: '1px solid var(--color-border-subtle)', borderRadius: '10px', color: 'var(--color-text-primary)', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ← Previous: Goals
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(12, 83, 160, 0.25)' }}
                    >
                      <span>Continue to Date & Slot</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: DATE & SLOT PICKER ─────────────────────────── */}
              {currentBookingStep === 3 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', pb: '1rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                        Step 3: Pick Available Date & Time Slot
                      </h2>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                        All sessions are conducted in Indian Standard Time (IST) via Google Meet.
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">Step 3 of 4</Badge>
                  </div>

                  {/* Date Selector Row */}
                  <div style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                      Select Date (Upcoming 14 Days)
                    </label>
                    <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                      {upcomingDays.map((d) => {
                        const isSelected = selectedDay.dateStr === d.dateStr;
                        return (
                          <div
                            key={d.dateStr}
                            onClick={() => setSelectedDay(d)}
                            style={{
                              padding: '0.85rem 1rem',
                              borderRadius: '12px',
                              border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                              background: isSelected ? '#0c53a0' : 'var(--color-bg-canvas)',
                              color: isSelected ? '#ffffff' : 'var(--color-text-primary)',
                              textAlign: 'center',
                              minWidth: '78px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              flexShrink: 0
                            }}
                          >
                            <div style={{ fontSize: '0.72rem', opacity: isSelected ? 0.9 : 0.7 }}>{d.dayName}</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 900, margin: '0.2rem 0' }}>{d.dateNum}</div>
                            <div style={{ fontSize: '0.72rem', opacity: isSelected ? 0.9 : 0.7 }}>{d.monthName}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                      Select Available Time Slot ({selectedDay.fullDateFormatted})
                    </label>

                    {/* Morning */}
                    <div style={{ marginBottom: '1rem' }}>
                      <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', fontWeight: 700, display: 'block', marginBottom: '0.4rem' }}>
                        MORNING SLOTS
                      </span>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {slotTimes.morning.map((time) => {
                          const isSelected = selectedTimeSlot === time;
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setSelectedTimeSlot(time)}
                              style={{
                                padding: '0.6rem 1.15rem',
                                borderRadius: '9px',
                                border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                                background: isSelected ? 'rgba(12, 83, 160, 0.12)' : 'var(--color-bg-canvas)',
                                color: isSelected ? '#0c53a0' : 'var(--color-text-primary)',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                              }}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Afternoon */}
                    <div style={{ marginBottom: '1rem' }}>
                      <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', fontWeight: 700, display: 'block', marginBottom: '0.4rem' }}>
                        AFTERNOON SLOTS
                      </span>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {slotTimes.afternoon.map((time) => {
                          const isSelected = selectedTimeSlot === time;
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setSelectedTimeSlot(time)}
                              style={{
                                padding: '0.6rem 1.15rem',
                                borderRadius: '9px',
                                border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                                background: isSelected ? 'rgba(12, 83, 160, 0.12)' : 'var(--color-bg-canvas)',
                                color: isSelected ? '#0c53a0' : 'var(--color-text-primary)',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                              }}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Evening */}
                    <div>
                      <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', fontWeight: 700, display: 'block', marginBottom: '0.4rem' }}>
                        EVENING SLOTS
                      </span>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {slotTimes.evening.map((time) => {
                          const isSelected = selectedTimeSlot === time;
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setSelectedTimeSlot(time)}
                              style={{
                                padding: '0.6rem 1.15rem',
                                borderRadius: '9px',
                                border: isSelected ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                                background: isSelected ? 'rgba(12, 83, 160, 0.12)' : 'var(--color-bg-canvas)',
                                color: isSelected ? '#0c53a0' : 'var(--color-text-primary)',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                              }}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Navigation */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      style={{ padding: '0.75rem 1.25rem', background: 'transparent', border: '1px solid var(--color-border-subtle)', borderRadius: '10px', color: 'var(--color-text-primary)', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ← Previous: Duration
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: 'linear-gradient(135deg, #0c53a0, #0a4484)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(12, 83, 160, 0.25)' }}
                    >
                      <span>Continue to Checkout & Pay</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 4: CHECKOUT & PAY ─────────────────────────────── */}
              {currentBookingStep === 4 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', pb: '1rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <div>
                      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>
                        Step 4: Contact Information & Secure Payment
                      </h2>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                        Review your contact details and complete booking for instant Google Meet calendar invitation.
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs">Step 4 of 4</Badge>
                  </div>

                  {/* Contact Fields */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.88rem' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                        Email Address (for Meet Invite)
                      </label>
                      <input
                        type="email"
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.88rem' }}
                      />
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                        Phone / WhatsApp (for reminder SMS)
                      </label>
                      <input
                        type="tel"
                        value={studentPhone}
                        onChange={(e) => setStudentPhone(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.88rem' }}
                      />
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                      Payment Gateway Method
                    </label>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.85rem', marginBottom: '1rem' }}>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '10px',
                          border: paymentMethod === 'upi' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                          background: paymentMethod === 'upi' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                          color: 'var(--color-text-primary)',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        ⚡ Instant UPI / QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '10px',
                          border: paymentMethod === 'card' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                          background: paymentMethod === 'card' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                          color: 'var(--color-text-primary)',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        💳 Debit / Credit Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('netbanking')}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '10px',
                          border: paymentMethod === 'netbanking' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                          background: paymentMethod === 'netbanking' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                          color: 'var(--color-text-primary)',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        🏛️ NetBanking
                      </button>
                    </div>

                    {paymentMethod === 'upi' && (
                      <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.35rem' }}>Enter UPI ID (VPA)</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. yourname@oksbi or 9876543210@paytm"
                          style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.85rem' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Navigation & Trigger */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      style={{ padding: '0.75rem 1.25rem', background: 'transparent', border: '1px solid var(--color-border-subtle)', borderRadius: '10px', color: 'var(--color-text-primary)', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ← Previous: Slots
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmAndPay}
                      disabled={isProcessing}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 2rem', background: '#22c55e', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 900, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)' }}
                    >
                      {isProcessing ? 'Securing Slot & Launching Room...' : `Pay ₹${finalPayable} & Confirm Slot`}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Live Order Summary */}
            <div style={{ position: 'sticky', top: '90px', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '20px', padding: '1.5rem', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '1.25rem' }}>
                <img 
                  src={selectedMentor.image} 
                  alt={selectedMentor.name} 
                  style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fcd00f' }} 
                />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 0.15rem 0' }}>{selectedMentor.name}</h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', margin: 0 }}>{selectedMentor.company}</p>
                </div>
              </div>

              {/* Summary Items */}
              <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Session Date:</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{selectedDay.fullDateFormatted}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Time Slot:</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{selectedTimeSlot} (IST)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Duration:</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{selectedDuration} Minutes</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Base Fee:</span>
                  <span>₹{durationAdjustedFee}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a' }}>
                  <span>Platform Fee:</span>
                  <span>₹0 (Waived)</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a', fontWeight: 700 }}>
                    <span>Coupon Discount:</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
              </div>

              {/* Coupon Form */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <input
                  type="text"
                  placeholder="Coupon code (FIRST100)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  style={{ flex: 1, padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.78rem' }}
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  style={{ padding: '0.55rem 0.85rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  Apply
                </button>
              </div>

              {/* Final Amount */}
              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Payable</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text-primary)' }}>₹{finalPayable}</div>
                </div>
                <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 800, background: 'rgba(34, 197, 94, 0.1)', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
                  Instant Meet
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          CONFIRMATION VIEW: BOOKED ROOM READY
         ══════════════════════════════════════════════════════════════ */}
      {bookingConfirmed && confirmedBookingData && (
        <div style={{ maxWidth: '720px', margin: '2rem auto', background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.15)', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
            <CheckCircle2 size={36} />
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-text-primary)', margin: '0 0 0.5rem 0' }}>
            1:1 Consultation Confirmed!
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', margin: '0 auto 2rem auto', maxWidth: '520px' }}>
            Your 1:1 consultation session with <strong>{confirmedBookingData.mentorName}</strong> has been secured and synced to the Mentor Studio.
          </p>

          {/* Details summary */}
          <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.5rem', textAlign: 'left', marginBottom: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.88rem' }}>
              <div>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', display: 'block' }}>DATE & TIME</span>
                <strong>{confirmedBookingData.sessionDate} at {confirmedBookingData.sessionTime}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', display: 'block' }}>DURATION & FEE</span>
                <strong>{confirmedBookingData.duration} Mins (₹{confirmedBookingData.totalFee} Paid)</strong>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', display: 'block' }}>SESSION TOPIC</span>
                <strong>{confirmedBookingData.sessionTopic}</strong>
              </div>
            </div>

            {/* Google Meet Link Box */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border-subtle)' }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', display: 'block', marginBottom: '0.4rem' }}>GOOGLE MEET ROOM</span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'var(--color-bg-surface)', padding: '0.65rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border-subtle)' }}>
                <input
                  type="text"
                  readOnly
                  value={confirmedBookingData.meetLink}
                  style={{ flex: 1, background: 'transparent', border: 'none', color: '#0c53a0', fontWeight: 700, fontSize: '0.85rem', outline: 'none' }}
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  style={{ padding: '0.4rem 0.85rem', background: 'rgba(12, 83, 160, 0.1)', color: '#0c53a0', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  Copy
                </button>
                <a
                  href={confirmedBookingData.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '0.4rem 0.85rem', background: '#22c55e', color: '#ffffff', textDecoration: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '0.78rem' }}
                >
                  Join
                </a>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleAddToCalendar}
              style={{ padding: '0.75rem 1.5rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '10px', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}
            >
              Add to Google Calendar
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              style={{ padding: '0.75rem 1.75rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 800, fontSize: '0.88rem', cursor: 'pointer' }}
            >
              Go to My Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setBookingConfirmed(false);
                setCurrentView('mentor-list');
              }}
              style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: 'none', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}
            >
              Book Another Session
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          VIEW PROFILE MODAL
         ══════════════════════════════════════════════════════════════ */}
      {profilePreviewMentor && (
        <div className="mentor-modal-overlay" onClick={() => setProfilePreviewMentor(null)}>
          <div className="mentor-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setProfilePreviewMentor(null)}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div className="mentor-photo-frame" style={{ width: '76px', height: '76px' }}>
                <img 
                  src={profilePreviewMentor.image} 
                  alt={profilePreviewMentor.name}
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
                  }}
                />
                <span className="mentor-online-tag" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.2rem 0', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span>{profilePreviewMentor.name}</span>
                  <ShieldCheck size={18} color="#0c53a0" />
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: 0 }}>
                  {profilePreviewMentor.role}
                </p>
                <div style={{ color: '#0c53a0', fontSize: '0.82rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {profilePreviewMentor.company} • {profilePreviewMentor.experience}
                </div>
              </div>
            </div>

            {/* LinkedIn Link */}
            {profilePreviewMentor.socials?.linkedin && (
              <div style={{ marginBottom: '1.25rem' }}>
                <a
                  href={profilePreviewMentor.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-card-linkedin"
                  style={{ fontSize: '0.85rem' }}
                >
                  <Linkedin size={15} />
                  <span>View Verified LinkedIn Profile</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            )}

            {/* Bio */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.45rem' }}>
                About the Mentor
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {profilePreviewMentor.bio}
              </p>
            </div>

            {/* Consultation Topics */}
            {profilePreviewMentor.consultationTopics && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.65rem' }}>
                  Consultation Topics Covered
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {profilePreviewMentor.consultationTopics.map((top, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: 'var(--color-text-primary)' }}>
                      <Check size={14} color="#16a34a" />
                      <span>{top}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.65rem' }}>
                Specialized Technical Skills
              </h4>
              <div className="mentor-skills-tags">
                {profilePreviewMentor.skills.map((s, idx) => (
                  <span key={idx} className="skill-tag-pill">{s}</span>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border-subtle)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Session Fee</span>
                <div style={{ fontSize: '1.3rem', fontWeight: 900 }}>₹{profilePreviewMentor.sessionFee}</div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfilePreviewMentor(null);
                  handleSelectMentorForBooking(profilePreviewMentor);
                }}
                className="btn-card-book"
                style={{ padding: '0.75rem 1.75rem', fontSize: '0.9rem' }}
              >
                <span>Book 1:1 with {profilePreviewMentor.name.split(' ')[1] || profilePreviewMentor.name}</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorBookingPage;
