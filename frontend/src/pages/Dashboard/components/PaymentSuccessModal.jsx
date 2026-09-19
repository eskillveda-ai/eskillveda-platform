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
    <div className="ott-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div 
        className="ott-modal-container" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '680px', padding: '2.5rem', background: '#0b1120', border: '1px solid #22c55e', boxShadow: '0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(34, 197, 94, 0.3)' }}
      >
        <button className="ott-modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {/* Success Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', margin: '0 auto 1rem auto' }}>
            <CheckCircle2 size={36} />
          </div>
          <span style={{ color: '#4ade80', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Payment Successful
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '900', color: '#fff', marginTop: '0.25rem' }}>
            You're Enrolled in {course.title}!
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            Transaction ID: <strong style={{ color: '#fbb03b' }}>{transactionId || '#TXN-' + Date.now().toString().slice(-6)}</strong> • Amount Paid: <strong>₹{course.price}</strong>
          </p>
        </div>

        {/* Notifications Simulation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          {/* Simulated Email */}
          <div style={{ display: 'flex', gap: '1rem', padding: '1rem 1.25rem', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px' }}>
            <div style={{ color: '#60a5fa', marginTop: '0.2rem' }}>
              <Mail size={22} />
            </div>
            <div>
              <p style={{ color: '#93c5fd', fontSize: '0.82rem', fontWeight: '700' }}>Email Sent • notifications@eskillveda.com</p>
              <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '600', marginTop: '0.15rem' }}>Invoice & Course Access Credentials Dispatched</p>
              <p style={{ color: '#cbd5e1', fontSize: '0.8rem', marginTop: '0.25rem' }}>A formal receipt and course curriculum have been sent to your registered inbox.</p>
            </div>
          </div>

          {/* Simulated SMS */}
          <div style={{ display: 'flex', gap: '1rem', padding: '1rem 1.25rem', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px' }}>
            <div style={{ color: '#fbb03b', marginTop: '0.2rem' }}>
              <MessageSquare size={22} />
            </div>
            <div>
              <p style={{ color: '#fbb03b', fontSize: '0.82rem', fontWeight: '700' }}>SMS Notification Sent</p>
              <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '600', marginTop: '0.15rem' }}>eSkillVeda: Welcome to {course.title}!</p>
              <p style={{ color: '#cbd5e1', fontSize: '0.8rem', marginTop: '0.25rem' }}>Your video lectures, notes, and mentor QA channel are now unlocked.</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={handleStartCourse}
          style={{ width: '100%', padding: '1rem', background: 'linear-gradient(135deg, #fbb03b, #f59e0b)', color: '#080b12', border: 'none', borderRadius: '10px', fontWeight: '900', fontSize: '1.05rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', boxShadow: '0 6px 25px rgba(251, 176, 59, 0.4)' }}
        >
          <Play size={20} fill="#080b12" />
          Launch Udemy-Style Course Player
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccessModal;
