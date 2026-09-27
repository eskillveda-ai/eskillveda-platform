import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Mail, MessageSquare, Play, X, ArrowRight, ShieldCheck } from 'lucide-react';

const PaymentSuccessModal = ({ course, transactionId, onClose }) => {
  const navigate = useNavigate();

  if (!course) return null;

  const handleStartCourse = () => {
    onClose();
    navigate(`/roadmap/${course.id}`);
  };

  return (
    <div 
      className="ott-modal-overlay" 
      onClick={onClose} 
      role="dialog" 
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        overflowY: 'auto'
      }}
    >
      <div 
        className="ott-modal-container" 
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: '640px',
          width: '100%',
          maxHeight: 'calc(100dvh - 3rem)',
          overflowY: 'auto',
          padding: '2rem',
          background: 'var(--color-bg-surface)',
          border: '1px solid #22c55e',
          borderRadius: '16px',
          boxShadow: 'var(--shadow-xl)'
        }}
      >
        <button 
          className="ott-modal-close-btn" 
          onClick={onClose} 
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            padding: '4px'
          }}
        >
          <X size={20} />
        </button>

        {/* Success Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', margin: '0 auto 1rem auto' }}>
            <CheckCircle2 size={36} />
          </div>
          <span style={{ color: '#059669', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Payment Successful
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--color-text-primary)', marginTop: '0.25rem' }}>
            You're Enrolled in {course.title}!
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            Transaction ID: <strong style={{ color: '#0c53a0' }}>{transactionId || '#TXN-' + Date.now().toString().slice(-6)}</strong> • Amount Paid: <strong>₹{course.price}</strong>
          </p>
        </div>

        {/* Notifications Simulation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          {/* Simulated Email */}
          <div style={{ display: 'flex', gap: '1rem', padding: '1rem 1.25rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '10px' }}>
            <div style={{ color: '#0c53a0', marginTop: '0.2rem' }}>
              <Mail size={22} />
            </div>
            <div>
              <p style={{ color: '#0c53a0', fontSize: '0.82rem', fontWeight: '700' }}>Email Sent • notifications@eskillveda.com</p>
              <p style={{ color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginTop: '0.15rem' }}>Invoice & Course Access Credentials Dispatched</p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>A formal receipt and course curriculum have been sent to your registered inbox.</p>
            </div>
          </div>

          {/* Simulated SMS */}
          <div style={{ display: 'flex', gap: '1rem', padding: '1rem 1.25rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '10px' }}>
            <div style={{ color: '#b45309', marginTop: '0.2rem' }}>
              <MessageSquare size={22} />
            </div>
            <div>
              <p style={{ color: '#b45309', fontSize: '0.82rem', fontWeight: '700' }}>SMS Notification Sent</p>
              <p style={{ color: 'var(--color-text-primary)', fontSize: '0.9rem', fontWeight: '600', marginTop: '0.15rem' }}>eSkillVeda: Welcome to {course.title}!</p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Your video lectures, notes, and mentor QA channel are now unlocked.</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={handleStartCourse}
          style={{ width: '100%', padding: '1rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}
        >
          <Play size={20} fill="#ffffff" />
          Launch Udemy-Style Course Player
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccessModal;
