import React, { useState } from 'react';
import { Users, CheckCircle, Clock, Award, MessageSquare, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const mockMentees = [
  {
    id: 1,
    name: "Alex Sharma",
    email: "alex.sharma@dtu.ac.in",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    courseTitle: "Generative AI & LLM Engineering Masterclass",
    progress: 75,
    completedEpisodes: "3 of 5",
    currentModule: "Episode 4: Autonomous Agents & Tool Calling",
    lastActive: "2 hours ago",
    status: "On Track"
  },
  {
    id: 2,
    name: "Priya Menon",
    email: "priya.m@techcorp.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
    courseTitle: "Generative AI & LLM Engineering Masterclass",
    progress: 40,
    completedEpisodes: "2 of 5",
    currentModule: "Episode 3: Vector Embeddings & High-Scale Search",
    lastActive: "1 day ago",
    status: "Active"
  },
  {
    id: 3,
    name: "Rohan Varma",
    email: "rohan.varma@gmail.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
    courseTitle: "Full-Stack React 19 & Next.js 15 Masterclass",
    progress: 100,
    completedEpisodes: "4 of 4",
    currentModule: "Completed • Certificate Issued",
    lastActive: "3 days ago",
    status: "Graduated"
  }
];

const MentorStudentsProgress = () => {
  const [mentees] = useState(mockMentees);

  const handleSendFeedback = (mentee) => {
    toast.success(`Feedback ping sent to ${mentee.name}!`, {
      style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
    });
  };

  return (
    <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ color: '#0c53a0', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Mentee Analytics
          </span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '0.2rem' }}>
            Student Course Progress & Reviews
          </h3>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          <span>Total Mentees: <strong style={{ color: 'var(--color-text-primary)' }}>{mentees.length}</strong></span>
          <span>Avg Completion: <strong style={{ color: '#22c55e' }}>71.6%</strong></span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {mentees.map((mentee) => (
          <div 
            key={mentee.id} 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '12px', flexWrap: 'wrap', gap: '1rem' }}
          >
            {/* Student Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: '240px' }}>
              <img 
                src={mentee.avatar} 
                alt={mentee.name} 
                style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fcd00f' }} 
              />
              <div>
                <h4 style={{ color: 'var(--color-text-primary)', fontSize: '1rem', fontWeight: '700', marginBottom: '0.2rem' }}>{mentee.name}</h4>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{mentee.email}</p>
              </div>
            </div>

            {/* Course & Module */}
            <div style={{ minWidth: '220px' }}>
              <p style={{ color: '#0c53a0', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.25rem' }}>{mentee.courseTitle}</p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>{mentee.currentModule}</p>
            </div>

            {/* Progress Bar */}
            <div style={{ minWidth: '160px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '0.35rem' }}>
                <span>{mentee.completedEpisodes}</span>
                <strong style={{ color: mentee.progress === 100 ? '#22c55e' : '#0c53a0' }}>{mentee.progress}%</strong>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'var(--color-border-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
                <div 
                  style={{ width: `${mentee.progress}%`, height: '100%', background: mentee.progress === 100 ? '#22c55e' : 'linear-gradient(90deg, #0c53a0, #fcd00f)', borderRadius: '9999px' }} 
                />
              </div>
            </div>

            {/* Actions */}
            <button 
              onClick={() => handleSendFeedback(mentee)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 1rem', background: 'rgba(12, 83, 160, 0.1)', border: '1px solid rgba(12, 83, 160, 0.3)', color: '#0c53a0', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
            >
              <MessageSquare size={14} /> Send Note
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MentorStudentsProgress;
