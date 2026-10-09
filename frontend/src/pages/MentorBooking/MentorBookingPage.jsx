import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  Star,
  ShieldCheck,
  CreditCard,
  QrCode,
  Building2,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  User,
  Mail,
  Phone,
  FileText,
  Link2,
  Copy,
  ExternalLink,
  Award,
  Zap,
  Tag,
  Check,
  AlertCircle,
  HelpCircle,
  Briefcase,
  Users,
  Linkedin
} from 'lucide-react';
import { mentorData } from '../HomePage/components/mentorData';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Badge } from '../../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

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

  // Find selected mentor or fallback to first mentor
  const selectedMentor = useMemo(() => {
    if (mentorId) {
      const found = mentorData.find((m) => String(m.id) === String(mentorId));
      if (found) return found;
    }
    return mentorData[0];
  }, [mentorId]);

  // Upcoming days list
  const upcomingDays = useMemo(() => generateUpcomingDays(), []);

  // Form State
  const [selectedTopic, setSelectedTopic] = useState(consultationTopics[0].id);
  const [selectedDuration, setSelectedDuration] = useState(45);
  const [consultationTitle, setConsultationTitle] = useState('');
  const [consultationDescription, setConsultationDescription] = useState('');
  const [experienceLevel, setExperienceLevel] = useState(experienceLevels[0]);
  const [projectLink, setProjectLink] = useState('');
  
  // Slot selection
  const [selectedDay, setSelectedDay] = useState(upcomingDays[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(slotTimes.morning[0]);

  // Student contact info
  const [studentName, setStudentName] = useState(user?.name || '');
  const [studentEmail, setStudentEmail] = useState(user?.email || '');
  const [studentPhone, setStudentPhone] = useState('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState(user?.name || '');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Status & Confirmation
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Pipeline Step State (1: Topic & Duration, 2: Description & Goals, 3: Slot Picker, 4: Contact & Checkout)
  const [currentBookingStep, setCurrentBookingStep] = useState(1);

  // Sync user info if user logs in or profile changes
  useEffect(() => {
    if (user?.name && !studentName) setStudentName(user.name);
    if (user?.email && !studentEmail) setStudentEmail(user.email);
  }, [user]);

  // Step Validation & Navigation
  const validateStep = (stepNumber) => {
    if (stepNumber === 1) {
      if (!selectedTopic) {
        toast.error('Please select a consultation focus');
        return false;
      }
      return true;
    }
    if (stepNumber === 2) {
      if (!consultationTitle.trim()) {
        toast.error('Please enter your consultation goal or headline');
        return false;
      }
      if (!consultationDescription.trim() || consultationDescription.trim().length < 10) {
        toast.error('Please provide at least a brief description of what you want to cover');
        return false;
      }
      return true;
    }
    if (stepNumber === 3) {
      if (!selectedDay || !selectedTimeSlot) {
        toast.error('Please select an available date and time slot');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentBookingStep)) {
      setCurrentBookingStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setCurrentBookingStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // Calculate pricing
  const baseFee = selectedMentor.sessionFee || 799;
  const currentDurationObj = durations.find((d) => d.mins === selectedDuration) || durations[1];
  const durationAdjustedFee = Math.max(299, baseFee + currentDurationObj.priceOffset);
  const platformFee = 0; // Waived! (Normally ₹99)
  const finalPayable = Math.max(99, durationAdjustedFee - discountAmount);

  // Handle Coupon Apply
  const handleApplyCoupon = (e) => {
    e?.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      toast.error('Please enter a coupon code');
      return;
    }

    if (code === 'FIRSTCALL' || code === 'FIRST150') {
      const discount = 150;
      setDiscountAmount(discount);
      setCouponApplied(true);
      toast.success(`Coupon "${code}" applied! ₹${discount} discount saved.`);
    } else if (code === 'MENTOR50' || code === 'ESKILL50') {
      const discount = Math.round(durationAdjustedFee * 0.5);
      setDiscountAmount(discount);
      setCouponApplied(true);
      toast.success(`Coupon "${code}" applied! 50% discount (₹${discount}) saved.`);
    } else if (code === 'STUDENT' || code === 'ESKILL100') {
      const discount = 100;
      setDiscountAmount(discount);
      setCouponApplied(true);
      toast.success(`Coupon "${code}" applied! ₹${discount} discount saved.`);
    } else {
      toast.error('Invalid coupon code. Try "FIRSTCALL" or "STUDENT"');
    }
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(false);
    setDiscountAmount(0);
    setCouponCode('');
    toast('Coupon removed', { icon: 'ℹ️' });
  };

  // Switch Mentor
  const handleSelectMentor = (mentor) => {
    navigate(`/book-mentor/${mentor.id}`);
  };

  // Submit Booking & Process Payment
  const handleConfirmAndPay = (e) => {
    e.preventDefault();

    if (!consultationTitle.trim()) {
      toast.error('Please provide a brief title or focus for your consultation');
      return;
    }

    if (!consultationDescription.trim()) {
      toast.error('Please describe what you want to cover with the mentor');
      return;
    }

    if (!studentName.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    if (!studentEmail.trim() || !studentEmail.includes('@')) {
      toast.error('Please enter a valid email to receive the meeting invite');
      return;
    }

    if (!studentPhone.trim() || studentPhone.length < 10) {
      toast.error('Please enter a valid 10-digit WhatsApp/Phone number for session reminders');
      return;
    }

    if (paymentMethod === 'upi' && !upiId.trim()) {
      toast.error('Please enter your UPI ID or choose QR code scan');
      return;
    }

    if (paymentMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 16) {
        toast.error('Please enter a valid 16-digit card number');
        return;
      }
      if (!cardExpiry.trim()) {
        toast.error('Please enter card expiry (MM/YY)');
        return;
      }
      if (!cardCvv.trim() || cardCvv.length < 3) {
        toast.error('Please enter a valid CVV');
        return;
      }
    }

    setIsProcessing(true);

    // Simulate secure payment gateway transaction
    setTimeout(() => {
      setIsProcessing(false);
      const bookingId = `ESK-MNTR-${Math.floor(100000 + Math.random() * 900000)}`;
      const meetLink = `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`;
      
      const newBooking = {
        bookingId,
        mentor: {
          id: selectedMentor.id,
          name: selectedMentor.name,
          role: selectedMentor.role,
          company: selectedMentor.company,
          image: selectedMentor.image,
        },
        topic: consultationTopics.find((t) => t.id === selectedTopic)?.title || selectedTopic,
        title: consultationTitle,
        description: consultationDescription,
        experienceLevel,
        projectLink,
        date: selectedDay.fullDateFormatted,
        time: selectedTimeSlot,
        duration: `${selectedDuration} Minutes`,
        student: {
          name: studentName,
          email: studentEmail,
          phone: studentPhone,
        },
        payment: {
          amount: finalPayable,
          method: paymentMethod.toUpperCase(),
          status: 'SUCCESS',
          paidAt: new Date().toISOString(),
        },
        meetLink,
      };

      // Save to localStorage so student can view it in Dashboard/Profile
      try {
        const existing = JSON.parse(localStorage.getItem('bookedMentorSessions') || '[]');
        localStorage.setItem('bookedMentorSessions', JSON.stringify([newBooking, ...existing]));
      } catch (err) {
        console.error('Error saving booked mentor session:', err);
      }

      setConfirmedBookingData(newBooking);
      setBookingConfirmed(true);
      toast.success('Consultation slot confirmed successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1600);
  };

  // Copy Google Meet link
  const handleCopyLink = () => {
    if (confirmedBookingData?.meetLink) {
      navigator.clipboard.writeText(confirmedBookingData.meetLink);
      toast.success('Google Meet link copied to clipboard!');
    }
  };

  // Add to Calendar format helper
  const handleAddToCalendar = () => {
    if (!confirmedBookingData) return;
    const title = encodeURIComponent(`1:1 Mentorship: ${confirmedBookingData.mentor.name} & ${confirmedBookingData.student.name}`);
    const details = encodeURIComponent(`Session Topic: ${confirmedBookingData.title}\nGoogle Meet Link: ${confirmedBookingData.meetLink}\nMentor: ${confirmedBookingData.mentor.name} (${confirmedBookingData.mentor.role})`);
    const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${encodeURIComponent(confirmedBookingData.meetLink)}`;
    window.open(gCalUrl, '_blank');
  };

  return (
    <div className="relative min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200 py-8 px-4 sm:px-6 lg:px-8">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] rounded-full bg-[var(--color-primary)]/8 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-[450px] h-[450px] rounded-full bg-[var(--color-accent)]/8 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]">
            <ShieldCheck size={14} className="text-emerald-500" />
            Verified 1:1 Live Video Consultation
          </div>
        </div>

        {/* ============================================================== */}
        {/* SUCCESS CONFIRMATION VIEW                                     */}
        {/* ============================================================== */}
        {bookingConfirmed && confirmedBookingData ? (
          <div className="max-w-3xl mx-auto my-8 p-6 sm:p-10 rounded-[var(--radius-2xl)] bg-[var(--color-bg-surface)] border border-emerald-500/30 shadow-2xl animate-in fade-in duration-300">
            {/* Header with celebration */}
            <div className="text-center space-y-3 pb-8 border-b border-[var(--color-border-subtle)]">
              <div className="inline-flex items-center justify-center w-18 h-18 rounded-full bg-emerald-500/15 text-emerald-500 mb-2">
                <CheckCircle2 size={44} className="animate-bounce" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Booking Confirmed & Slot Reserved
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)]">
                You're All Set for Your 1:1 Consultation!
              </h1>
              <p className="text-sm text-[var(--color-text-muted)] max-w-lg mx-auto">
                A calendar invite and meeting pass have been sent to <span className="font-semibold text-[var(--color-text-primary)]">{confirmedBookingData.student.email}</span>.
              </p>
              <div className="inline-block mt-2 px-4 py-1.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs font-mono font-semibold text-[var(--color-text-secondary)]">
                Booking Reference: <span className="text-[var(--color-primary)] font-bold">{confirmedBookingData.bookingId}</span>
              </div>
            </div>

            {/* Session Card Info */}
            <div className="py-8 space-y-6">
              {/* Mentor Highlight */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-[var(--radius-xl)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">
                <img
                  src={confirmedBookingData.mentor.image}
                  alt={confirmedBookingData.mentor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[var(--color-primary)]"
                />
                <div className="flex-1 text-center sm:text-left">
                  <span className="text-xs font-semibold text-[var(--color-primary)] uppercase">Your Mentor</span>
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">{confirmedBookingData.mentor.name}</h3>
                  <p className="text-xs text-[var(--color-text-muted)]">{confirmedBookingData.mentor.role} • {confirmedBookingData.mentor.company}</p>
                </div>
                <div className="text-center sm:text-right px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
                  <div className="text-xs text-[var(--color-text-muted)]">Amount Paid</div>
                  <div className="text-base font-bold text-emerald-500">₹{confirmedBookingData.payment.amount}</div>
                </div>
              </div>

              {/* Slot Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-center">
                  <Calendar size={20} className="mx-auto mb-2 text-[var(--color-primary)]" />
                  <div className="text-xs text-[var(--color-text-muted)]">Scheduled Date</div>
                  <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">{confirmedBookingData.date}</div>
                </div>
                <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-center">
                  <Clock size={20} className="mx-auto mb-2 text-[var(--color-accent)]" />
                  <div className="text-xs text-[var(--color-text-muted)]">Time Slot (IST)</div>
                  <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">{confirmedBookingData.time}</div>
                </div>
                <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-center">
                  <Video size={20} className="mx-auto mb-2 text-sky-500" />
                  <div className="text-xs text-[var(--color-text-muted)]">Call Duration</div>
                  <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">{confirmedBookingData.duration}</div>
                </div>
              </div>

              {/* Consultation Agenda Summary */}
              <div className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  <FileText size={14} />
                  Consultation Agenda & Goals
                </div>
                <h4 className="text-base font-bold text-[var(--color-text-primary)]">
                  {confirmedBookingData.title}
                </h4>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {confirmedBookingData.description}
                </p>
                {confirmedBookingData.projectLink && (
                  <div className="pt-2 flex items-center gap-1.5 text-xs text-[var(--color-primary)]">
                    <Link2 size={13} />
                    <span className="font-medium">Attached Link:</span>
                    <a href={confirmedBookingData.projectLink} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-xs">
                      {confirmedBookingData.projectLink}
                    </a>
                  </div>
                )}
              </div>

              {/* Video Meet Room Box */}
              <div className="p-5 rounded-[var(--radius-xl)] bg-sky-500/10 border border-sky-500/25 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Video size={18} className="text-sky-500" />
                    <span className="text-sm font-bold text-[var(--color-text-primary)]">Google Meet Video Room</span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                    Room Ready
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-[var(--color-bg-surface)] p-2.5 rounded-lg border border-[var(--color-border-subtle)]">
                  <input
                    type="text"
                    readOnly
                    value={confirmedBookingData.meetLink}
                    className="flex-1 bg-transparent text-xs text-[var(--color-text-primary)] font-mono outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-1 rounded bg-[var(--color-primary-subtle)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-colors text-xs font-semibold flex items-center gap-1"
                  >
                    <Copy size={13} />
                    Copy
                  </button>
                  <a
                    href={confirmedBookingData.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded bg-sky-500 text-white hover:bg-sky-600 transition-colors text-xs font-semibold flex items-center gap-1"
                  >
                    <ExternalLink size={13} />
                    Join
                  </a>
                </div>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  • Please join the Google Meet 2 minutes prior to your scheduled time with your microphone and webcam enabled.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3">
              <Button
                variant="outline"
                onClick={handleAddToCalendar}
                leftIcon={<Calendar size={16} />}
                className="w-full sm:w-auto"
              >
                Add to Google Calendar
              </Button>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => {
                    setBookingConfirmed(false);
                    setConsultationTitle('');
                    setConsultationDescription('');
                  }}
                  className="w-full sm:w-auto"
                >
                  Book Another Session
                </Button>
                <Button
                  onClick={() => navigate('/dashboard')}
                  className="w-full sm:w-auto"
                >
                  Go to My Dashboard
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================== */
          /* MAIN BOOKING INTERFACE                                         */
          /* ============================================================== */
          <div className="space-y-8">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[var(--color-border-subtle)]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] flex items-center gap-1.5 mb-1">
                  <Sparkles size={14} />
                  1:1 Exclusive Consultation
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
                  Schedule 1:1 Consultation With Mentor
                </h1>
                <p className="text-sm text-[var(--color-text-muted)] mt-1 max-w-2xl">
                  Select your consultation topic, share what you'd like to accomplish, pick your convenient slot, and unlock direct 1:1 guidance.
                </p>
              </div>

              {/* Trust Badges */}
              <div className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)] font-medium">
                <span className="flex items-center gap-1 bg-[var(--color-bg-surface)] px-3 py-1.5 rounded-lg border border-[var(--color-border-subtle)]">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  100% Refund Guarantee
                </span>
                <span className="flex items-center gap-1 bg-[var(--color-bg-surface)] px-3 py-1.5 rounded-lg border border-[var(--color-border-subtle)]">
                  <Zap size={14} className="text-[var(--color-accent)]" />
                  Instant Google Meet Link
                </span>
              </div>
            </div>

            {/* Quick Mentor Switcher Carousel */}
            <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Select or Change Mentor
                </span>
                <span className="text-xs text-[var(--color-primary)] font-semibold">
                  {mentorData.length} Mentors Available
                </span>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
                {mentorData.map((m) => {
                  const isSelected = String(m.id) === String(selectedMentor.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMentor(m)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-[var(--radius-lg)] shrink-0 transition-all text-left cursor-pointer border',
                        isSelected
                          ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                          : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/50'
                      )}
                    >
                      <img
                        src={m.image}
                        alt={m.name}
                        className="w-10 h-10 rounded-full object-cover border border-[var(--color-primary)]"
                      />
                      <div className="min-w-0 pr-1">
                        <div className="text-xs font-bold text-[var(--color-text-primary)] truncate flex items-center gap-1">
                          {m.name}
                          {isSelected && <Check size={13} className="text-[var(--color-primary)]" />}
                        </div>
                        <div className="text-[11px] text-[var(--color-text-muted)] truncate">{m.role}</div>
                        <div className="text-[11px] font-semibold text-[var(--color-accent)]">₹{m.sessionFee || 799} / session</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Step Pipeline Navigator */}
            <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] flex items-center gap-1.5">
                  <Sparkles size={14} />
                  Booking Pipeline Workflow
                </span>
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Step {currentBookingStep} of 4 • {
                    currentBookingStep === 1 ? 'Focus & Duration' :
                    currentBookingStep === 2 ? 'Goals & Details' :
                    currentBookingStep === 3 ? 'Date & Slot Picker' :
                    'Contact & Secure Payment'
                  }
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { step: 1, label: 'Focus & Duration', desc: 'Select topic & time' },
                  { step: 2, label: 'Goals & Context', desc: 'Share your background' },
                  { step: 3, label: 'Date & Slot', desc: 'Pick your IST slot' },
                  { step: 4, label: 'Checkout & Pay', desc: 'Review & secure pass' }
                ].map((item) => {
                  const isActive = currentBookingStep === item.step;
                  const isDone = currentBookingStep > item.step;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => {
                        if (item.step < currentBookingStep || validateStep(currentBookingStep)) {
                          setCurrentBookingStep(item.step);
                        }
                      }}
                      className={cn(
                        'flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer',
                        isActive
                          ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                          : isDone
                          ? 'bg-[var(--color-bg-canvas)] border-emerald-500/30 text-emerald-500'
                          : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] opacity-70 hover:opacity-100'
                      )}
                    >
                      <span className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                        isActive
                          ? 'bg-[var(--color-primary)] text-white'
                          : isDone
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[var(--color-border-subtle)] text-[var(--color-text-muted)]'
                      )}>
                        {isDone ? <Check size={13} /> : item.step}
                      </span>
                      <div className="min-w-0">
                        <div className={cn('text-xs font-bold truncate', isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-primary)]')}>
                          {item.label}
                        </div>
                        <div className="text-[10px] text-[var(--color-text-muted)] truncate hidden sm:block">
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main 2-Column Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT COLUMN: Booking Form (8 Columns) */}
              <form onSubmit={handleConfirmAndPay} className="lg:col-span-8 space-y-6">
                
                {/* ============================================================== */}
                {/* PIPELINE STEP 1: Consultation Focus & Duration                */}
                {/* ============================================================== */}
                {currentBookingStep === 1 && (
                  <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                          1
                        </span>
                        <div>
                          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                            Choose Consultation Focus & Duration
                          </h2>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Select the primary goal and session length for your 1:1 call with {selectedMentor.name}.
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                        Pipeline Step 1 / 4
                      </Badge>
                    </div>

                    {/* Topic Cards */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)] mb-2.5">
                        Select Consultation Focus
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {consultationTopics.map((topic) => {
                          const isSelected = selectedTopic === topic.id;
                          return (
                            <div
                              key={topic.id}
                              onClick={() => setSelectedTopic(topic.id)}
                              className={cn(
                                'p-3.5 rounded-[var(--radius-lg)] border cursor-pointer transition-all relative flex flex-col justify-between',
                                isSelected
                                  ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] shadow-sm ring-1 ring-[var(--color-primary)]'
                                  : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/40'
                              )}
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-2xl">{topic.icon}</span>
                                <div>
                                  <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                                    {topic.title}
                                  </h3>
                                  <p className="text-xs text-[var(--color-text-muted)] mt-1 leading-snug">
                                    {topic.desc}
                                  </p>
                                </div>
                              </div>
                              {isSelected && (
                                <span className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-[10px]">
                                  ✓
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Session Duration Selector */}
                    <div className="pt-3 border-t border-[var(--color-border-subtle)]">
                      <label className="block text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2.5">
                        Session Duration
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {durations.map((d) => {
                          const isSelected = selectedDuration === d.mins;
                          const durationFee = Math.max(299, baseFee + d.priceOffset);
                          return (
                            <button
                              key={d.mins}
                              type="button"
                              onClick={() => setSelectedDuration(d.mins)}
                              className={cn(
                                'p-3 rounded-[var(--radius-lg)] border text-center transition-all cursor-pointer',
                                isSelected
                                  ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-md'
                                  : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/50'
                              )}
                            >
                              <div className="text-sm font-bold">{d.label}</div>
                              <div className={cn('text-[11px] font-medium mt-0.5', isSelected ? 'text-white/80' : 'text-[var(--color-text-muted)]')}>
                                {d.tag}
                              </div>
                              <div className={cn('text-xs font-bold mt-1.5', isSelected ? 'text-amber-300' : 'text-[var(--color-accent)]')}>
                                ₹{durationFee}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 1 Footer Action */}
                    <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-end">
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        rightIcon={<ChevronRight size={16} />}
                        className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                      >
                        Continue: Session Goals
                      </Button>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* PIPELINE STEP 2: Agenda, Goals & Context                      */}
                {/* ============================================================== */}
                {currentBookingStep === 2 && (
                  <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                          2
                        </span>
                        <div>
                          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                            Describe What You Want to Discuss
                          </h2>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Help {selectedMentor.name} prepare effectively by providing your background and goals.
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                        Pipeline Step 2 / 4
                      </Badge>
                    </div>

                    {/* Consultation Title / Headline */}
                    <div>
                      <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                        Consultation Goal / Headline <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Preparing for Senior Full-Stack Interview at Flipkart; Need feedback on Kafka architecture"
                        value={consultationTitle}
                        onChange={(e) => setConsultationTitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] transition-colors placeholder:text-[var(--color-text-muted)]/60"
                      />
                    </div>

                    {/* Consultation Description Textarea */}
                    <div>
                      <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5 flex items-center justify-between">
                        <span>Detailed Description & Questions <span className="text-red-500">*</span></span>
                        <span className="text-[11px] text-[var(--color-text-muted)]">Minimum 10 characters recommended</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Share context on what you are building, roadblocks you are facing, or specific questions you'd like the mentor to answer during the 1:1 session..."
                        value={consultationDescription}
                        onChange={(e) => setConsultationDescription(e.target.value)}
                        className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] transition-colors placeholder:text-[var(--color-text-muted)]/60 leading-relaxed resize-y"
                      />
                    </div>

                    {/* Experience Level & Relevant Link in 2 cols */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                          Your Current Experience Level
                        </label>
                        <select
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                        >
                          {experienceLevels.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                          Project Link / Resume / GitHub (Optional)
                        </label>
                        <div className="relative">
                          <Link2 size={14} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                          <input
                            type="url"
                            placeholder="https://github.com/... or Google Drive"
                            value={projectLink}
                            onChange={(e) => setProjectLink(e.target.value)}
                            className="w-full pl-9 pr-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] placeholder:text-[var(--color-text-muted)]/60"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Step 2 Footer Navigation */}
                    <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevStep}
                        leftIcon={<ArrowLeft size={16} />}
                      >
                        Previous Step
                      </Button>
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        rightIcon={<ChevronRight size={16} />}
                        className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                      >
                        Continue: Date & Slot Picker
                      </Button>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* PIPELINE STEP 3: Slot Booking (Date & Time)                   */}
                {/* ============================================================== */}
                {currentBookingStep === 3 && (
                  <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                          3
                        </span>
                        <div>
                          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                            Select Date & Convenient Time Slot
                          </h2>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Slots are in Indian Standard Time (IST, GMT+5:30).
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                        Pipeline Step 3 / 4
                      </Badge>
                    </div>

                    {/* Horizontal Date Picker Strip */}
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2.5 flex items-center justify-between">
                        <span>Available Dates</span>
                        <span className="text-[11px] text-[var(--color-primary)] font-semibold">14 Days Open</span>
                      </label>
                      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none]">
                        {upcomingDays.map((day) => {
                          const isSelected = selectedDay.dateStr === day.dateStr;
                          return (
                            <button
                              key={day.dateStr}
                              type="button"
                              onClick={() => setSelectedDay(day)}
                              className={cn(
                                'flex flex-col items-center justify-center min-w-[76px] py-2.5 px-2 rounded-[var(--radius-lg)] border text-center transition-all cursor-pointer shrink-0',
                                isSelected
                                  ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-md scale-105'
                                  : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/40'
                              )}
                            >
                              <span className={cn('text-[10px] font-semibold uppercase', isSelected ? 'text-white/80' : 'text-[var(--color-text-muted)]')}>
                                {day.dayName}
                              </span>
                              <span className="text-base font-extrabold my-0.5">
                                {day.dateNum}
                              </span>
                              <span className={cn('text-[10px]', isSelected ? 'text-white/80' : 'text-[var(--color-text-muted)]')}>
                                {day.monthName}
                              </span>
                              {day.label && (
                                <span className={cn('mt-1 px-1.5 py-0.2 rounded text-[9px] font-medium', isSelected ? 'bg-white/20 text-white' : 'bg-[var(--color-bg-surface)] text-[var(--color-primary)]')}>
                                  {day.label}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time Slots Divided by Time of Day */}
                    <div className="space-y-4 pt-2 border-t border-[var(--color-border-subtle)]">
                      <label className="block text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-wider">
                        Available Time Slots for {selectedDay.fullDateFormatted}
                      </label>

                      {/* Morning Slots */}
                      <div>
                        <span className="text-xs font-semibold text-[var(--color-text-muted)] block mb-2">
                          ☀️ Morning
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                          {slotTimes.morning.map((slot) => {
                            const isSelected = selectedTimeSlot === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTimeSlot(slot)}
                                className={cn(
                                  'py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5',
                                  isSelected
                                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm'
                                    : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/50'
                                )}
                              >
                                <Clock size={12} />
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Afternoon Slots */}
                      <div>
                        <span className="text-xs font-semibold text-[var(--color-text-muted)] block mb-2">
                          🌤️ Afternoon
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                          {slotTimes.afternoon.map((slot) => {
                            const isSelected = selectedTimeSlot === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTimeSlot(slot)}
                                className={cn(
                                  'py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5',
                                  isSelected
                                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm'
                                    : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/50'
                                )}
                              >
                                <Clock size={12} />
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Evening Slots */}
                      <div>
                        <span className="text-xs font-semibold text-[var(--color-text-muted)] block mb-2">
                          🌙 Evening & Night
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                          {slotTimes.evening.map((slot) => {
                            const isSelected = selectedTimeSlot === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTimeSlot(slot)}
                                className={cn(
                                  'py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5',
                                  isSelected
                                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm'
                                    : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/50'
                                )}
                              >
                                <Clock size={12} />
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Selected Slot Summary Badge */}
                    <div className="p-3 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex items-center justify-between text-xs">
                      <span className="text-[var(--color-text-muted)]">Selected Slot:</span>
                      <span className="font-bold text-[var(--color-primary)] flex items-center gap-1">
                        <Calendar size={13} />
                        {selectedDay.fullDateFormatted} at {selectedTimeSlot} ({selectedDuration} mins)
                      </span>
                    </div>

                    {/* Step 3 Footer Navigation */}
                    <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevStep}
                        leftIcon={<ArrowLeft size={16} />}
                      >
                        Previous Step
                      </Button>
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        rightIcon={<ChevronRight size={16} />}
                        className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                      >
                        Continue: Contact & Checkout
                      </Button>
                    </div>
                  </div>
                )}

                {/* ============================================================== */}
                {/* PIPELINE STEP 4: Student Details & Checkout Payment           */}
                {/* ============================================================== */}
                {currentBookingStep === 4 && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Student Contact Info Card */}
                    <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                            4
                          </span>
                          <div>
                            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                              Your Contact & Invitation Details
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                              We send the Google Meet calendar invite and SMS reminders to these details.
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                          Pipeline Step 4 / 4
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                            Full Name <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <User size={14} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                            <input
                              type="text"
                              required
                              placeholder="Your full name"
                              value={studentName}
                              onChange={(e) => setStudentName(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                            Email Address <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <Mail size={14} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                            <input
                              type="email"
                              required
                              placeholder="name@example.com"
                              value={studentEmail}
                              onChange={(e) => setStudentEmail(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                            Phone / WhatsApp <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <Phone size={14} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                            <input
                              type="tel"
                              required
                              placeholder="10-digit mobile number"
                              value={studentPhone}
                              onChange={(e) => setStudentPhone(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Payment Method & Checkout */}
                    <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                          💳
                        </span>
                        <div>
                          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                            Select Payment Method & Pay Mentor Fee
                          </h2>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Instant 256-bit encrypted checkout. No hidden charges.
                          </p>
                        </div>
                      </div>

                      {/* Method Switcher Tabs */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('upi')}
                          className={cn(
                            'p-3 rounded-[var(--radius-lg)] border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer',
                            paymentMethod === 'upi'
                              ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                              : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]'
                          )}
                        >
                          <QrCode size={18} />
                          UPI / QR Code
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={cn(
                            'p-3 rounded-[var(--radius-lg)] border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer',
                            paymentMethod === 'card'
                              ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                              : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]'
                          )}
                        >
                          <CreditCard size={18} />
                          Debit / Credit Card
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('netbanking')}
                          className={cn(
                            'p-3 rounded-[var(--radius-lg)] border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer',
                            paymentMethod === 'netbanking'
                              ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-border-subtle)] ring-1 ring-[var(--color-primary)]'
                              : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]'
                          )}
                        >
                          <Building2 size={18} />
                          Net Banking
                        </button>
                      </div>

                      {/* Method Details */}
                      {paymentMethod === 'upi' && (
                        <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] space-y-4">
                          <div className="flex flex-col sm:flex-row items-center gap-4">
                            <div className="w-28 h-28 p-2 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center shrink-0 shadow-sm">
                              <QrCode size={78} className="text-slate-900" />
                              <span className="text-[9px] font-bold text-slate-700 tracking-wider">SCAN WITH ANY APP</span>
                            </div>
                            <div className="flex-1 space-y-2 text-center sm:text-left">
                              <span className="text-xs font-bold text-[var(--color-text-primary)]">
                                Instant UPI Payment (GPay, PhonePe, Paytm, BHIM, Cred)
                              </span>
                              <p className="text-xs text-[var(--color-text-muted)]">
                                Scan the QR code or enter your UPI ID below.
                              </p>
                              <div className="flex items-center gap-2 max-w-sm pt-1">
                                <input
                                  type="text"
                                  placeholder="e.g. mobile@upi, name@oksbi"
                                  value={upiId}
                                  onChange={(e) => setUpiId(e.target.value)}
                                  className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (upiId.includes('@')) {
                                      toast.success('UPI ID verified');
                                    } else {
                                      toast.error('Enter valid UPI ID format (id@bank)');
                                    }
                                  }}
                                  className="px-3 py-2 rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)] text-xs font-bold hover:bg-[var(--color-primary)] hover:text-white transition-colors"
                                >
                                  Verify
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'card' && (
                        <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                              Card Number
                            </label>
                            <input
                              type="text"
                              maxLength={19}
                              placeholder="4532 8921 4410 8291"
                              value={cardNumber}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                                setCardNumber(val);
                              }}
                              className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] font-mono focus:outline-none focus:border-[var(--color-primary)]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                                Expiry (MM/YY)
                              </label>
                              <input
                                type="text"
                                maxLength={5}
                                placeholder="12/28"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] font-mono focus:outline-none focus:border-[var(--color-primary)]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                                CVV
                              </label>
                              <input
                                type="password"
                                maxLength={4}
                                placeholder="•••"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] font-mono focus:outline-none focus:border-[var(--color-primary)]"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                              Name on Card
                            </label>
                            <input
                              type="text"
                              placeholder="Cardholder Name"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                            />
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'netbanking' && (
                        <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] space-y-3">
                          <label className="block text-xs font-semibold text-[var(--color-text-secondary)]">
                            Select Your Bank
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'].map((b) => (
                              <button
                                key={b}
                                type="button"
                                onClick={() => setSelectedBank(b)}
                                className={cn(
                                  'p-2.5 rounded-lg border text-xs font-medium text-center transition-all cursor-pointer',
                                  selectedBank === b
                                    ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)] font-bold'
                                    : 'bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]'
                                )}
                              >
                                {b}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Promo Code Input */}
                      <div className="pt-2 border-t border-[var(--color-border-subtle)]">
                        <label className="block text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-2">
                          Have a Promo or Referral Code?
                        </label>
                        <div className="flex items-center gap-2 max-w-md">
                          <div className="relative flex-1">
                            <Tag size={14} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                            <input
                              type="text"
                              placeholder="Try FIRSTCALL or STUDENT"
                              value={couponCode}
                              disabled={couponApplied}
                              onChange={(e) => setCouponCode(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs font-mono uppercase text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] disabled:opacity-60"
                            />
                          </div>
                          {couponApplied ? (
                            <button
                              type="button"
                              onClick={handleRemoveCoupon}
                              className="px-3.5 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-bold transition-colors"
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleApplyCoupon}
                              className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] text-xs font-bold transition-colors cursor-pointer"
                            >
                              Apply
                            </button>
                          )}
                        </div>
                        {couponApplied && (
                          <p className="text-xs text-emerald-500 font-medium mt-1.5 flex items-center gap-1">
                            <CheckCircle2 size={13} />
                            Coupon applied! You saved ₹{discountAmount}.
                          </p>
                        )}
                      </div>

                      {/* Step 4 Footer Navigation & Pay Button */}
                      <div className="pt-4 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handlePrevStep}
                          leftIcon={<ArrowLeft size={16} />}
                          className="w-full sm:w-auto"
                        >
                          Previous Step
                        </Button>
                        <Button
                          type="submit"
                          disabled={isProcessing}
                          className="w-full sm:w-auto py-3.5 px-8 text-sm sm:text-base font-bold shadow-lg shadow-[var(--color-primary)]/20"
                        >
                          {isProcessing ? (
                            <span className="flex items-center gap-2">
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Securing 1:1 Consultation Slot...
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              Pay ₹{finalPayable} & Confirm Slot
                              <ChevronRight size={18} />
                            </span>
                          )}
                        </Button>
                      </div>
                      <p className="text-center text-[11px] text-[var(--color-text-muted)] mt-1">
                        🔒 256-Bit SSL Encrypted. Free rescheduling up to 4 hours prior.
                      </p>
                    </div>
                  </div>
                )}

              </form>

              {/* RIGHT COLUMN: Sticky Mentor Showcase & Summary (4 Columns) */}
              <div className="lg:col-span-4 sticky top-24 space-y-5">
                {/* Mentor Card Profile with Photo / Avatar */}
                <div className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <img
                        src={selectedMentor.image}
                        alt={selectedMentor.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-[var(--color-primary)] p-0.5 shadow-md"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--color-bg-surface)]" title="Available for 1:1" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
                        {selectedMentor.company || 'eSkillVeda Mentor'}
                      </span>
                      <h3 className="text-base font-bold text-[var(--color-text-primary)] mt-1">
                        {selectedMentor.name}
                      </h3>
                      <p className="text-xs text-[var(--color-text-muted)] line-clamp-1">
                        {selectedMentor.role}
                      </p>
                    </div>
                  </div>

                  {/* LinkedIn Profile Button */}
                  {selectedMentor.socials?.linkedin && (
                    <div className="pt-2 border-t border-[var(--color-border-subtle)]">
                      <a
                        href={selectedMentor.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-[#0077b5] text-white hover:bg-[#005f93] text-xs font-bold transition-all shadow-sm hover:scale-[1.01]"
                      >
                        <Linkedin size={15} />
                        <span>View Verified LinkedIn Profile</span>
                        <ExternalLink size={12} className="opacity-80" />
                      </a>
                    </div>
                  )}

                  {/* Stats Bar */}
                  <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-center">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#fcd00f]">
                        <Star size={12} fill="#fcd00f" />
                        {selectedMentor.rating || 4.9}
                      </div>
                      <div className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Rating</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--color-text-primary)]">
                        {selectedMentor.students || '3.2k+'}
                      </div>
                      <div className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Mentees</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--color-text-primary)]">
                        {selectedMentor.experience || '10+ Yrs'}
                      </div>
                      <div className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Exp</div>
                    </div>
                  </div>

                  {/* Bio */}
                  {selectedMentor.bio && (
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed italic border-l-2 border-[var(--color-primary)] pl-2.5">
                      "{selectedMentor.bio}"
                    </p>
                  )}

                  {/* Skills Pills */}
                  <div>
                    <span className="text-[11px] font-semibold text-[var(--color-text-muted)] block mb-1.5">
                      Core Specializations:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {(selectedMentor.skills || []).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Languages */}
                  {selectedMentor.languages && (
                    <div className="text-[11px] text-[var(--color-text-muted)] flex items-center gap-1">
                      <span>🗣️ Languages:</span>
                      <span className="text-[var(--color-text-secondary)] font-medium">
                        {selectedMentor.languages.join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Live Order Fee Breakdown Card */}
                <div className="p-5 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)] pb-2 border-b border-[var(--color-border-subtle)]">
                    Fee Breakdown & Summary
                  </h4>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                      <span>Mentor Base Consultation Fee:</span>
                      <span className="font-semibold text-[var(--color-text-primary)]">₹{baseFee}</span>
                    </div>
                    <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                      <span>Duration Adjustment ({selectedDuration} mins):</span>
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        {currentDurationObj.priceOffset >= 0 ? `+₹${currentDurationObj.priceOffset}` : `-₹${Math.abs(currentDurationObj.priceOffset)}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                      <span>Private HD Video Room:</span>
                      <span className="text-emerald-500 font-semibold">FREE (Waived)</span>
                    </div>
                    {couponApplied && (
                      <div className="flex items-center justify-between text-emerald-500 font-semibold">
                        <span>Coupon Discount:</span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[var(--color-text-muted)]">
                      <span>Taxes & GST (18%):</span>
                      <span className="text-emerald-500 font-medium">Included</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-baseline justify-between">
                    <div>
                      <div className="text-xs font-bold text-[var(--color-text-primary)]">Total Amount</div>
                      <div className="text-[10px] text-[var(--color-text-muted)]">One-time payment</div>
                    </div>
                    <div className="text-2xl font-extrabold text-[var(--color-primary)]">
                      ₹{finalPayable}
                    </div>
                  </div>
                </div>

                {/* What's Included / Guarantee Card */}
                <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs space-y-2 text-[var(--color-text-secondary)]">
                  <div className="font-bold text-[var(--color-text-primary)] flex items-center gap-1.5 mb-1">
                    <ShieldCheck size={16} className="text-emerald-500" />
                    Every 1:1 Booking Includes:
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={13} className="text-emerald-500 shrink-0" />
                    <span>Private, focused video call with recording</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={13} className="text-emerald-500 shrink-0" />
                    <span>Direct written action items & roadmap summary</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={13} className="text-emerald-500 shrink-0" />
                    <span>100% money back if session does not occur</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={13} className="text-emerald-500 shrink-0" />
                    <span>Free rescheduling up to 4 hrs before slot</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorBookingPage;
