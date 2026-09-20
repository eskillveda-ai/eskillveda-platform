import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Upload, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Briefcase, 
  GraduationCap, 
  Award, 
  FileText, 
  Edit3, 
  Save, 
  Link as LinkIcon, 
  Github, 
  Linkedin, 
  Globe 
} from 'lucide-react';
import toast from 'react-hot-toast';

const initialProfileState = {
  headline: "Aspiring AI Engineer & Full-Stack Developer | Passionate about LLMs & System Architecture",
  bio: "Computer Science student with strong hands-on interest in Generative AI, Retrieval-Augmented Generation (RAG), and building scalable modern web applications with React, FastAPI, and PostgreSQL.",
  interests: ["Generative AI", "Full-Stack Development", "Cloud Computing", "Vector Databases", "System Design"],
  skills: ["Python", "React", "FastAPI", "PostgreSQL", "LangChain", "Docker", "Git", "TypeScript"],
  education: [
    { id: 1, school: "Delhi Technological University", degree: "B.Tech in Computer Science & Engineering", year: "2023 - 2027", grade: "8.9 CGPA" }
  ],
  experience: [
    { id: 1, company: "AI Innovators Lab", role: "Full-Stack Intern", duration: "May 2025 - Aug 2025", description: "Built RAG chatbots with FastAPI and LangChain, reducing query latency by 35%." }
  ],
  resumeName: "Alex_Sharma_Resume.pdf",
  linkedin: "https://linkedin.com/in/alex-sharma-ai",
  github: "https://github.com/alex-sharma-dev",
  portfolio: "https://alexsharma.dev"
};

const LinkedInStyleProfile = ({ user }) => {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('student_profile_' + (user?.id || 'demo'));
    return saved ? JSON.parse(saved) : initialProfileState;
  });

  const [isAiWritingBio, setIsAiWritingBio] = useState(false);
  const [isAiSuggestingSkills, setIsAiSuggestingSkills] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [newInterestInput, setNewInterestInput] = useState('');

  // Education form modal/toggle
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduForm, setEduForm] = useState({ school: '', degree: '', year: '', grade: '' });

  // Experience form modal/toggle
  const [showExpForm, setShowExpForm] = useState(false);
  const [expForm, setExpForm] = useState({ company: '', role: '', duration: '', description: '' });

  // Save to localStorage
  const saveProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem('student_profile_' + (user?.id || 'demo'), JSON.stringify(updated));
    toast.success('Profile saved successfully!', {
      style: { background: '#0f1624', color: '#fff', border: '1px solid #fbb03b' }
    });
  };

  // AI Writer Agent: Polish Bio & Headline
  const handleAiWriterEnhance = () => {
    setIsAiWritingBio(true);
    setTimeout(() => {
      const enhancedBio = `Dynamic Full-Stack & AI Engineer specializing in production-grade LLM architectures, RAG pipelines, and microservice backend systems. Proficient in React 19, FastAPI, PostgreSQL, and LangChain with a proven track record of shipping scalable intelligent web applications. Committed to clean code, agile engineering, and continuous learning.`;
      const enhancedHeadline = `Full-Stack & AI Engineer | Building Scalable RAG Pipelines & Modern Web Apps | React • FastAPI • Postgres`;
      
      const updated = {
        ...profile,
        bio: enhancedBio,
        headline: enhancedHeadline
      };
      saveProfile(updated);
      setIsAiWritingBio(false);
      toast.success('AI Writer Agent enhanced your Headline & Bio!', {
        icon: '✨',
        style: { background: '#0f1624', color: '#fff', border: '1px solid #fbb03b' }
      });
    }, 1200);
  };

  // AI Agent: Suggest Skills
  const handleAiSuggestSkills = () => {
    setIsAiSuggestingSkills(true);
    setTimeout(() => {
      const suggested = ["PyTorch", "Next.js 15", "Redis Caching", "Kubernetes", "Tailwind CSS", "GraphQL"];
      const newSkills = Array.from(new Set([...profile.skills, ...suggested]));
      const updated = { ...profile, skills: newSkills };
      saveProfile(updated);
      setIsAiSuggestingSkills(false);
      toast.success('AI Agent added 6 in-demand skills matching your profile!', {
        icon: '🚀',
        style: { background: '#0f1624', color: '#fff', border: '1px solid #3b82f6' }
      });
    }, 1000);
  };

  // Add Skill
  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    if (!profile.skills.includes(newSkillInput.trim())) {
      const updated = { ...profile, skills: [...profile.skills, newSkillInput.trim()] };
      saveProfile(updated);
    }
    setNewSkillInput('');
  };

  // Remove Skill
  const handleRemoveSkill = (skillToRemove) => {
    const updated = { ...profile, skills: profile.skills.filter(s => s !== skillToRemove) };
    saveProfile(updated);
  };

  // Add Interest
  const handleAddInterest = (e) => {
    e.preventDefault();
    if (!newInterestInput.trim()) return;
    if (!profile.interests.includes(newInterestInput.trim())) {
      const updated = { ...profile, interests: [...profile.interests, newInterestInput.trim()] };
      saveProfile(updated);
    }
    setNewInterestInput('');
  };

  // Remove Interest
  const handleRemoveInterest = (interestToRemove) => {
    const updated = { ...profile, interests: profile.interests.filter(i => i !== interestToRemove) };
    saveProfile(updated);
  };

  // Handle Resume Upload Simulation
  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      toast.loading('AI Agent parsing resume...', { id: 'resume-parse' });
      setTimeout(() => {
        toast.success(`Resume "${file.name}" uploaded and parsed!`, { id: 'resume-parse' });
        saveProfile({ ...profile, resumeName: file.name });
      }, 1500);
    }
  };

  return (
    <div className="linkedin-profile-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* 1. Header Card (Cover, Avatar, Basic Info, AI Polish) */}
      <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        {/* Cover Banner */}
        <div style={{ height: '140px', background: 'linear-gradient(135deg, #0c53a0 0%, #1e40af 50%, #fbb03b 100%)', position: 'relative' }}>
          <button 
            onClick={handleAiWriterEnhance}
            disabled={isAiWritingBio}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: 'rgba(8, 11, 18, 0.85)',
              border: '1px solid #fbb03b',
              color: '#fbb03b',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: '700',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 4px 15px rgba(251, 176, 59, 0.3)'
            }}
          >
            <Sparkles size={16} />
            {isAiWritingBio ? 'AI Writer Polishing...' : 'AI Writer: Polish Profile'}
          </button>
        </div>

        {/* User Info Bar */}
        <div style={{ padding: '0 2rem 2rem 2rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-50px', marginBottom: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <img 
                src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"} 
                alt={user?.name || "Student"} 
                style={{ width: '105px', height: '105px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #0f1624', boxShadow: '0 4px 15px rgba(0,0,0,0.5)' }} 
              />
              <span style={{ position: 'absolute', bottom: '6px', right: '6px', width: '16px', height: '16px', borderRadius: '50%', background: '#22c55e', border: '3px solid #0f1624' }}></span>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem', fontWeight: '600' }}>
                <Upload size={15} />
                Upload Resume
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fff', marginBottom: '0.3rem' }}>
            {user?.name || "Alex Sharma"}
          </h2>
          
          <p style={{ fontSize: '1rem', color: '#fbb03b', fontWeight: '600', marginBottom: '0.75rem', lineHeight: '1.4' }}>
            {profile.headline}
          </p>

          <p style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <span>📍 New Delhi, India</span>
            <span>🎓 DTU (B.Tech 2027)</span>
            <span>📄 Resume: <strong style={{ color: '#38bdf8' }}>{profile.resumeName}</strong></span>
          </p>
        </div>
      </div>

      {/* 2. About / Bio with AI Writer */}
      <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '16px', padding: '1.75rem', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="#fbb03b" />
            About & Summary
          </h3>
          <button 
            onClick={handleAiWriterEnhance}
            disabled={isAiWritingBio}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.85rem', background: 'rgba(251, 176, 59, 0.15)', border: '1px solid #fbb03b', color: '#fbb03b', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
          >
            <Sparkles size={14} />
            AI Rewrite
          </button>
        </div>
        <textarea 
          value={profile.bio}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          rows={4}
          style={{ width: '100%', background: 'rgba(8, 11, 18, 0.75)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', padding: '1rem', color: '#e2e8f0', fontSize: '0.95rem', lineHeight: '1.6', resize: 'vertical' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
          <button 
            onClick={() => saveProfile(profile)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 1rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
          >
            <Save size={14} /> Save Summary
          </button>
        </div>
      </div>

      {/* 3. Skills & Interests with AI Suggestion */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Skills Card */}
        <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} color="#fbb03b" />
              Verified Skills ({profile.skills.length})
            </h3>
            <button 
              onClick={handleAiSuggestSkills}
              disabled={isAiSuggestingSkills}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', background: 'rgba(59, 130, 246, 0.2)', border: '1px solid #3b82f6', color: '#60a5fa', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
            >
              <Sparkles size={13} />
              AI Suggest Skills
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
            {profile.skills.map((skill, index) => (
              <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.75rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '9999px', fontSize: '0.85rem', color: '#e2e8f0' }}>
                {skill}
                <button onClick={() => handleRemoveSkill(skill)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0, fontSize: '1rem', lineHeight: 1 }}>×</button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Add a new skill (e.g. Next.js)..."
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              style={{ flex: 1, background: 'rgba(8, 11, 18, 0.7)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
            />
            <button type="submit" style={{ padding: '0.5rem 0.9rem', background: '#fbb03b', color: '#080b12', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}>
              Add
            </button>
          </form>
        </div>

        {/* Interests Card */}
        <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '16px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#3b82f6" />
            Learning Interests & Goals
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
            {profile.interests.map((interest, index) => (
              <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.75rem', background: 'rgba(12, 83, 160, 0.25)', border: '1px solid rgba(59, 130, 246, 0.35)', borderRadius: '9999px', fontSize: '0.85rem', color: '#93c5fd' }}>
                {interest}
                <button onClick={() => handleRemoveInterest(interest)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0, fontSize: '1rem', lineHeight: 1 }}>×</button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddInterest} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Add an interest (e.g. Autonomous Agents)..."
              value={newInterestInput}
              onChange={(e) => setNewInterestInput(e.target.value)}
              style={{ flex: 1, background: 'rgba(8, 11, 18, 0.7)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
            />
            <button type="submit" style={{ padding: '0.5rem 0.9rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}>
              Add
            </button>
          </form>
        </div>
      </div>

      {/* 4. Experience & Education Timeline */}
      <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Briefcase size={18} color="#fbb03b" />
          Experience & Academic Background
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Experience items */}
          {profile.experience.map((exp) => (
            <div key={exp.id} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(251, 176, 59, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbb03b' }}>
                <Briefcase size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '0.2rem' }}>{exp.role}</h4>
                <p style={{ color: '#93c5fd', fontSize: '0.85rem', fontWeight: '600' }}>{exp.company} • <span style={{ color: '#94a3b8' }}>{exp.duration}</span></p>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginTop: '0.4rem', lineHeight: '1.5' }}>{exp.description}</p>
              </div>
            </div>
          ))}

          {/* Education items */}
          {profile.education.map((edu) => (
            <div key={edu.id} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                <GraduationCap size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '0.2rem' }}>{edu.degree}</h4>
                <p style={{ color: '#fbb03b', fontSize: '0.85rem', fontWeight: '600' }}>{edu.school} • <span style={{ color: '#94a3b8' }}>{edu.year}</span></p>
                <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginTop: '0.4rem' }}>Grade: <strong>{edu.grade}</strong></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LinkedInStyleProfile;
