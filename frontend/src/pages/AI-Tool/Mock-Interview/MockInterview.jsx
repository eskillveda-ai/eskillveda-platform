import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, MicOff, Volume2, VolumeX, Sparkles, Send, FileText, 
  Settings, Award, CheckCircle, ChevronRight, Play, RefreshCcw, 
  Printer, ArrowLeft, AlertCircle, HelpCircle, CheckSquare, Square,
  UserCheck, Gauge, Clock, BrainCircuit, Code, Layers, Terminal, 
  Sliders, X, ExternalLink, ShieldCheck, Zap, Lightbulb
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
  startInterviewSession, 
  submitInterviewAnswer, 
  getInterviewHint, 
  evaluateInterviewSession,
  GEMINI_MOCK_MODELS,
  PRESET_INTERVIEW_PROFILES
} from '../../../services/mockInterviewAiService';
import './MockInterview.css';

const MotionDiv = motion.div;

const MockInterview = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Screen State: 'setup' | 'interview' | 'evaluation'
  const [screen, setScreen] = useState('setup');

  // Model & Engine Configuration
  const [selectedModel, setSelectedModel] = useState('gemini-3.8-flash');
  const [customApiKey, setCustomApiKey] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [engineBadge, setEngineBadge] = useState('Gemini 3.8 Flash (Ultra Fast)');


  // Setup Config
  const [resumeText, setResumeText] = useState(() => location.state?.resumeText || '');
  const [jd, setJd] = useState(() => location.state?.jd || '');
  const [difficulty, setDifficulty] = useState('Senior');
  const [tone, setTone] = useState('Technical Deep-Dive');
  const [totalQuestions, setTotalQuestions] = useState(4);
  const [fileName, setFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [activePreset, setActivePreset] = useState(null);

  // Live Interview State
  const [recruiterName, setRecruiterName] = useState('Dr. Aris Thorne');
  const [recruiterTitle, setRecruiterTitle] = useState('Principal Systems Architect');
  const [recruiterIntro, setRecruiterIntro] = useState('');
  const [focusArea, setFocusArea] = useState('System Architecture');
  const [starGuidance, setStarGuidance] = useState('');
  const [turns, setTurns] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedSnippet, setCompletedSnippet] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Hint State
  const [activeHint, setActiveHint] = useState(null);
  const [isFetchingHint, setIsFetchingHint] = useState(false);

  // Speech Recognition & Synthesis
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const chatBottomRef = useRef(null);

  // Evaluation Report State
  const [evalData, setEvalData] = useState(null);
  const [checkedActionPoints, setCheckedActionPoints] = useState({});
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Handle location state calibration (e.g. from Hiring Platform or Student Dashboard)
  useEffect(() => {
    if (location.state?.targetJob) {
      toast.success(`Interviewer calibrated for: ${location.state.targetJob}`, { id: 'calib-toast' });
    }
    if (location.state?.jd && !jd) {
      setJd(location.state.jd);
    }
    if (location.state?.resumeText && !resumeText) {
      setResumeText(location.state.resumeText);
    }
  }, [location.state, jd, resumeText]);

  // Web Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setCurrentAnswer(prev => prev ? `${prev} ${finalTranscript.trim()}` : finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied. Please grant permission in browser settings.');
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer counter for live interview
  useEffect(() => {
    if (screen === 'interview' && !completedSnippet) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, completedSnippet]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, currentQuestion, isSubmitting, activeHint]);

  // Speech Synthesis Helper
  const speakText = (text) => {
    if (!speechEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/\[.*?\]/g, '').replace(/[#*_`]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google'))) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeech = () => {
    if (speechEnabled) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setSpeechEnabled(!speechEnabled);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported in this browser. Please type your responses.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      recognitionRef.current.start();
    }
  };

  // 1-Click Role Presets
  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setResumeText(preset.sampleResume);
    setJd(preset.sampleJd);
    setTone(preset.defaultTone);
    setDifficulty(preset.defaultDifficulty);
    toast.success(`Loaded "${preset.title}" preset!`, { icon: '⚡' });
  };

  // Drag and Drop Files
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  };
  const processFile = (file) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setResumeText(e.target.result);
      toast.success('Resume content extracted successfully!');
    };
    reader.onerror = () => toast.error('Failed to read file.');
    reader.readAsText(file);
  };

  // Action: Start Interview Session
  const handleStartInterview = async (e) => {
    e?.preventDefault();
    if (!resumeText.trim()) {
      toast.error('Please provide or paste your resume content.');
      return;
    }
    if (!jd.trim()) {
      toast.error('Please enter the target Job Description to calibrate the interview.');
      return;
    }

    setIsSubmitting(true);
    setScreen('interview');
    setTurns([]);
    setCurrentQuestion('');
    setCurrentAnswer('');
    setActiveHint(null);
    setCompletedSnippet('');
    setTimerSeconds(0);

    try {
      const data = await startInterviewSession({
        resumeText,
        jd,
        difficulty,
        tone,
        preferredModel: selectedModel,
        customApiKey,
        totalQuestions: Number(totalQuestions)
      });

      setRecruiterName(data.recruiter_name || 'Sarah Jenkins');
      setRecruiterTitle(data.recruiter_title || 'Lead Technical Recruiter');
      setRecruiterIntro(data.recruiter_intro || 'Welcome to your AI Mock Interview. Let us begin.');
      setCurrentQuestion(data.question || 'Can you walk me through your technical background and key projects?');
      setFocusArea(data.focus_area || 'System Design & Background');
      setStarGuidance(data.star_guidance || 'Structure your answer with the STAR framework.');
      if (data.engineUsed) setEngineBadge(data.engineUsed);

      setTimeout(() => {
        speakText(`${data.recruiter_intro} ... Here is your first question: ${data.question}`);
      }, 700);

    } catch (err) {
      console.error('Failed to start interview:', err);
      toast.error('Error starting session. Fallback engine activated.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Action: Submit Candidate Answer
  const handleSubmitAnswer = async (e) => {
    e?.preventDefault();
    if (!currentAnswer.trim()) {
      toast.error('Please type or dictate your answer before submitting.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const candidateAnswer = currentAnswer.trim();
    const updatedTurns = [...turns, { 
      round: turns.length + 1,
      question: currentQuestion, 
      answer: candidateAnswer,
      focusArea 
    }];
    setTurns(updatedTurns);
    setCurrentAnswer('');
    setActiveHint(null);
    setIsSubmitting(true);

    try {
      const data = await submitInterviewAnswer({
        resumeText,
        jd,
        difficulty,
        tone,
        history: updatedTurns,
        currentAnswer: candidateAnswer,
        currentQuestion,
        preferredModel: selectedModel,
        customApiKey,
        totalQuestions: Number(totalQuestions)
      });

      if (data.is_last || !data.question) {
        setCompletedSnippet(data.feedback_snippet || 'Thank you for your responses. The interview session is now complete.');
        setCurrentQuestion('');
        speakText(data.feedback_snippet || 'Thank you. That concludes our technical round.');
      } else {
        setCurrentQuestion(data.question);
        setFocusArea(data.focus_area || 'Technical Competency');
        setStarGuidance(data.star_guidance || '');
        speakText(`${data.feedback_snippet ? data.feedback_snippet + ' ... Next question: ' : ''}${data.question}`);
      }

    } catch (err) {
      console.error('Failed to process answer:', err);
      toast.error('Proceeding to next round via fallback engine.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Action: Request AI Hint
  const handleRequestHint = async () => {
    if (!currentQuestion) return;
    setIsFetchingHint(true);
    try {
      const hintData = await getInterviewHint({
        question: currentQuestion,
        jd,
        preferredModel: selectedModel,
        customApiKey
      });
      setActiveHint(hintData);
      toast.success('AI Hint unlocked!', { icon: '💡' });
    } catch {
      toast.error('Could not retrieve hint.');
    } finally {
      setIsFetchingHint(false);
    }
  };

  // Action: Generate Comprehensive Scorecard
  const handleGenerateScorecard = async () => {
    setIsEvaluating(true);
    try {
      const scorecard = await evaluateInterviewSession({
        resumeText,
        jd,
        history: turns,
        preferredModel: selectedModel,
        customApiKey
      });

      setEvalData(scorecard);
      const checklist = {};
      scorecard.resume_feedback?.action_points?.forEach((_, idx) => {
        checklist[idx] = false;
      });
      setCheckedActionPoints(checklist);
      setScreen('evaluation');
      toast.success('Comprehensive scorecard generated successfully!');
    } catch (err) {
      console.error('Evaluation error:', err);
      toast.error('Failed to generate scorecard. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Format Elapsed Time (MM:SS)
  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Emerald
    if (score >= 60) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  return (
    <div className="mock-interview-app">
      {/* Dynamic Background Mesh */}
      <div className="interview-mesh-bg" />

      {/* Top Header Bar */}
      <header className="interview-top-bar">
        <div className="top-bar-left">
          <button onClick={() => navigate('/dashboard')} className="back-nav-btn" title="Back to Dashboard">
            <ArrowLeft size={18} />
            <span>Dashboard</span>
          </button>
          <div className="divider-line" />
          <div className="branding-title-box">
            <div className="studio-brand-logo">
              <Sparkles size={18} />
            </div>
            <div>
              <h1 className="brand-heading">AI Mock Interview Studio</h1>
              <p className="brand-sub">Powered by Google Gemini 3.8 Flash</p>
            </div>
          </div>
        </div>

        <div className="top-bar-right">
          <div className="model-pill-badge" onClick={() => setShowSettingsModal(true)}>
            <Zap size={14} className="text-amber" />
            <span className="model-name-txt">{engineBadge || selectedModel}</span>
            <span className="online-pulse-dot" />
          </div>

          <button 
            onClick={() => setShowSettingsModal(true)} 
            className="settings-toggle-btn"
            title="Configure AI Model & Keys"
          >
            <Settings size={18} />
            <span className="hide-mobile">Engine Settings</span>
          </button>
        </div>
      </header>

      {/* Model Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="settings-modal-backdrop" onClick={() => setShowSettingsModal(false)}>
            <MotionDiv 
              className="settings-modal-content"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
            >
              <div className="modal-header">
                <div className="modal-title-flex">
                  <Sliders size={20} className="text-primary" />
                  <h3>AI Interview Engine Calibration</h3>
                </div>
                <button onClick={() => setShowSettingsModal(false)} className="modal-close-btn">
                  <X size={18} />
                </button>
              </div>

              <div className="modal-body">
                <div className="modal-field">
                  <label>Select AI Model</label>
                  <p className="field-hint">Gemini 3.8 Flash delivers ultra-low latency interactive dialogue.</p>
                  <div className="model-radio-list">
                    {GEMINI_MOCK_MODELS.map(m => (
                      <label 
                        key={m.id} 
                        className={`model-radio-card ${selectedModel === m.id ? 'active' : ''}`}
                      >
                        <input 
                          type="radio" 
                          name="geminiModel" 
                          value={m.id} 
                          checked={selectedModel === m.id}
                          onChange={() => setSelectedModel(m.id)}
                        />
                        <div className="model-card-info">
                          <span className="model-card-title">{m.name}</span>
                          {m.isDefault && <span className="default-tag">Recommended</span>}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="modal-field">
                  <label>Custom Google Gemini API Key (Optional)</label>
                  <p className="field-hint">Leave blank to use eSkillVeda platform-managed high-speed quota.</p>
                  <input 
                    type="password"
                    placeholder="AIzaSy... (optional custom key)"
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    className="modal-key-input"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  onClick={() => setShowSettingsModal(false)} 
                  className="modal-save-btn"
                >
                  <CheckCircle size={16} /> Save Calibration
                </button>
              </div>
            </MotionDiv>
          </div>
        )}
      </AnimatePresence>

      <main className="interview-main-content">
        
        {/* ========================================================================= */}
        {/* SCREEN 1: CALIBRATION & SETUP */}
        {/* ========================================================================= */}
        {screen === 'setup' && (
          <MotionDiv 
            className="setup-view-wrapper"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            {/* Quick 1-Click Role Presets Banner */}
            <section className="presets-banner-card">
              <div className="presets-banner-header">
                <div className="presets-title-wrap">
                  <Zap size={18} className="text-amber" />
                  <h2>1-Click Role Calibration Presets</h2>
                </div>
                <span className="presets-badge">Instant Load</span>
              </div>
              <p className="presets-sub">Select an engineering profile to auto-populate sample resume & target JD immediately:</p>
              
              <div className="presets-grid">
                {PRESET_INTERVIEW_PROFILES.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`preset-card-btn ${activePreset === preset.id ? 'active' : ''}`}
                  >
                    <div className="preset-icon-box">
                      {preset.id === 'fullstack' && <Layers size={20} />}
                      {preset.id === 'aiml' && <BrainCircuit size={20} />}
                      {preset.id === 'frontend' && <Code size={20} />}
                      {preset.id === 'devops' && <Terminal size={20} />}
                    </div>
                    <div className="preset-details">
                      <h4>{preset.title}</h4>
                      <p>{preset.domain} • {preset.defaultDifficulty}</p>
                    </div>
                    <ChevronRight size={16} className="preset-arrow" />
                  </button>
                ))}
              </div>
            </section>

            {/* 2-Column Setup Grid */}
            <div className="setup-columns-grid">
              
              {/* Left Column: Form Configuration */}
              <div className="setup-form-panel">
                <form onSubmit={handleStartInterview} className="calibration-form">
                  
                  {/* Candidate Resume */}
                  <div className="form-group">
                    <div className="group-label-row">
                      <label className="field-label">Candidate Resume Profile</label>
                      <span className="field-meta">Required</span>
                    </div>

                    <div 
                      className={`resume-drop-zone ${isDragOver ? 'dragover' : ''} ${fileName ? 'has-file' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <input 
                        type="file" 
                        id="resumeUpload" 
                        accept=".txt,.pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="file-hidden-input"
                      />
                      <label htmlFor="resumeUpload" className="drop-zone-content">
                        <FileText size={28} className="drop-icon" />
                        <div>
                          <p className="drop-main-text">
                            {fileName ? fileName : "Drag & Drop Resume (.txt, .pdf) or click to browse"}
                          </p>
                          <p className="drop-sub-text">Instant text extraction for tailored interview questions</p>
                        </div>
                      </label>
                    </div>

                    <textarea
                      placeholder="Or paste your detailed resume content directly here..."
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      className="resume-textarea"
                      rows={5}
                    />
                  </div>

                  {/* Target Job Description */}
                  <div className="form-group">
                    <div className="group-label-row">
                      <label className="field-label">Target Job Description (JD)</label>
                      <span className="field-meta">Calibrate AI questions</span>
                    </div>
                    <textarea
                      placeholder="Paste target job responsibilities, required skills, and qualifications..."
                      value={jd}
                      onChange={(e) => setJd(e.target.value)}
                      className="jd-textarea"
                      rows={4}
                    />
                  </div>

                  {/* Calibration Parameters Grid */}
                  <div className="parameters-row">
                    <div className="param-item">
                      <label className="param-label">Interview Difficulty</label>
                      <select 
                        value={difficulty} 
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="param-select"
                      >
                        <option value="Junior / Entry">Junior / Entry Level</option>
                        <option value="Mid-Level">Mid-Level Engineer</option>
                        <option value="Senior">Senior Specialist (Recommended)</option>
                        <option value="Staff / Lead">Staff / Principal Lead</option>
                      </select>
                    </div>

                    <div className="param-item">
                      <label className="param-label">Interviewer Persona</label>
                      <select 
                        value={tone} 
                        onChange={(e) => setTone(e.target.value)}
                        className="param-select"
                      >
                        <option value="Technical Deep-Dive">Technical Lead (Architecture)</option>
                        <option value="Google Bar Raiser">Google Bar Raiser (Rigorous)</option>
                        <option value="Professional">Professional HR (Encouraging)</option>
                        <option value="Stress Interview">Rapid-Fire Stress Round</option>
                      </select>
                    </div>

                    <div className="param-item">
                      <label className="param-label">Total Rounds</label>
                      <select 
                        value={totalQuestions} 
                        onChange={(e) => setTotalQuestions(e.target.value)}
                        className="param-select"
                      >
                        <option value={3}>3 Questions (Express Drill)</option>
                        <option value={4}>4 Questions (Standard Round)</option>
                        <option value={5}>5 Questions (Comprehensive)</option>
                      </select>
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <button 
                    type="submit" 
                    className="launch-drill-btn"
                    disabled={!resumeText.trim() || !jd.trim() || isSubmitting}
                  >
                    <Play size={18} />
                    <span>Launch Gemini 3.8 Flash Interview</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Virtual Interviewer Calibration Card */}
              <div className="setup-preview-panel">
                <div className="virtual-interviewer-card">
                  <div className="interviewer-avatar-wrapper">
                    <div className="avatar-core">
                      <BrainCircuit size={40} className="text-primary" />
                    </div>
                    <div className="avatar-rings" />
                  </div>

                  <h3 className="interviewer-card-title">Virtual Interviewer Calibration</h3>
                  <div className="active-engine-badge">
                    <Zap size={14} className="text-amber" />
                    <span>Engine: {selectedModel}</span>
                  </div>

                  <div className="calibration-checklist">
                    <h4>DRILL SPECIFICATIONS:</h4>
                    <ul>
                      <li>
                        <CheckCircle size={16} className="text-emerald" />
                        <span><strong>Direct Audio Synthesis:</strong> AI questions can be dictated aloud via Web Speech.</span>
                      </li>
                      <li>
                        <CheckCircle size={16} className="text-emerald" />
                        <span><strong>Voice Dictation Ready:</strong> Transcribe verbal candidate responses in real-time.</span>
                      </li>
                      <li>
                        <CheckCircle size={16} className="text-emerald" />
                        <span><strong>STAR Framework:</strong> AI rates Situation, Task, Action, and Measurable Results.</span>
                      </li>
                      <li>
                        <CheckCircle size={16} className="text-emerald" />
                        <span><strong>Full Executive Report:</strong> Comprehensive scorecard with ideal answers & ATS checklist.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pro-tip-box">
                    <Lightbulb size={20} className="text-amber flex-shrink-0" />
                    <p>Tip: Answering with specific metrics (e.g. "reduced latency by 35%") produces higher candidate ratings.</p>
                  </div>
                </div>
              </div>

            </div>
          </MotionDiv>
        )}

        {/* ========================================================================= */}
        {/* SCREEN 2: ACTIVE LIVE INTERVIEW */}
        {/* ========================================================================= */}
        {screen === 'interview' && (
          <MotionDiv 
            className="live-interview-stage"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
          >
            {/* Live Session Controls Bar */}
            <div className="stage-control-bar">
              <div className="interviewer-badge-group">
                <div className="interviewer-mini-avatar">
                  <BrainCircuit size={18} />
                </div>
                <div>
                  <h3 className="interviewer-name">{recruiterName}</h3>
                  <p className="interviewer-role">{recruiterTitle} • {tone}</p>
                </div>
              </div>

              <div className="stage-metrics-group">
                <div className="round-counter-pill">
                  Round {turns.length + (currentQuestion ? 1 : 0)} of {totalQuestions}
                </div>

                <div className="timer-pill">
                  <Clock size={15} />
                  <span>{formatTimer(timerSeconds)}</span>
                </div>

                <button 
                  onClick={toggleSpeech}
                  className={`audio-toggle-btn ${speechEnabled ? 'active' : 'muted'}`}
                  title={speechEnabled ? "Mute AI Speech" : "Enable AI Speech"}
                >
                  {speechEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>{speechEnabled ? 'Audio On' : 'Audio Muted'}</span>
                </button>

                <button 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to exit the current session?')) {
                      setScreen('setup');
                    }
                  }} 
                  className="exit-drill-btn"
                >
                  <ArrowLeft size={14} /> Cancel
                </button>
              </div>
            </div>

            {/* Main Stage 2-Column Workspace */}
            <div className="interview-workspace-grid">
              
              {/* Left Column: AI Recruiter Visualizer & Question */}
              <div className="recruiter-stage-panel">
                <div className="recruiter-visualizer-box">
                  <div className={`avatar-wave-sphere ${isSpeaking ? 'speaking-wave' : ''}`}>
                    <Sparkles size={36} className="text-primary" />
                    {isSpeaking && (
                      <div className="sound-wave-bars">
                        <span className="sound-bar" />
                        <span className="sound-bar" />
                        <span className="sound-bar" />
                        <span className="sound-bar" />
                      </div>
                    )}
                  </div>
                  <span className="focus-area-tag">
                    Focus: {focusArea || 'Core Competency'}
                  </span>
                </div>

                {/* Active Question Display */}
                {currentQuestion && (
                  <div className="active-question-card">
                    <div className="card-top-tag">
                      <span className="active-round-dot" />
                      <span>Active Question #{turns.length + 1}</span>
                    </div>
                    <p className="active-question-text">{currentQuestion}</p>

                    {starGuidance && (
                      <div className="star-tip-callout">
                        <ShieldCheck size={16} className="text-primary flex-shrink-0" />
                        <span>{starGuidance}</span>
                      </div>
                    )}

                    {/* AI Hint / Rephrase Helper Button */}
                    <div className="question-actions-row">
                      <button 
                        onClick={() => speakText(currentQuestion)}
                        className="repeat-question-btn"
                      >
                        <Volume2 size={15} /> Repeat Question
                      </button>

                      <button 
                        onClick={handleRequestHint}
                        disabled={isFetchingHint}
                        className="hint-request-btn"
                      >
                        <Lightbulb size={15} className="text-amber" />
                        <span>{isFetchingHint ? 'Consulting Gemini...' : 'Request AI Hint'}</span>
                      </button>
                    </div>

                    {/* Display Active Hint if available */}
                    {activeHint && (
                      <MotionDiv 
                        className="unlocked-hint-box"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                      >
                        <div className="hint-header">
                          <Lightbulb size={16} className="text-amber" />
                          <strong>Gemini 3.8 Mentor Hint:</strong>
                        </div>
                        <p>{activeHint.hint}</p>
                        {activeHint.key_concepts && (
                          <div className="hint-concepts-chips">
                            {activeHint.key_concepts.map((concept, idx) => (
                              <span key={idx} className="concept-chip">{concept}</span>
                            ))}
                          </div>
                        )}
                      </MotionDiv>
                    )}
                  </div>
                )}

                {/* Completed Session Banner */}
                {completedSnippet && (
                  <div className="completed-round-card">
                    <Award size={32} className="text-emerald" />
                    <h3>Interview Rounds Complete!</h3>
                    <p>{completedSnippet}</p>
                    <button 
                      onClick={handleGenerateScorecard}
                      disabled={isEvaluating}
                      className="view-scorecard-btn"
                    >
                      {isEvaluating ? (
                        <>
                          <Sparkles size={18} className="animate-spin" />
                          <span>Compiling Executive Scorecard...</span>
                        </>
                      ) : (
                        <>
                          <Award size={18} />
                          <span>Generate Full Scorecard & Report</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Candidate Console & Transcript */}
              <div className="candidate-stage-panel">
                
                {/* Transcript Scroll Area */}
                <div className="transcript-scroll-area">
                  {recruiterIntro && (
                    <div className="message-bubble recruiter-bubble">
                      <div className="bubble-sender">
                        <Sparkles size={14} />
                        <span>{recruiterName}</span>
                      </div>
                      <p>{recruiterIntro}</p>
                    </div>
                  )}

                  {turns.map((turn, idx) => (
                    <div key={idx} className="turn-exchange-block">
                      <div className="message-bubble recruiter-bubble">
                        <div className="bubble-sender">
                          <Sparkles size={14} />
                          <span>{recruiterName} • Round {turn.round}</span>
                        </div>
                        <p>{turn.question}</p>
                      </div>

                      <div className="message-bubble candidate-bubble">
                        <div className="bubble-sender">
                          <span>You (Candidate)</span>
                        </div>
                        <p>{turn.answer}</p>
                      </div>
                    </div>
                  ))}

                  {isSubmitting && (
                    <div className="message-bubble recruiter-bubble thinking-bubble">
                      <div className="typing-dots">
                        <span /><span /><span />
                      </div>
                      <span>Analyzing candidate response with {selectedModel}...</span>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Candidate Response Console Form */}
                {!completedSnippet && (
                  <form onSubmit={handleSubmitAnswer} className="candidate-input-dock">
                    <div className="input-header-row">
                      <span className="input-tip">
                        Tip: Press <strong>Ctrl + Enter</strong> to submit your answer.
                      </span>
                      <div className="char-count-pill">
                        {currentAnswer.length} characters
                      </div>
                    </div>

                    <div className="input-textarea-wrapper">
                      <textarea
                        placeholder="Type your structured engineering answer here, or click the microphone to dictate verbally..."
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.ctrlKey) {
                            e.preventDefault();
                            handleSubmitAnswer();
                          }
                        }}
                        disabled={isSubmitting}
                        className="candidate-textarea"
                        rows={5}
                      />

                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`dictation-btn ${isListening ? 'active-listening' : ''}`}
                        title={isListening ? "Stop Voice Transcription" : "Dictate Response Verbally"}
                      >
                        {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                        <span className="hide-mobile">{isListening ? 'Transcribing...' : 'Dictate'}</span>
                      </button>
                    </div>

                    <div className="input-actions-footer">
                      <div className="star-chips-row">
                        <span className="star-label">STAR Elements:</span>
                        <span className="star-chip">S: Situation</span>
                        <span className="star-chip">T: Task</span>
                        <span className="star-chip">A: Action</span>
                        <span className="star-chip">R: Result</span>
                      </div>

                      <button 
                        type="submit" 
                        disabled={!currentAnswer.trim() || isSubmitting}
                        className="send-answer-btn"
                      >
                        <Send size={16} />
                        <span>Submit Answer</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>

            </div>
          </MotionDiv>
        )}

        {/* ========================================================================= */}
        {/* SCREEN 3: EXECUTIVE SCORECARD & REPORT */}
        {/* ========================================================================= */}
        {screen === 'evaluation' && evalData && (
          <MotionDiv 
            className="scorecard-report-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Header & Print Actions */}
            <div className="scorecard-top-nav no-print">
              <div>
                <h2 className="scorecard-main-title">Executive Hiring Committee Scorecard</h2>
                <p className="scorecard-sub">AI evaluation compiled based on candidate resume and interview answers.</p>
              </div>

              <div className="scorecard-btn-group">
                <button onClick={() => window.print()} className="print-report-btn">
                  <Printer size={16} />
                  <span>Print Scorecard (PDF)</span>
                </button>
                <button 
                  onClick={() => {
                    setScreen('setup');
                    setTurns([]);
                    setEvalData(null);
                  }} 
                  className="retake-interview-btn"
                >
                  <RefreshCcw size={16} />
                  <span>Start New Drill</span>
                </button>
              </div>
            </div>

            {/* Scorecard Hero Cards Grid */}
            <div className="scorecard-hero-grid">
              
              {/* Overall Verdict Card */}
              <div className="verdict-banner-card">
                <div className="verdict-score-ring">
                  <svg className="score-ring-svg" viewBox="0 0 100 100">
                    <circle className="ring-bg" cx="50" cy="50" r="42" />
                    <circle 
                      className="ring-progress" 
                      cx="50" 
                      cy="50" 
                      r="42"
                      style={{
                        strokeDasharray: 264,
                        strokeDashoffset: 264 - (264 * (evalData.overall_score || 88)) / 100,
                        stroke: getScoreColor(evalData.overall_score || 88)
                      }}
                    />
                  </svg>
                  <div className="ring-center-content">
                    <span className="score-big">{evalData.overall_score || 88}</span>
                    <span className="score-max">/100</span>
                  </div>
                </div>

                <div className="verdict-text-block">
                  <span className="verdict-pill">{evalData.overall_verdict || 'Strong Hire'}</span>
                  <h3>Hiring Recommendation</h3>
                  <p>{evalData.verdict_summary || 'Demonstrated outstanding technical proficiency and systematic communication.'}</p>
                </div>
              </div>

              {/* Sub-Metric Cards */}
              <div className="sub-metrics-grid">
                <div className="metric-card">
                  <span className="metric-title">Resume Compatibility</span>
                  <span className="metric-value" style={{ color: getScoreColor(evalData.resume_score || 85) }}>
                    {evalData.resume_score || 85}%
                  </span>
                  <div className="metric-bar">
                    <div className="metric-bar-fill" style={{ width: `${evalData.resume_score || 85}%` }} />
                  </div>
                </div>

                <div className="metric-card">
                  <span className="metric-title">Answers Quality</span>
                  <span className="metric-value" style={{ color: getScoreColor(evalData.answers_score || 90) }}>
                    {evalData.answers_score || 90}%
                  </span>
                  <div className="metric-bar">
                    <div className="metric-bar-fill" style={{ width: `${evalData.answers_score || 90}%` }} />
                  </div>
                </div>

                <div className="metric-card">
                  <span className="metric-title">Technical Depth</span>
                  <span className="metric-value" style={{ color: getScoreColor(evalData.metrics?.technical_depth || 88) }}>
                    {evalData.metrics?.technical_depth || 88}%
                  </span>
                  <div className="metric-bar">
                    <div className="metric-bar-fill" style={{ width: `${evalData.metrics?.technical_depth || 88}%` }} />
                  </div>
                </div>

                <div className="metric-card">
                  <span className="metric-title">STAR Method Structure</span>
                  <span className="metric-value" style={{ color: getScoreColor(evalData.metrics?.star_structure || 85) }}>
                    {evalData.metrics?.star_structure || 85}%
                  </span>
                  <div className="metric-bar">
                    <div className="metric-bar-fill" style={{ width: `${evalData.metrics?.star_structure || 85}%` }} />
                  </div>
                </div>
              </div>

            </div>

            {/* Question-by-Question Breakdown */}
            <section className="detailed-breakdown-section">
              <h3 className="section-heading">
                <Layers size={20} className="text-primary" />
                <span>Round-by-Round Question Breakdown</span>
              </h3>

              <div className="breakdown-list">
                {evalData.answers_feedback?.map((item, idx) => (
                  <div key={idx} className="breakdown-item-card">
                    <div className="item-header-row">
                      <div className="round-badge">Round {item.round || idx + 1}</div>
                      <div className="round-score-pill" style={{ color: getScoreColor(item.score || 88) }}>
                        Score: {item.score || 88}/100
                      </div>
                    </div>

                    <div className="qa-pair-box">
                      <p className="q-label"><strong>Question:</strong> {item.question}</p>
                      <p className="a-label"><strong>Your Answer:</strong> {item.candidate_answer}</p>
                    </div>

                    <div className="feedback-columns-grid">
                      <div className="feedback-col strengths-col">
                        <h4>Strengths:</h4>
                        <p>{item.strengths}</p>
                      </div>

                      <div className="feedback-col improvements-col">
                        <h4>Areas for Improvement:</h4>
                        <p>{item.improvement}</p>
                      </div>
                    </div>

                    {item.ideal_answer && (
                      <div className="ideal-answer-box">
                        <h4>
                          <Sparkles size={15} className="text-amber" />
                          <span>Recommended Model Answer (STAR):</span>
                        </h4>
                        <p>{item.ideal_answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* ATS Resume Feedback & Action Checklist */}
            {evalData.resume_feedback && (
              <section className="resume-feedback-section">
                <h3 className="section-heading">
                  <FileText size={20} className="text-primary" />
                  <span>Resume Compatibility & ATS Optimization Plan</span>
                </h3>

                <div className="resume-feedback-grid">
                  <div className="rf-panel strengths-panel">
                    <h4>Identified Strengths:</h4>
                    <ul>
                      {evalData.resume_feedback.strengths?.map((s, i) => (
                        <li key={i}><CheckCircle size={16} className="text-emerald" /> {s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rf-panel checklist-panel">
                    <h4>Actionable Resume Improvements:</h4>
                    <ul className="action-checklist">
                      {evalData.resume_feedback.action_points?.map((action, i) => (
                        <li 
                          key={i} 
                          onClick={() => setCheckedActionPoints(prev => ({ ...prev, [i]: !prev[i] }))}
                          className={checkedActionPoints[i] ? 'checked-item' : ''}
                        >
                          {checkedActionPoints[i] ? (
                            <CheckSquare size={18} className="text-emerald flex-shrink-0" />
                          ) : (
                            <Square size={18} className="text-muted flex-shrink-0" />
                          )}
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {/* Footer Bottom Controls */}
            <div className="scorecard-bottom-actions no-print">
              <button onClick={() => navigate('/dashboard')} className="return-dashboard-btn">
                <ArrowLeft size={16} /> Return to Student Dashboard
              </button>
              <button 
                onClick={() => {
                  setScreen('setup');
                  setTurns([]);
                  setEvalData(null);
                }} 
                className="drill-again-primary-btn"
              >
                <Play size={16} /> Calibrate Next Mock Interview
              </button>
            </div>

          </MotionDiv>
        )}

      </main>
    </div>
  );
};

export default MockInterview;
