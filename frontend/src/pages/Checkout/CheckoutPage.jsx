import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ShieldCheck, 
  CreditCard, 
  QrCode, 
  Building2, 
  Lock, 
  CheckCircle2, 
  ArrowLeft, 
  Star, 
  Clock, 
  BookOpen, 
  Award, 
  Mail, 
  Sparkles, 
  Download, 
  ExternalLink,
  ChevronRight,
  BadgeCheck,
  AlertCircle,
  Gift
} from 'lucide-react';
import { ottCoursesData } from '../HomePage/components/OTT/ottCoursesData';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Mode: 'free' or 'paid'
  const requestedPlan = searchParams.get('plan');
  const [enrollmentMode, setEnrollmentMode] = useState(
    requestedPlan === 'free' ? 'free' : 'paid'
  );

  // Selected Payment Method for paid mode: 'upi' | 'card' | 'netbanking'
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState(user?.name || '');

  // Net banking state
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Processing & Confirmation
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionDetails, setTransactionDetails] = useState(null);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  // Retrieve course details (from static or mentor published)
  const course = useMemo(() => {
    let found = ottCoursesData.find((c) => c.id === courseId);
    if (!found) {
      try {
        const publishedMentor = JSON.parse(localStorage.getItem('publishedMentorCourses') || '[]');
        found = publishedMentor.find((c) => c.id === courseId);
      } catch (e) {
        console.error(e);
      }
    }
    if (!found) {
      try {
        const eskillCourses = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
        found = eskillCourses.find((c) => c.id === courseId);
      } catch (e) {
        console.error(e);
      }
    }
    return found || {
      id: courseId,
      title: "Generative AI & LLM Engineering Masterclass",
      instructor: { name: "Dr. Sujeet Pandey", role: "Lead AI Architect" },
      price: 1499,
      duration: "10 weeks • 45 hours",
      level: "Intermediate",
      rating: 4.9,
      skills: ["Agentic AI", "LangChain", "Vector DBs", "RAG"]
    };
  }, [courseId]);

  // If course price is 0, auto switch to free mode
  useEffect(() => {
    if (course?.price === 0 || requestedPlan === 'free') {
      setEnrollmentMode('free');
    }
  }, [course?.price, requestedPlan]);

  // Check if student already enrolled
  useEffect(() => {
    try {
      const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
      if (enrolled.some((c) => c.id === courseId)) {
        toast('You are already enrolled in this course!', { icon: 'ℹ️' });
      }
    } catch (e) {
      console.error(e);
    }
  }, [courseId]);

  // Price calculations
  const isFree = enrollmentMode === 'free' || course?.price === 0;
  const basePrice = isFree ? 0 : (course?.price || 0);
  const originalPrice = (course?.price || 0) > 0 ? Math.round(course.price * 1.8) : 0;
  const discountAmount = (!isFree && couponApplied) ? Math.round((basePrice * discountPercent) / 100) : 0;
  const subtotal = Math.max(0, basePrice - discountAmount);
  const gstAmount = isFree ? 0 : Math.round(subtotal * 0.18);
  const finalTotal = isFree ? 0 : subtotal;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (code === 'ESKILL20' || code === 'WELCOME20') {
      setDiscountPercent(20);
      setCouponApplied(true);
      toast.success('🎉 Coupon Applied! 20% Discount added.');
    } else if (code === 'VEDA50') {
      setDiscountPercent(50);
      setCouponApplied(true);
      toast.success('🔥 Special Coupon Applied! 50% Off.');
    } else if (code === 'FREEPASS') {
      setEnrollmentMode('free');
      toast.success('🎓 100% Scholarship pass activated!');
    } else {
      toast.error('Invalid coupon code. Try ESKILL20 or VEDA50');
    }
  };

  const handleCompletePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      const txnPrefix = isFree ? 'INV-FREE-' : 'INV-PAID-';
      const txnId = txnPrefix + Math.random().toString(36).substring(2, 9).toUpperCase();
      const enrollmentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const txnData = {
        transactionId: txnId,
        date: enrollmentDate,
        amount: finalTotal,
        paymentType: isFree ? '100% Free Access Pass' : (paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Debit/Credit Card' : 'Net Banking'),
        courseId: course.id,
        courseTitle: course.title,
        instructor: course.instructor?.name || 'eSkillVeda Mentor',
        studentName: user?.name || 'eSkillVeda Student',
        studentEmail: user?.email || 'student@gmail.com'
      };

      // 1. Save to enrolledCourses in localStorage
      let enrolled = [];
      try {
        enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
      } catch (e) {
        console.error(e);
      }

      if (!enrolled.some((c) => c.id === course.id)) {
        enrolled.push({
          id: course.id,
          title: course.title,
          instructor: course.instructor?.name || 'eSkillVeda Mentor',
          progress: 0,
          duration: course.duration,
          skills: course.skills || [],
          enrolledAt: new Date().toISOString(),
          price: finalTotal
        });
        localStorage.setItem('enrolledCourses', JSON.stringify(enrolled));
      }

      // 2. Save order history
      try {
        const orders = JSON.parse(localStorage.getItem('eskillveda_orders') || '[]');
        orders.unshift(txnData);
        localStorage.setItem('eskillveda_orders', JSON.stringify(orders));
      } catch (e) {
        console.error(e);
      }

      setTransactionDetails(txnData);
      setIsProcessing(false);
      setPaymentSuccess(true);
      setShowEmailPreview(true);

      toast.success(`🎉 Enrolled successfully in "${course.title}"! Enrollment confirmation email dispatched.`, {
        duration: 5000
      });
    }, 1400);
  };

  return (
    <div style={{ background: 'var(--color-bg-canvas)', minHeight: '100vh', color: 'var(--color-text-primary)', padding: '2.5rem 4%', transition: 'all 0.2s ease' }}>
      
      {/* Top Header Navigation */}
      <div style={{ maxWidth: '1120px', margin: '0 auto 2rem auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer' }}
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0c53a0', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <Lock size={15} />
          <span>256-Bit SSL Encrypted Checkout</span>
        </div>
      </div>

      <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
        
        {/* Left Column: Payment Methods & Gateway */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '20px', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{ color: '#0c53a0', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Step 2 of 2 • Secure Enrollment Gateway
            </span>
            <h1 style={{ fontSize: '1.65rem', fontWeight: '900', color: 'var(--color-text-primary)', margin: '0.3rem 0 0.2rem 0' }}>
              {isFree ? '100% Free Enrollment Pass' : 'Choose Payment Method'}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: 0 }}>
              {isFree 
                ? 'Claim immediate free lifetime access. An official ₹0 invoice will be generated and emailed to you.' 
                : 'Select your preferred gateway. Instant course unlocking upon completion.'}
            </p>
          </div>

          {/* Mode Switcher Tabs: Free Access Pass vs Paid Certified */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1.75rem', background: 'var(--color-bg-canvas)', padding: '0.35rem', borderRadius: '14px', border: '1px solid var(--color-border-subtle)' }}>
            <button
              type="button"
              onClick={() => setEnrollmentMode('free')}
              style={{
                padding: '0.75rem 0.6rem',
                borderRadius: '10px',
                border: isFree ? '2px solid #10b981' : '1px solid transparent',
                background: isFree ? 'rgba(16, 185, 129, 0.12)' : 'transparent',
                color: isFree ? '#059669' : 'var(--color-text-secondary)',
                fontWeight: '800',
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                transition: 'all 0.15s ease'
              }}
            >
              <Gift size={16} />
              <span>Buy for Free (₹0)</span>
            </button>

            <button
              type="button"
              onClick={() => setEnrollmentMode('paid')}
              style={{
                padding: '0.75rem 0.6rem',
                borderRadius: '10px',
                border: !isFree ? '2px solid #0c53a0' : '1px solid transparent',
                background: !isFree ? 'rgba(12, 83, 160, 0.1)' : 'transparent',
                color: !isFree ? '#0c53a0' : 'var(--color-text-secondary)',
                fontWeight: '800',
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                transition: 'all 0.15s ease'
              }}
            >
              <CreditCard size={16} />
              <span>Paid Access (₹{course?.price || 1499})</span>
            </button>
          </div>

          {/* If 100% Free Enrollment Mode */}
          {isFree ? (
            <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1.5px dashed #10b981', borderRadius: '16px', padding: '1.6rem', marginBottom: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#10b981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#047857' }}>
                    100% Free Student Scholarship Activated
                  </h3>
                  <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    Zero-cost checkout. No credit card or UPI required.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid rgba(16, 185, 129, 0.2)', paddingTop: '0.8rem', fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span>Instant full unlocking of all modules & Tavily video lessons</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span>Interactive AI Tutor Studio powered by Gemini 3.8 Flash</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span>Official ₹0 Course Invoice generated with verifiable ID</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span>Welcome email & invoice dispatched to <strong>{user?.email || 'your email'}</strong></span>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Payment Method Selector Pills for Paid Mode */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.75rem' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  style={{
                    padding: '0.85rem 0.5rem',
                    borderRadius: '12px',
                    border: paymentMethod === 'upi' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                    background: paymentMethod === 'upi' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                    color: paymentMethod === 'upi' ? '#0c53a0' : 'var(--color-text-primary)',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <QrCode size={22} />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  style={{
                    padding: '0.85rem 0.5rem',
                    borderRadius: '12px',
                    border: paymentMethod === 'card' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                    background: paymentMethod === 'card' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                    color: paymentMethod === 'card' ? '#0c53a0' : 'var(--color-text-primary)',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <CreditCard size={22} />
                  <span>Cards</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  style={{
                    padding: '0.85rem 0.5rem',
                    borderRadius: '12px',
                    border: paymentMethod === 'netbanking' ? '2px solid #0c53a0' : '1px solid var(--color-border-subtle)',
                    background: paymentMethod === 'netbanking' ? 'rgba(12, 83, 160, 0.08)' : 'var(--color-bg-canvas)',
                    color: paymentMethod === 'netbanking' ? '#0c53a0' : 'var(--color-text-primary)',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Building2 size={22} />
                  <span>Net Banking</span>
                </button>
              </div>

              {/* UPI Form */}
              {paymentMethod === 'upi' && (
                <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.5rem', marginBottom: '1.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ width: '130px', height: '130px', background: '#fff', borderRadius: '12px', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', margin: '0 auto' }}>
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=115x115&data=upi://pay?pa=eskillveda@okhdfcbank&pn=eSkillVeda"
                        alt="UPI QR Code"
                        style={{ width: '114px', height: '114px' }}
                      />
                    </div>

                    <div style={{ flex: '1', minWidth: '220px' }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0 0 0.3rem 0' }}>
                        Scan QR or Enter UPI ID
                      </p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: '0 0 1rem 0' }}>
                        Google Pay, PhonePe, Paytm, CRED or any UPI app.
                      </p>

                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        Your UPI VPA
                      </label>
                      <input
                        type="text"
                        placeholder="username@okhdfcbank"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.75rem 1rem',
                          borderRadius: '8px',
                          border: '1px solid var(--color-border-subtle)',
                          background: 'var(--color-bg-surface)',
                          color: 'var(--color-text-primary)',
                          fontSize: '0.9rem'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Cards Form */}
              {paymentMethod === 'card' && (
                <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.5rem', marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      placeholder="Name on Card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="4532 •••• •••• 8892"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        placeholder="12/28"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        CVV
                      </label>
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking Form */}
              {paymentMethod === 'netbanking' && (
                <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.5rem', marginBottom: '1.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                    Select Your Bank
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontSize: '0.95rem' }}
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    <option value="Punjab National Bank">Punjab National Bank</option>
                  </select>
                </div>
              )}
            </>
          )}

          {/* Pay / Claim Free Button */}
          <button
            onClick={handleCompletePayment}
            disabled={isProcessing}
            style={{
              width: '100%',
              padding: '1.1rem',
              borderRadius: '12px',
              border: 'none',
              background: isFree 
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                : 'linear-gradient(135deg, #0c53a0 0%, #083b72 100%)',
              color: '#ffffff',
              fontSize: '1.05rem',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              boxShadow: isFree ? '0 4px 14px rgba(16, 185, 129, 0.3)' : '0 4px 14px rgba(12, 83, 160, 0.3)',
              transition: 'all 0.2s ease',
              opacity: isProcessing ? 0.7 : 1
            }}
          >
            {isProcessing ? (
              <>
                <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <span>{isFree ? 'Generating Free Enrollment Invoice...' : 'Processing Secure Transaction...'}</span>
              </>
            ) : isFree ? (
              <>
                <Sparkles size={18} />
                <span>Claim Free Enrollment & Generate Invoice (₹0)</span>
              </>
            ) : (
              <>
                <Lock size={18} />
                <span>Pay ₹{finalTotal} & Complete Enrollment</span>
              </>
            )}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.9rem' }}>
            By placing this order you agree to eSkillVeda Terms of Service & 7-day money-back guarantee.
          </p>
        </div>

        {/* Right Column: Order Summary & Course Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Course Summary Card */}
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '20px', padding: '1.75rem', boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ color: '#0c53a0', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Enrolling In
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0.3rem 0 0.75rem 0' }}>
              {course.title}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <img
                src={course.instructor?.image || "/mentors/mentor2.jpg"}
                alt={course.instructor?.name || "Mentor"}
                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fcd00f' }}
              />
              <div>
                <p style={{ margin: 0, fontWeight: '700', fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                  {course.instructor?.name || "eSkillVeda Mentor"}
                </p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  {course.instructor?.role || "Lead Industry Architect"}
                </p>
              </div>
            </div>

            {/* Course Inclusions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                <CheckCircle2 size={16} color="#22c55e" />
                <span>Full Access to Visual Interactive Roadmap</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                <CheckCircle2 size={16} color="#22c55e" />
                <span>24/7 AI Tutor Powered by Gemini 3.8 Flash</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                <CheckCircle2 size={16} color="#22c55e" />
                <span>Verifiable Industry Certificate & Projects Portfolio</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                <CheckCircle2 size={16} color="#22c55e" />
                <span>Official Course Enrollment Email with Invoice</span>
              </div>
            </div>

            {/* Coupon Code Section */}
            <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="Promo Code (e.g. ESKILL20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                style={{ flex: 1, padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', fontSize: '0.85rem' }}
              />
              <button
                type="submit"
                style={{ padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-strong)', background: 'var(--color-bg-canvas)', color: '#0c53a0', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                Apply
              </button>
            </form>

            {/* Price Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <span>Original Price</span>
                <span style={{ textDecoration: 'line-through' }}>₹{originalPrice}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <span>Platform Base Fee</span>
                <span>₹{basePrice}</span>
              </div>
              {couponApplied && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#22c55e', fontWeight: '700' }}>
                  <span>Coupon Discount ({discountPercent}%)</span>
                  <span>- ₹{discountAmount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <span>GST (18% inclusive)</span>
                <span>₹{gstAmount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '900', color: 'var(--color-text-primary)', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                <span>Total Amount</span>
                <span style={{ color: '#0c53a0' }}>₹{finalTotal}</span>
              </div>
            </div>
          </div>

          {/* Guarantee Box */}
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', shrink: 0 }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: '800', fontSize: '0.85rem', color: 'var(--color-text-primary)' }}>
                7-Day Money Back Guarantee
              </p>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                If you're not 100% satisfied with the course, get a complete refund no questions asked.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Official Enrollment Confirmation & Email Modal ──────────────── */}
      {paymentSuccess && transactionDetails && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            overflowY: 'auto'
          }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '660px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'var(--color-bg-surface)',
              border: '2px solid #22c55e',
              borderRadius: '20px',
              padding: '2rem',
              boxShadow: 'var(--shadow-xl)'
            }}
          >
            {/* Success Header */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', margin: '0 auto 1rem auto' }}>
                <CheckCircle2 size={36} />
              </div>
              <span style={{ color: '#059669', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Order Confirmed • TXN #{transactionDetails.transactionId}
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: 'var(--color-text-primary)', marginTop: '0.2rem' }}>
                Enrollment Successful!
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', marginTop: '0.3rem' }}>
                Welcome to <strong>{transactionDetails.courseTitle}</strong>.
              </p>
            </div>

            {/* Email Dispatch Notification Card */}
            <div style={{ background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.9rem' }}>
              <div style={{ color: '#0c53a0', marginTop: '0.2rem' }}>
                <Mail size={22} />
              </div>
              <div>
                <p style={{ margin: 0, color: '#0c53a0', fontSize: '0.82rem', fontWeight: '800' }}>
                  Confirmation Email Dispatched • admissions@eskillveda.com
                </p>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-text-primary)', fontSize: '0.88rem', fontWeight: '600' }}>
                  Sent to {transactionDetails.studentEmail}
                </p>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                  Your official course enrollment confirmation, curriculum guide, and invoice receipt have been sent to your inbox.
                </p>
              </div>
            </div>

            {/* Interactive Preview of Dispatched Email */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  Preview Dispatched Email
                </span>
                <button
                  type="button"
                  onClick={() => setShowEmailPreview(!showEmailPreview)}
                  style={{ background: 'none', border: 'none', color: '#0c53a0', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  {showEmailPreview ? 'Hide Email' : 'View Email'}
                </button>
              </div>

              {showEmailPreview && (
                <div style={{ background: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '1.5rem', fontSize: '0.88rem', lineHeight: '1.5', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.03)' }}>
                  {/* Email Header */}
                  <div style={{ borderBottom: '2px solid #0c53a0', paddingBottom: '0.75rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: 0, color: '#0c53a0', fontSize: '1.1rem', fontWeight: '900' }}>
                        eSkillVeda Platform
                      </h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                        Empowering Future Innovators
                      </p>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>
                      {transactionDetails.date}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 0.75rem 0' }}>
                    Dear <strong>{transactionDetails.studentName}</strong>,
                  </p>
                  <p style={{ margin: '0 0 0.75rem 0' }}>
                    Thank you for enrolling in <strong>{transactionDetails.courseTitle}</strong> with eSkillVeda! Your enrollment has been verified and your course access credentials are now active.
                  </p>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.85rem 1rem', margin: '0.75rem 0' }}>
                    <p style={{ margin: '0 0 0.35rem 0', fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>Official Tax Invoice & Enrollment Receipt</p>
                    <p style={{ margin: 0, fontWeight: '700' }}>Course: {transactionDetails.courseTitle}</p>
                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem' }}>Mentor: {transactionDetails.instructor}</p>
                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem' }}>Invoice ID: <strong>{transactionDetails.transactionId}</strong></p>
                    <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem' }}>Payment Method: <span style={{ color: '#047857', fontWeight: '700' }}>{transactionDetails.paymentType}</span></p>
                    <p style={{ margin: '0.25rem 0 0 0', fontWeight: '800', color: '#0c53a0', fontSize: '0.95rem' }}>Total Billed: ₹{transactionDetails.amount} {transactionDetails.amount === 0 ? '(100% Scholarship Waived)' : ''}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'none', border: '1px solid #cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', color: '#475569', cursor: 'pointer' }}
                    >
                      <Download size={13} /> Print / Save PDF Invoice
                    </button>
                  </div>

                  <p style={{ margin: '0.75rem 0 0 0', fontSize: '0.82rem', color: '#475569' }}>
                    You can access your visual roadmap, interact with your AI tutor, and launch video lectures anytime from your dashboard.
                  </p>
                  <p style={{ margin: '0.75rem 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                    Happy Learning,<br />
                    <strong>The eSkillVeda Academic Team</strong>
                  </p>
                </div>
              )}
            </div>

            {/* CTAs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                onClick={() => navigate(`/roadmap/${course.id}`)}
                style={{
                  padding: '0.9rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#0c53a0',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <BookOpen size={18} />
                <span>Launch Roadmap</span>
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  padding: '0.9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-bg-canvas)',
                  color: 'var(--color-text-primary)',
                  fontWeight: '800',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>Go to Dashboard</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
