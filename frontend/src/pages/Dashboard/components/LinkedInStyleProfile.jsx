import React, { useState } from 'react';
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
  Globe,
  MapPin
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

  // Save to localStorage
  const saveProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem('student_profile_' + (user?.id || 'demo'), JSON.stringify(updated));
    toast.success('Profile saved successfully!', {
      style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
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
        style: { background: '#0f1624', color: '#fff', border: '1px solid #fcd00f' }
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
        style: { background: '#0f1624', color: '#fff', border: '1px solid #0c53a0' }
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
    <div className="linkedin-profile-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* 1. Header Card (Cover, Avatar, Basic Info, AI Polish) */}
      <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        {/* Cover Banner */}
        <div style={{ height: '110px', background: 'linear-gradient(135deg, #0c53a0 0%, #1e40af 50%, #fcd00f 100%)', position: 'relative' }}>
          <button 
            onClick={handleAiWriterEnhance}
            disabled={isAiWritingBio}
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.35rem 0.8rem',
              background: 'rgba(8, 11, 18, 0.8)',
              border: '1px solid #fcd00f',
              color: '#fcd00f',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              fontWeight: '700',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}
          >
            <Sparkles size={14} />
            {isAiWritingBio ? 'AI Polishing...' : 'AI Writer: Polish Profile'}
          </button>
        </div>

        {/* User Info Bar */}
        <div style={{ padding: '0 1.5rem 1.25rem 1.5rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-38px', marginBottom: '0.75rem' }}>
            <div style={{ position: 'relative' }}>
              <img 
                src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"} 
                alt={user?.name || "Student"} 
                style={{ width: '76px', height: '76px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-bg-surface)', boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }} 
              />
              <span style={{ position: 'absolute', bottom: '2px', right: '2px', width: '13px', height: '13px', borderRadius: '50%', background: '#22c55e', border: '2px solid var(--color-bg-surface)' }}></span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.85rem', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', color: 'var(--color-text-primary)', fontSize: '0.8rem', fontWeight: '600' }}>
                <Upload size={14} />
                Upload Resume
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-text-primary)', marginBottom: '0.2rem' }}>
            {user?.name || "Alex Sharma"}
          </h2>
          
          <p style={{ fontSize: '0.88rem', color: '#0c53a0', fontWeight: '600', marginBottom: '0.6rem', lineHeight: '1.4' }}>
            {profile.headline}
          </p>

          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', margin: 0 }}>
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} className="shrink-0 text-amber-500" />
              <span>New Delhi, India</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap size={13} className="shrink-0 text-amber-500" />
              <span>DTU (B.Tech 2027)</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText size={13} className="shrink-0 text-amber-500" />
              <span>Resume: <strong style={{ color: '#0c53a0' }}>{profile.resumeName}</strong></span>
            </span>
          </p>
        </div>
      </div>

      {/* 2. About / Bio with AI Writer */}
      <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            <FileText size={16} color="#0c53a0" />
            About & Summary
          </h3>
          <button 
            onClick={handleAiWriterEnhance}
            disabled={isAiWritingBio}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', background: 'rgba(12, 83, 160, 0.1)', border: '1px solid rgba(12, 83, 160, 0.3)', color: '#0c53a0', borderRadius: '6px', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' }}
          >
            <Sparkles size={13} />
            AI Rewrite
          </button>
        </div>
        <textarea 
          value={profile.bio}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          rows={3}
          style={{ width: '100%', background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '8px', padding: '0.75rem', color: 'var(--color-text-primary)', fontSize: '0.88rem', lineHeight: '1.6', resize: 'vertical' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.6rem' }}>
          <button 
            onClick={() => saveProfile(profile)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.9rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
          >
            <Save size={13} /> Save Summary
          </button>
        </div>
      </div>

      {/* 3. Skills & Interests with AI Suggestion */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {/* Skills Card */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
              <Award size={16} color="#0c53a0" />
              Verified Skills ({profile.skills.length})
            </h3>
            <button 
              onClick={handleAiSuggestSkills}
              disabled={isAiSuggestingSkills}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.3rem 0.65rem', background: 'rgba(12, 83, 160, 0.1)', border: '1px solid rgba(12, 83, 160, 0.3)', color: '#0c53a0', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
            >
              <Sparkles size={12} />
              AI Suggest Skills
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.85rem' }}>
            {profile.skills.map((skill, index) => (
              <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.28rem 0.65rem', background: 'rgba(12, 83, 160, 0.08)', border: '1px solid rgba(12, 83, 160, 0.2)', borderRadius: '9999px', fontSize: '0.8rem', color: 'var(--color-text-primary)' }}>
                {skill}
                <button onClick={() => handleRemoveSkill(skill)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: 0, fontSize: '0.9rem', lineHeight: 1 }}>×</button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: '0.4rem' }}>
            <input 
              type="text" 
              placeholder="Add a new skill (e.g. Next.js)..."
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              style={{ flex: 1, background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.45rem 0.75rem', color: 'var(--color-text-primary)', fontSize: '0.82rem' }}
            />
            <button type="submit" style={{ padding: '0.45rem 0.85rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}>
              Add
            </button>
          </form>
        </div>

        {/* Interests Card */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--color-text-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            <Sparkles size={16} color="#0c53a0" />
            Learning Interests & Goals
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.85rem', marginTop: '0.75rem' }}>
            {profile.interests.map((interest, index) => (
              <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.28rem 0.65rem', background: 'rgba(252, 208, 15, 0.15)', border: '1px solid rgba(252, 208, 15, 0.35)', borderRadius: '9999px', fontSize: '0.8rem', color: 'var(--color-text-primary)' }}>
                {interest}
                <button onClick={() => handleRemoveInterest(interest)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: 0, fontSize: '0.9rem', lineHeight: 1 }}>×</button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddInterest} style={{ display: 'flex', gap: '0.4rem' }}>
            <input 
              type="text" 
              placeholder="Add an interest (e.g. Autonomous Agents)..."
              value={newInterestInput}
              onChange={(e) => setNewInterestInput(e.target.value)}
              style={{ flex: 1, background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.45rem 0.75rem', color: 'var(--color-text-primary)', fontSize: '0.82rem' }}
            />
            <button type="submit" style={{ padding: '0.45rem 0.85rem', background: '#0c53a0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}>
              Add
            </button>
          </form>
        </div>
      </div>

      {/* 4. Experience & Education Timeline */}
      <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border-subtle)', borderRadius: '14px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
          <Briefcase size={16} color="#0c53a0" />
          Experience & Academic Background
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
          {/* Experience items */}
          {profile.experience.map((exp) => (
            <div key={exp.id} style={{ display: 'flex', gap: '0.85rem', padding: '0.85rem', background: 'var(--color-bg-canvas)', borderRadius: '8px', border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(252, 208, 15, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b45309', flexShrink: 0 }}>
                <Briefcase size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ color: 'var(--color-text-primary)', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.15rem' }}>{exp.role}</h4>
                <p style={{ color: '#0c53a0', fontSize: '0.82rem', fontWeight: '600', margin: 0 }}>{exp.company} • <span style={{ color: 'var(--color-text-muted)' }}>{exp.duration}</span></p>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.82rem', marginTop: '0.35rem', lineHeight: '1.5', margin: '0.35rem 0 0 0' }}>{exp.description}</p>
              </div>
            </div>
          ))}

          {/* Education items */}
          {profile.education.map((edu) => (
            <div key={edu.id} style={{ display: 'flex', gap: '0.85rem', padding: '0.85rem', background: 'var(--color-bg-canvas)', borderRadius: '8px', border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(12, 83, 160, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0c53a0', flexShrink: 0 }}>
                <GraduationCap size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ color: 'var(--color-text-primary)', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.15rem' }}>{edu.degree}</h4>
                <p style={{ color: '#0c53a0', fontSize: '0.82rem', fontWeight: '600', margin: 0 }}>{edu.school} • <span style={{ color: 'var(--color-text-muted)' }}>{edu.year}</span></p>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.82rem', marginTop: '0.35rem', margin: '0.35rem 0 0 0' }}>Grade: <strong>{edu.grade}</strong></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LinkedInStyleProfile;
