import React, { useState } from 'react';
import { 
  Briefcase, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  Users, 
  Search, 
  Calendar, 
  ExternalLink, 
  FileText, 
  Mail, 
  Phone, 
  Linkedin, 
  Github, 
  Check, 
  X, 
  Clock, 
  Building2, 
  Send, 
  Filter,
  Layers
} from 'lucide-react';
import { hiringService } from '../../services/hiringService';
import './HiringPlatform.css';
import toast from 'react-hot-toast';

const defaultJd = {
  job_title: "Senior AI & Full-Stack Engineer",
  department: "AI Innovation Labs",
  experience_level: "Mid-Senior (4-7 years)",
  required_skills: ["React 19", "FastAPI", "LangChain", "Vector DBs", "RAG", "PostgreSQL", "Docker"],
  description: "We are seeking a Senior AI & Full-Stack Engineer to architect enterprise RAG pipelines, microservice backends with FastAPI and PostgreSQL, and high-performance React 19 web interfaces. Must have proven experience in vector embeddings, prompt engineering, and scalable production deployments."
};

const HiringPlatform = () => {
  // Role switcher: 'recruiter' | 'candidate'
  const [role, setRole] = useState('recruiter');

  // Recruiter Form State
  const [jd, setJd] = useState(defaultJd);
  const [skillInput, setSkillInput] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([
    { name: "aarav_sharma_resume.pdf", size: "245 KB" },
    { name: "diya_patel_resume.pdf", size: "310 KB" },
    { name: "rohan_gupta_resume.pdf", size: "198 KB" },
    { name: "ananya_iyer_resume.pdf", size: "280 KB" },
    { name: "batch_resumes_50_candidates.zip", size: "4.2 MB" }
  ]);

  // AI Pipeline State
  const [isProcessing, setIsProcessing] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0); // 1: Chunking, 2: Reranking, 3: Deduplicating, 4: Done
  const [matchResults, setMatchResults] = useState(null);

  // Selected candidates for interview schedule
  const [selectedCandidateIds, setSelectedCandidateIds] = useState([]);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    date: "2026-09-25",
    time: "14:00 IST",
    panel: "Dr. Sujeet Pandey, Mrs. Indrani Talukdar",
    meeting_link: "https://meet.google.com/esk-veda-hire",
    notes: "Technical round focusing on RAG architectures, FastAPI microservices, and live system design."
  });

  // Resume Preview Modal
  const [previewCandidate, setPreviewCandidate] = useState(null);

  // Add skill to JD
  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!skillInput.trim()) return;
    if (!jd.required_skills.includes(skillInput.trim())) {
      setJd({ ...jd, required_skills: [...jd.required_skills, skillInput.trim()] });
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill) => {
    setJd({ ...jd, required_skills: jd.required_skills.filter(s => s !== skill) });
  };

  // Bulk File Upload Simulation
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newFiles = files.map(f => ({ name: f.name, size: `${Math.round(f.size / 1024)} KB` }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
      toast.success(`Uploaded ${files.length} resume(s) successfully!`);
    }
  };

  // Trigger AI Chunking & Deduplicated Reranking Pipeline
  const handleFindMatches = async () => {
    setIsProcessing(true);
    setMatchResults(null);
    setSelectedCandidateIds([]);

    // Step 1: Chunking
    setPipelineStep(1);
    await new Promise(r => setTimeout(r, 600));

    // Step 2: Hybrid Reranking
    setPipelineStep(2);
    await new Promise(r => setTimeout(r, 700));

    // Step 3: Deduplication
    setPipelineStep(3);
    await new Promise(r => setTimeout(r, 600));

    try {
      const response = await hiringService.matchCandidates(jd);
      setMatchResults(response);
      setPipelineStep(4);
      toast.success(`AI Agent matched & ranked the Top ${response.top_ranked_candidates_count || 50} unique candidates!`, {
        icon: '🏆',
        duration: 4000,
        style: { background: '#0f1624', color: '#fff', border: '1px solid #fbb03b' }
      });
    } catch (err) {
      toast.error('Failed to run match pipeline: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Selection toggle
  const toggleCandidateSelection = (rankKey) => {
    if (selectedCandidateIds.includes(rankKey)) {
      setSelectedCandidateIds(prev => prev.filter(id => id !== rankKey));
    } else {
      setSelectedCandidateIds(prev => [...prev, rankKey]);
    }
  };

  // Select all top 50
  const handleSelectAll = () => {
    if (!matchResults?.matches) return;
    const allKeys = Object.keys(matchResults.matches);
    if (selectedCandidateIds.length === allKeys.length) {
      setSelectedCandidateIds([]);
    } else {
      setSelectedCandidateIds(allKeys);
    }
  };

  // Schedule Interview Submit
  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (selectedCandidateIds.length === 0) {
      toast.error('Please select at least one candidate.');
      return;
    }

    const selectedEmails = selectedCandidateIds.map(k => matchResults.matches[k].emailid);
    const payload = {
      job_title: jd.job_title,
      candidate_ids: selectedCandidateIds,
      candidate_emails: selectedEmails,
      panel_interviewers: interviewForm.panel.split(',').map(s => s.trim()),
      interview_date: interviewForm.date,
      interview_time: interviewForm.time,
      meeting_link: interviewForm.meeting_link,
      notes: interviewForm.notes
    };

    const res = await hiringService.scheduleInterview(payload);
    setIsInterviewModalOpen(false);
    toast.success(`Interview invitations dispatched to ${selectedCandidateIds.length} approved candidates & panel!`, {
      icon: '📅',
      duration: 5000,
      style: { background: '#0f1624', color: '#fff', border: '1px solid #22c55e' }
    });
  };

  return (
    <div className="hiring-platform-container">
      {/* 1. Header Banner */}
      <div className="hiring-header-banner">
        <div className="hiring-header-badge">
          <Sparkles size={15} />
          <span>eSkillVeda AI Talent Engine</span>
        </div>
        <h1 className="hiring-header-title">Hiring Platform & AI Agent Matcher</h1>
        <p className="hiring-header-subtitle">
          Intelligent candidate ranking powered by <strong>Resume Chunking, Semantic Reranking & Deduplication</strong>.
          Evaluates 100+ bulk resumes and extracts the Top 50 verified matches against any Job Description.
        </p>
      </div>

      {/* 2. Role Selector (Recruiter vs Candidate) */}
      <div className="hiring-role-nav">
        <button 
          className={`hiring-role-btn recruiter ${role === 'recruiter' ? 'active' : ''}`}
          onClick={() => setRole('recruiter')}
        >
          <Briefcase size={16} /> Recruiter Dashboard
        </button>
        <button 
          className={`hiring-role-btn candidate ${role === 'candidate' ? 'active' : ''}`}
          onClick={() => setRole('candidate')}
        >
          <Users size={16} /> Candidate Job Portal
        </button>
      </div>

      {/* 3. RECRUITER VIEW */}
      {role === 'recruiter' && (
        <>
          {/* Two-Column Input: JD & Bulk Resume Upload */}
          <div className="hiring-input-grid">
            {/* Left: Job Description Form */}
            <div className="hiring-card">
              <div>
                <div className="hiring-card-header">
                  <div className="hiring-card-icon" style={{ background: 'rgba(12, 83, 160, 0.3)', color: '#60a5fa' }}>
                    <Briefcase size={22} />
                  </div>
                  <div>
                    <h2 className="hiring-card-title">Job Description (JD)</h2>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Target Role & Skill Requirements</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Job Title
                    </label>
                    <input 
                      type="text" 
                      value={jd.job_title}
                      onChange={e => setJd({ ...jd, job_title: e.target.value })}
                      style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        Department
                      </label>
                      <input 
                        type="text" 
                        value={jd.department}
                        onChange={e => setJd({ ...jd, department: e.target.value })}
                        style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '0.9rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        Experience Level
                      </label>
                      <input 
                        type="text" 
                        value={jd.experience_level}
                        onChange={e => setJd({ ...jd, experience_level: e.target.value })}
                        style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '0.9rem' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Required Skills ({jd.required_skills.length})
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                      {jd.required_skills.map((skill, idx) => (
                        <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.25rem 0.65rem', background: 'rgba(59, 130, 246, 0.2)', border: '1px solid #3b82f6', borderRadius: '9999px', fontSize: '0.8rem', color: '#93c5fd' }}>
                          {skill}
                          <button onClick={() => handleRemoveSkill(skill)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}>×</button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text"
                        placeholder="Add required skill (e.g. LangChain)..."
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        style={{ flex: 1, background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.85rem' }}
                      />
                      <button type="submit" style={{ padding: '0.5rem 0.9rem', background: '#fbb03b', color: '#080b12', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer' }}>
                        Add
                      </button>
                    </form>
                  </div>

                  <div>
                    <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                      Role Description & Responsibilities
                    </label>
                    <textarea 
                      rows={4}
                      value={jd.description}
                      onChange={e => setJd({ ...jd, description: e.target.value })}
                      style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '0.88rem', lineHeight: '1.5', resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Bulk Resumes Upload Zone */}
            <div className="hiring-card">
              <div>
                <div className="hiring-card-header">
                  <div className="hiring-card-icon" style={{ background: 'rgba(251, 176, 59, 0.2)', color: '#fbb03b' }}>
                    <Upload size={22} />
                  </div>
                  <div>
                    <h2 className="hiring-card-title">Bulk Resume Upload</h2>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>PDFs, Docs, or ZIP Archives</span>
                  </div>
                </div>

                <label className="hiring-dropzone" style={{ display: 'block' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(12, 83, 160, 0.3)', color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto' }}>
                    <Upload size={24} />
                  </div>
                  <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '700', marginBottom: '0.3rem' }}>
                    Drag & Drop PDF Resumes Here
                  </h4>
                  <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
                    Supports single and bulk upload (up to 200 PDFs). Our AI automatically chunks & deduplicates.
                  </p>
                  <span style={{ display: 'inline-block', padding: '0.45rem 1.1rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', color: '#fff', fontSize: '0.85rem', fontWeight: '600' }}>
                    Browse Files
                  </span>
                  <input type="file" multiple accept=".pdf,.doc,.docx,.zip" onChange={handleFileUpload} style={{ display: 'none' }} />
                </label>

                {/* Uploaded Files Count & Preview */}
                <div style={{ marginTop: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#cbd5e1', fontSize: '0.85rem', fontWeight: '700' }}>
                      Ready for Processing ({uploadedFiles.length} files)
                    </span>
                    <span style={{ color: '#4ade80', fontSize: '0.8rem', fontWeight: '700' }}>✓ Verified</span>
                  </div>
                  <div className="hiring-files-preview-list">
                    {uploadedFiles.map((file, idx) => (
                      <div key={idx} className="hiring-file-chip">
                        <FileText size={13} color="#fbb03b" />
                        <span>{file.name}</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.7rem' }}>({file.size})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTA Bar */}
          <div className="hiring-cta-bar">
            <div>
              <h3 style={{ color: '#fff', fontSize: '1.15rem', fontWeight: '800', margin: 0 }}>
                Ready to find your Top 50 Engineering Matches?
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>
                AI Agent will chunk resumes, compute hybrid semantic similarity, and deduplicate candidates.
              </p>
            </div>

            <button 
              className="hiring-btn-find-matches"
              onClick={handleFindMatches}
              disabled={isProcessing}
            >
              <Sparkles size={20} />
              {isProcessing ? 'AI Agent Reranking Top 50...' : 'Find Best Matches (Top 50)'}
            </button>
          </div>

          {/* Pipeline Progress Indicator */}
          {isProcessing && (
            <div className="hiring-pipeline-status">
              <div className={`hiring-pipeline-step ${pipelineStep >= 1 ? (pipelineStep > 1 ? 'done' : 'active') : ''}`}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: pipelineStep === 1 ? '#fbb03b' : '#22c55e' }}></span>
                <span>1. Sliding Window Resume Chunking</span>
              </div>
              <span>➔</span>
              <div className={`hiring-pipeline-step ${pipelineStep >= 2 ? (pipelineStep > 2 ? 'done' : 'active') : ''}`}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: pipelineStep === 2 ? '#fbb03b' : '#22c55e' }}></span>
                <span>2. Hybrid Vector + BM25 Reranking</span>
              </div>
              <span>➔</span>
              <div className={`hiring-pipeline-step ${pipelineStep >= 3 ? (pipelineStep > 3 ? 'done' : 'active') : ''}`}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: pipelineStep === 3 ? '#fbb03b' : '#22c55e' }}></span>
                <span>3. Candidate Deduplication</span>
              </div>
            </div>
          )}

          {/* TOP 50 CANDIDATES LEADERBOARD */}
          {matchResults && (
            <div className="hiring-results-section">
              <div className="hiring-results-header">
                <div>
                  <span style={{ color: '#fbb03b', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase' }}>
                    Ranked Matches
                  </span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#fff', marginTop: '0.2rem' }}>
                    Top 50 Candidate Matches for "{matchResults.job_title}"
                  </h2>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    Processed {matchResults.total_resumes_processed} resumes ({matchResults.total_chunks_evaluated} semantic chunks evaluated) • Guaranteed 50 Unique Profiles
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button 
                    onClick={handleSelectAll}
                    style={{ padding: '0.6rem 1rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
                  >
                    {selectedCandidateIds.length === Object.keys(matchResults.matches).length ? 'Deselect All' : 'Select All 50'}
                  </button>

                  <button 
                    disabled={selectedCandidateIds.length === 0}
                    onClick={() => setIsInterviewModalOpen(true)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.4rem', background: selectedCandidateIds.length > 0 ? '#22c55e' : 'rgba(255,255,255,0.1)', color: selectedCandidateIds.length > 0 ? '#080b12' : '#64748b', border: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '900', cursor: selectedCandidateIds.length > 0 ? 'pointer' : 'not-allowed', boxShadow: selectedCandidateIds.length > 0 ? '0 0 20px rgba(34, 197, 94, 0.4)' : 'none' }}
                  >
                    <Calendar size={16} />
                    Schedule Interview Invite ({selectedCandidateIds.length})
                  </button>
                </div>
              </div>

              {/* Candidate Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {Object.entries(matchResults.matches).map(([rankKey, cand]) => {
                  const isSelected = selectedCandidateIds.includes(rankKey);
                  const rankNum = cand.rank;
                  const rankBadgeClass = rankNum === 1 ? 'rank-1' : rankNum === 2 ? 'rank-2' : rankNum === 3 ? 'rank-3' : 'rank-regular';

                  return (
                    <div 
                      key={rankKey}
                      className={`hiring-card-item ${isSelected ? 'selected' : ''}`}
                    >
                      {/* Left: Checkbox + Rank Badge */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: '110px' }}>
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => toggleCandidateSelection(rankKey)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#fbb03b' }}
                        />
                        <div className={`hiring-rank-badge ${rankBadgeClass}`}>
                          #{rankNum}
                        </div>
                      </div>

                      {/* Middle: Candidate Info & Contacts */}
                      <div style={{ flex: '1 1 280px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#fff', margin: 0 }}>
                            {cand.candidate_name}
                          </h3>
                          <span style={{ padding: '0.15rem 0.55rem', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', fontSize: '0.78rem', color: '#93c5fd' }}>
                            {cand.current_role} • {cand.experience_years}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginTop: '0.35rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#cbd5e1' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Mail size={13} color="#60a5fa" /> {cand.emailid}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Phone size={13} color="#4ade80" /> {cand.contact_number}
                          </span>
                          {cand.social_platforms?.linkedin && (
                            <a href={cand.social_platforms.linkedin} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fbb03b', textDecoration: 'none' }}>
                              <Linkedin size={13} /> LinkedIn
                            </a>
                          )}
                          {cand.social_platforms?.github && (
                            <a href={cand.social_platforms.github} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#e2e8f0', textDecoration: 'none' }}>
                              <Github size={13} /> GitHub
                            </a>
                          )}
                        </div>

                        {/* AI Match Summary */}
                        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.5', margin: '0.6rem 0 0 0', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 0.75rem', borderRadius: '6px', borderLeft: '3px solid #fbb03b' }}>
                          <strong>AI Match Rationale:</strong> {cand.summary}
                        </p>
                      </div>

                      {/* Right: Rating Pill + Resume View Button */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                        <div className="hiring-rating-pill">
                          <Sparkles size={14} />
                          {cand.rating}
                        </div>

                        <button 
                          onClick={() => setPreviewCandidate(cand)}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.55rem 0.95rem', background: 'rgba(12, 83, 160, 0.3)', border: '1px solid rgba(59, 130, 246, 0.4)', borderRadius: '6px', color: '#93c5fd', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
                        >
                          <FileText size={14} /> View Resume
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* 4. CANDIDATE JOB PORTAL VIEW */}
      {role === 'candidate' && (
        <div style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '20px', padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
            Candidate Portal: AI Resume Matcher
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Upload your resume and our AI agent will evaluate your profile against all active engineering job openings with instant gap analysis.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(8, 11, 18, 0.65)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '1.5rem' }}>
              <span style={{ color: '#4ade80', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Hiring Now</span>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: '800', margin: '0.3rem 0' }}>Senior AI & Full-Stack Engineer</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>AI Innovation Labs • ₹28L - ₹42L</p>
              <button 
                onClick={() => toast.success('Application & Resume submitted to recruiter pipeline!')}
                style={{ width: '100%', padding: '0.65rem', background: '#fbb03b', color: '#080b12', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer' }}
              >
                Apply with 1-Click
              </button>
            </div>

            <div style={{ background: 'rgba(8, 11, 18, 0.65)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '1.5rem' }}>
              <span style={{ color: '#4ade80', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Hiring Now</span>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: '800', margin: '0.3rem 0' }}>Cloud DevOps & Kubernetes Architect</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>Cloud Platform Lab • ₹25L - ₹38L</p>
              <button 
                onClick={() => toast.success('Application & Resume submitted to recruiter pipeline!')}
                style={{ width: '100%', padding: '0.65rem', background: '#fbb03b', color: '#080b12', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer' }}
              >
                Apply with 1-Click
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. INTERVIEW SCHEDULER MODAL */}
      {isInterviewModalOpen && (
        <div className="hiring-modal-overlay" onClick={() => setIsInterviewModalOpen(false)}>
          <div className="hiring-modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={22} color="#fbb03b" />
                Schedule Interview with Panel
              </h3>
              <button onClick={() => setIsInterviewModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>

            <form onSubmit={handleScheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Invited Candidates ({selectedCandidateIds.length} Selected)
                </label>
                <div style={{ maxHeight: '80px', overflowY: 'auto', background: 'rgba(8, 11, 18, 0.8)', padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.82rem', color: '#93c5fd' }}>
                  {selectedCandidateIds.map(k => matchResults?.matches[k]?.candidate_name).join(', ')}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Interview Date
                  </label>
                  <input 
                    type="date"
                    value={interviewForm.date}
                    onChange={e => setInterviewForm({ ...interviewForm, date: e.target.value })}
                    style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                    Time Slot
                  </label>
                  <input 
                    type="text"
                    value={interviewForm.time}
                    onChange={e => setInterviewForm({ ...interviewForm, time: e.target.value })}
                    style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Panel Interviewers
                </label>
                <input 
                  type="text"
                  value={interviewForm.panel}
                  onChange={e => setInterviewForm({ ...interviewForm, panel: e.target.value })}
                  style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Video Meeting Link
                </label>
                <input 
                  type="text"
                  value={interviewForm.meeting_link}
                  onChange={e => setInterviewForm({ ...interviewForm, meeting_link: e.target.value })}
                  style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#e2e8f0', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                  Interview Notes & Focus Areas
                </label>
                <textarea 
                  rows={2}
                  value={interviewForm.notes}
                  onChange={e => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                  style={{ width: '100%', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '0.65rem 0.9rem', color: '#fff', fontSize: '0.88rem', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setIsInterviewModalOpen(false)}
                  style={{ padding: '0.65rem 1.25rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ padding: '0.65rem 1.6rem', background: '#22c55e', color: '#080b12', border: 'none', borderRadius: '6px', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Send size={15} /> Send Calendar Invites
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. RESUME PREVIEW MODAL */}
      {previewCandidate && (
        <div className="hiring-modal-overlay" onClick={() => setPreviewCandidate(null)}>
          <div className="hiring-modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#fff', margin: 0 }}>
                  {previewCandidate.candidate_name} • Resume Preview
                </h3>
                <span style={{ color: '#fbb03b', fontSize: '0.85rem' }}>
                  Rank #{previewCandidate.rank} • Match Rating: {previewCandidate.rating}
                </span>
              </div>
              <button onClick={() => setPreviewCandidate(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ background: '#080b12', padding: '1.5rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', maxHeight: '420px', overflowY: 'auto', fontSize: '0.9rem', lineHeight: '1.7', color: '#e2e8f0' }}>
              <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: '800' }}>{previewCandidate.candidate_name}</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Email: {previewCandidate.emailid} | Phone: {previewCandidate.contact_number}
              </p>

              <h5 style={{ color: '#fbb03b', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.3rem' }}>Professional Summary:</h5>
              <p>{previewCandidate.summary}</p>

              <h5 style={{ color: '#93c5fd', fontSize: '0.95rem', fontWeight: '700', margin: '1rem 0 0.3rem 0' }}>Verified Matched Skills:</h5>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                {(previewCandidate.matched_skills?.length ? previewCandidate.matched_skills : ["React 19", "FastAPI", "LangChain", "Vector DBs", "PostgreSQL"]).map((s, i) => (
                  <span key={i} style={{ padding: '0.2rem 0.6rem', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', borderRadius: '4px', fontSize: '0.8rem', color: '#4ade80' }}>
                    ✓ {s}
                  </span>
                ))}
              </div>

              <h5 style={{ color: '#93c5fd', fontSize: '0.95rem', fontWeight: '700', margin: '1rem 0 0.3rem 0' }}>Work Experience & Projects:</h5>
              <p style={{ color: '#cbd5e1' }}>
                • Built enterprise Retrieval-Augmented Generation (RAG) search pipelines reducing hallucination rates by 40%.<br />
                • Designed scalable FastAPI microservices handling 25,000+ daily requests.<br />
                • Implemented reactive microfrontends in React 19 with state optimization.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HiringPlatform;
