import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, MicOff, Volume2, VolumeX, Sparkles, Send, FileText, 
  Settings, Award, CheckCircle, ChevronRight, Play, RefreshCcw, 
  Printer, ArrowLeft, AlertCircle, HelpCircle, CheckSquare, Square,
  UserCheck, Gauge
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Select } from '../../../components/ui';
import './MockInterview.css';

const BACKEND_URL = import.meta.env.VITE_REEL_API_BASE || 'http://127.0.0.1:8002';
const MotionDiv = motion.div;

const MockInterview = () => {
  const location = useLocation();
  // Navigation & Screen States
  const [screen, setScreen] = useState('setup'); // 'setup', 'interview', 'evaluation'
  
  // Setup Config States
  const [resumeText, setResumeText] = useState(() => location.state?.resumeText || '');
  const [jd, setJd] = useState(() => location.state?.jd || '');
  const [difficulty, setDifficulty] = useState('Medium');
  const [tone, setTone] = useState('Professional');
  const [fileName, setFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (location.state?.targetJob) {
      toast.success(`Calibrated for: ${location.state.targetJob}`);
    }
    if (location.state?.jd && !jd) {
      setJd(location.state.jd);
    }
    if (location.state?.resumeText && !resumeText) {
      setResumeText(location.state.resumeText);
    }
  }, [location.state, jd, resumeText]);
  
  // Interview Live States
  const [recruiterName, setRecruiterName] = useState('AI Recruiter');
  const [recruiterIntro, setRecruiterIntro] = useState('');
  const [turns, setTurns] = useState([]); // [{question, answer}]
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedSnippet, setCompletedSnippet] = useState('');
  
  // Speech & Voice Settings
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const speechUtteranceRef = useRef(null);
  
  // Evaluation States
  const [evalData, setEvalData] = useState(null);
  const [checkedActionPoints, setCheckedActionPoints] = useState({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  const chatBottomRef = useRef(null);

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCurrentAnswer(prev => prev ? `${prev} ${transcript}` : transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied. Please check site permissions.');
        } else {
          toast.error(`Speech recognition failed: ${event.error}`);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-scroll chat to bottom when turns update or typing happens
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, currentQuestion, isSubmitting]);

  // Handle Speech Synthesis (Read aloud questions)
  const speakQuestion = (text) => {
    if (!speechEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop any current speech
    
    // Clean text of custom prompts/extra brackets
    const cleanText = text.replace(/\[.*?\]/g, '').trim();
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    speechUtteranceRef.current = utterance;
    
    // Find a good local English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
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

  // Drag and Drop File Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    if (file.type !== 'text/plain' && !file.name.endsWith('.txt')) {
      toast.error('To extract resume details instantly, please upload a .txt file. For PDFs, you can paste the text below.');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setResumeText(e.target.result);
      toast.success('Resume text loaded successfully!');
    };
    reader.onerror = () => {
      toast.error('Failed to read the file.');
    };
    reader.readAsText(file);
  };

  // Web Speech Microphone Dictation
  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition is not fully supported in this browser. Try Chrome/Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel(); // Stop talking before candidate speaks
        setIsSpeaking(false);
      }
      recognitionRef.current.start();
    }
  };

  // API Call: Start Mock Interview
  const handleStartInterview = async (e) => {
    e.preventDefault();
    if (!resumeText.trim()) {
      toast.error('Please upload your resume text or paste it in the Resume field.');
      return;
    }
    if (!jd.trim()) {
      toast.error('Please enter the target Job Description to calibrate your interviewer.');
      return;
    }

    setIsSubmitting(true);
    setScreen('interview');
    setTurns([]);
    setCurrentQuestion('');
    setCurrentAnswer('');

    try {
      const response = await axios.post(`${BACKEND_URL}/api/interview/start`, {
        resume_text: resumeText,
        jd: jd,
        difficulty: difficulty,
        tone: tone
      });

      const { recruiter_intro, question } = response.data;
      
      // Attempt to extract a professional name from intro
      const nameMatch = recruiter_intro.match(/I am ([A-Za-z\s]{3,20}),/i) || recruiter_intro.match(/My name is ([A-Za-z\s]{3,20})/i);
      if (nameMatch && nameMatch[1]) {
        setRecruiterName(nameMatch[1].trim());
      } else {
        setRecruiterName(`AI Recruiter (${tone})`);
      }

      setRecruiterIntro(recruiter_intro);
      setCurrentQuestion(question);
      setIsSubmitting(false);

      // Speak the intro and first question
      setTimeout(() => {
        speakQuestion(`${recruiter_intro} ... Here is your first question: ${question}`);
      }, 1000);

    } catch (error) {
      console.error('Error starting interview:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to start interview. Check backend connection.';
      toast.error(errorMsg);
      setScreen('setup');
      setIsSubmitting(false);
    }
  };

  // API Call: Next Question / Submit Answer
  const handleSubmitAnswer = async (e) => {
    e?.preventDefault();
    if (!currentAnswer.trim()) {
      toast.error('Please type or dictate your answer before sending.');
      return;
    }

    const nextTurns = [...turns, { question: currentQuestion, answer: currentAnswer }];
    setTurns(nextTurns);
    const candidateAnswer = currentAnswer;
    setCurrentAnswer('');
    setIsSubmitting(true);

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      const response = await axios.post(`${BACKEND_URL}/api/interview/next`, {
        resume_text: resumeText,
        jd: jd,
        difficulty: difficulty,
        tone: tone,
        history: turns, // Pass the turns prior to this submit
        current_answer: candidateAnswer
      });

      const { feedback_snippet, question, is_last } = response.data;

      if (is_last) {
        setCompletedSnippet(feedback_snippet || 'Thank you for answering. The interview is now complete.');
        setCurrentQuestion('');
        speakQuestion(feedback_snippet || 'Thank you. The interview is now complete.');
        
        // Auto trigger evaluation
        handleEvaluateInterview(nextTurns);
      } else {
        setCurrentQuestion(question);
        setIsSubmitting(false);
        
        speakQuestion(`${feedback_snippet} ... ${question}`);
      }

    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error('Failed to get next question. Retrying last turn...');
      // Revert states
      setTurns(turns);
      setCurrentAnswer(candidateAnswer);
      setIsSubmitting(false);
    }
  };

  // API Call: Compile Final Evaluation Report
  const handleEvaluateInterview = async (interviewHistory) => {
    setIsEvaluating(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/interview/evaluate`, {
        resume_text: resumeText,
        jd: jd,
        history: interviewHistory
      });

      setEvalData(response.data);
      
      // Initialize checklist state
      const initialChecklist = {};
      if (response.data.resume_feedback?.action_points) {
        response.data.resume_feedback.action_points.forEach((_, idx) => {
          initialChecklist[idx] = false;
        });
      }
      setCheckedActionPoints(initialChecklist);
      
      setScreen('evaluation');
      toast.success('Interview evaluation report generated!');
    } catch (error) {
      console.error('Evaluation error:', error);
      toast.error('Failed to generate final scorecard. Retrying...');
    } finally {
      setIsEvaluating(false);
      setIsSubmitting(false);
    }
  };

  // Toggle Action Points
  const toggleActionPoint = (idx) => {
    setCheckedActionPoints(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  // Reset Mock Coach
  const handleReset = () => {
    setScreen('setup');
    setTurns([]);
    setCurrentQuestion('');
    setCurrentAnswer('');
    setEvalData(null);
    setFileName('');
  };

  // Native PDF Export handler
  const handlePrint = () => {
    window.print();
  };

  // Helper score coloring
  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Emerald
    if (score >= 60) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const getVerdictBadgeClass = (verdict) => {
    const v = verdict?.toLowerCase() || '';
    if (v.includes('strong')) return 'verdict-strong';
    if (v.includes('no')) return 'verdict-no';
    if (v.includes('border')) return 'verdict-borderline';
    return 'verdict-hire';
  };

  return (
    <div className="interview-coach-wrapper">
      {/* Dynamic Background Grid Effects */}
      <div className="bg-grid-animation">
        <div className="glow-bubble gb-1" />
        <div className="glow-bubble gb-2" />
      </div>

      <div className="interview-coach-container">
        
        {/* ========================================================================= */}
        {/* SCREEN 1: CONFIGURATION & SETUP FORM */}
        {/* ========================================================================= */}
        <AnimatePresence mode="wait">
          {screen === 'setup' && (
            <motion.div 
              key="setup"
              className="setup-panel-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              
              {/* Form Controls Left */}
              <div className="setup-form-container">
                <div className="coach-welcome-header">
                  <span className="badge-highlight">
                    <Sparkles size={14} /> eSkillVeda AI Intelligent Engine
                  </span>
                  <h1 className="main-coach-title">AI Mock Interview Coach</h1>
                  <p className="main-coach-subtitle">
                    Calibrate a personalized virtual recruiter to stress-test your engineering responses, 
                    rate resume compatibility, and suggest optimal side-by-side solutions.
                  </p>
                </div>

                <form onSubmit={handleStartInterview} className="setup-interactive-form">
                  
                  {/* File upload drag-and-drop & manual fallback */}
                  <div className="form-element">
                    <label className="form-input-label">
                      Candidate Resume Profile
                      <span className="info-helper">Upload .txt or paste text cleanly</span>
                    </label>
                    
                    <div 
                      className={`drag-drop-zone ${isDragOver ? 'dragover' : ''} ${fileName ? 'has-file' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <input 
                        type="file" 
                        id="resumeFile" 
                        accept=".txt" 
                        onChange={handleFileChange}
                        className="hidden-file-input"
                      />
                      <label htmlFor="resumeFile" className="drag-drop-label">
                        <FileText className="file-icon-glow" size={32} />
                        {fileName ? (
                          <div className="file-info-text">
                            <span className="filename-txt">{fileName}</span>
                            <span className="filesize-txt">Drag new text file to replace</span>
                          </div>
                        ) : (
                          <div className="file-info-text">
                            <span className="primary-prompt">Drag & Drop Resume (.txt)</span>
                            <span className="secondary-prompt">or click to browse local files</span>
                          </div>
                        )}
                      </label>
                    </div>

                    <textarea
                      className="manual-resume-textarea"
                      placeholder="Or paste your detailed resume content directly here..."
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                    />
                  </div>

                  {/* Target Job Description */}
                  <div className="form-element">
                    <label className="form-input-label">
                      Target Job Description / Role Profile
                      <span className="info-helper">Paste the target requirements to calibrate AI questions</span>
                    </label>
                    <textarea
                      className="jd-textarea"
                      placeholder="e.g. Senior Frontend Engineer: Looking for 3+ years experience with React, Redux, responsive layouts, and performance tuning. Knowledge of REST APIs and test suites is crucial..."
                      value={jd}
                      onChange={(e) => setJd(e.target.value)}
                    />
                  </div>

                  {/* Double Parameter Grid */}
                  <div className="parameters-grid">
                    <div className="form-element">
                      <label className="form-input-label">Interviewer Persona Tone</label>
                      <Select 
                        fullWidth
                        size="md"
                        leftIcon={<UserCheck />}
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                      >
                        <option value="Professional">Professional HR (Encouraging)</option>
                        <option value="Technical Deep-Dive">Architect Lead (Highly Technical)</option>
                        <option value="Stress Interview">Hard Board Panel (Skeptical & Strict)</option>
                        <option value="Friendly HR">Warm Recruiting Agent (Supportive)</option>
                      </Select>
                    </div>

                    <div className="form-element">
                      <label className="form-input-label">Difficulty Calibration</label>
                      <Select 
                        fullWidth
                        size="md"
                        leftIcon={<Gauge />}
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                      >
                        <option value="Easy">Easy (Entry-level fundamentals)</option>
                        <option value="Medium">Medium (Mid-level architectural challenges)</option>
                        <option value="Hard">Hard (Senior scenario deep-dives)</option>
                      </Select>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="start-interview-btn"
                    disabled={!resumeText.trim() || !jd.trim()}
                  >
                    <Play size={18} />
                    <span>Calibrate Recruiter & Start Interview</span>
                  </button>

                </form>
              </div>

              {/* Recruiter Showcase Right */}
              <div className="setup-showcase-container">
                <div className="showcase-glow-card">
                  <div className="avatar-pulse-circle">
                    <Sparkles className="recruiter-avatar-symbol" size={32} />
                    <div className="radial-halo" />
                  </div>
                  <h3>AI Recruiting Board</h3>
                  <p className="status-indicator-text">
                    <span className="pulse-dot" /> Calibrating Gemini 1.5 Flash Models
                  </p>

                  <div className="instructions-checklist">
                    <h4>VIRTUAL PREPARATION RULES:</h4>
                    <ul className="rules-list">
                      <li>
                        <ChevronRight className="bullet-arrow" size={14} />
                        <strong>Stateless Turns:</strong> The interview consists of a structured 4-question technical deep-dive.
                      </li>
                      <li>
                        <ChevronRight className="bullet-arrow" size={14} />
                        <strong>Voice Assisted:</strong> Audio questions will be dictated automatically. You can toggle audio mute on/off.
                      </li>
                      <li>
                        <ChevronRight className="bullet-arrow" size={14} />
                        <strong>Verbal Dictation:</strong> Use the active micro-switch to transcribe spoken replies into written format.
                      </li>
                      <li>
                        <ChevronRight className="bullet-arrow" size={14} />
                        <strong>Full ATS Checklist:</strong> Receive quantified resume rating metrics, ideal answer blueprints, and printable report cards instantly.
                      </li>
                    </ul>
                  </div>

                  <div className="coaching-quote-box">
                    <AlertCircle className="quote-icon" size={18} />
                    <p>
                      "Answering with structured models like the STAR framework (Situation, Task, Action, Result) yields higher scores."
                    </p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* SCREEN 2: ACTIVE INTERVIEW CHAT PANEL */}
          {/* ========================================================================= */}
          {screen === 'interview' && (
            <motion.div 
              key="interview"
              className="interview-interface-layout"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              {/* Header bar controls */}
              <div className="chat-control-header">
                <div className="recruiter-meta-block">
                  <div className="recruiter-chat-avatar">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h2>{recruiterName}</h2>
                    <p className="recruiter-sub-title">AI Hiring Manager • {tone} Persona</p>
                  </div>
                </div>

                <div className="chat-settings-row">
                  <div className="turn-progress-badge">
                    Question {turns.length + (currentQuestion ? 1 : 0)} of 4
                  </div>
                  
                  <button 
                    onClick={toggleSpeech} 
                    className={`speech-setting-btn ${speechEnabled ? 'active' : 'muted'}`}
                    title={speechEnabled ? "Mute Speech Synthesis" : "Unmute Speech Synthesis"}
                  >
                    {speechEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    <span>{speechEnabled ? 'Speech On' : 'Speech Off'}</span>
                  </button>

                  <button onClick={handleReset} className="reset-cancel-btn">
                    <ArrowLeft size={14} /> Cancel
                  </button>
                </div>
              </div>

              {/* Chat bubbles container */}
              <div className="chat-messages-container">
                {/* Initial greeting from recruiter */}
                {recruiterIntro && (
                  <div className="chat-bubble-row recruiter-row">
                    <div className="bubble-avatar"><Sparkles size={14} /></div>
                    <div className="chat-bubble-content">
                      <p className="message-text">{recruiterIntro}</p>
                    </div>
                  </div>
                )}

                {/* Question & Answer Turn Logs */}
                {turns.map((turn, index) => (
                  <React.Fragment key={index}>
                    {/* Recruiter Question */}
                    <div className="chat-bubble-row recruiter-row">
                      <div className="bubble-avatar"><Sparkles size={14} /></div>
                      <div className="chat-bubble-content">
                        <span className="question-turn-badge">Question {index + 1}</span>
                        <p className="message-text">{turn.question}</p>
                      </div>
                    </div>
                    {/* Candidate Answer */}
                    <div className="chat-bubble-row candidate-row">
                      <div className="chat-bubble-content">
                        <p className="message-text">{turn.answer}</p>
                      </div>
                    </div>
                  </React.Fragment>
                ))}

                {/* Dynamic Active Recruiter question */}
                {currentQuestion && !isSubmitting && (
                  <motion.div 
                    className="chat-bubble-row recruiter-row"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div className="bubble-avatar"><Sparkles size={14} /></div>
                    <div className="chat-bubble-content active-bubble">
                      <span className="question-turn-badge active-turn">Active Question {turns.length + 1}</span>
                      <p className="message-text">{currentQuestion}</p>
                      {isSpeaking && (
                        <div className="audio-voice-wave">
                          <span className="wave-bar wb-1" />
                          <span className="wave-bar wb-2" />
                          <span className="wave-bar wb-3" />
                          <span>Reading Question...</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Simulated Recruiter Typewriter / Loader Indicator */}
                {isSubmitting && (
                  <div className="chat-bubble-row recruiter-row">
                    <div className="bubble-avatar"><Sparkles size={14} className="animate-spin" /></div>
                    <div className="chat-bubble-content loading-bubble">
                      <div className="typing-indicator">
                        <span className="dot d1" />
                        <span className="dot d2" />
                        <span className="dot d3" />
                      </div>
                      <span className="loader-label">
                        {isEvaluating ? "Analyzing final transcripts & parsing resume metrics..." : "Interviewer analyzing responses..."}
                      </span>
                    </div>
                  </div>
                )}

                {/* Wrap-up Statement */}
                {completedSnippet && (
                  <motion.div 
                    className="chat-bubble-row recruiter-row"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="bubble-avatar"><Sparkles size={14} /></div>
                    <div className="chat-bubble-content ending-bubble">
                      <p className="message-text">{completedSnippet}</p>
                    </div>
                  </motion.div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Interactive Candidate Input Panel */}
              <div className="candidate-input-dock">
                <form 
                  onSubmit={handleSubmitAnswer} 
                  className="interactive-input-form"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      e.preventDefault();
                      handleSubmitAnswer();
                    }
                  }}
                >
                  <div className="input-textarea-wrapper">
                    <textarea
                      placeholder={
                        isSubmitting 
                          ? "Generating recruiter questions..." 
                          : "Type your thorough technical answer here (Press Ctrl+Enter to submit)..."
                      }
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      disabled={isSubmitting || !!completedSnippet}
                      className="candidate-response-input"
                    />

                    {/* Speech Recognition Micro Switch */}
                    {!completedSnippet && (
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`dictation-mic-btn ${isListening ? 'dictating' : ''}`}
                        disabled={isSubmitting}
                        title={isListening ? "Stop voice dictation" : "Dictate response verbally"}
                      >
                        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                      </button>
                    )}
                  </div>

                  <button 
                    type="submit" 
                    className="submit-answer-btn"
                    disabled={isSubmitting || !currentAnswer.trim() || !!completedSnippet}
                  >
                    <Send size={16} />
                    <span>Send Answer</span>
                  </button>
                </form>

                {isListening && (
                  <div className="voice-dictation-banner">
                    <span className="red-pulse-dot" />
                    <span>Listening... Dictate answers verbally. Click microphone to lock/stop transcription.</span>
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* ========================================================================= */}
          {/* SCREEN 3: COMPREHENSIVE FEEDBACK DASHBOARD & printable scorecard */}
          {/* ========================================================================= */}
          {screen === 'evaluation' && evalData && (
            <motion.div 
              key="evaluation"
              className="evaluation-dashboard-layout"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
            >
              
              {/* Dashboard Navigation & Quick Stats Header */}
              <div className="dashboard-action-header no-print">
                <div className="header-meta-summary">
                  <h2>Mock Interview Scorecard</h2>
                  <p>Hiring Board evaluation report compiled for candidate</p>
                </div>

                <div className="header-action-group">
                  <button onClick={handlePrint} className="action-pill-btn print-btn">
                    <Printer size={16} />
                    <span>Save Scorecard (PDF)</span>
                  </button>
                  <button onClick={handleReset} className="action-pill-btn reset-restart-btn">
                    <RefreshCcw size={16} />
                    <span>Conduct Another Mock</span>
                  </button>
                </div>
              </div>

              {/* Printable Title Block */}
              <div className="print-only print-scorecard-header">
                <h1>eSkillVeda AI Mock Interview Performance Scorecard</h1>
                <p>Date: {new Date().toLocaleDateString()} • Calibrated Target JD Profile: {jd.substring(0, 150)}...</p>
              </div>

              {/* Main Rating Dashboard Grid */}
              <div className="scores-dashboard-row">
                
                {/* Score Chart 1: Resume Score */}
                <div className="score-chart-panel">
                  <h3>Resume Compatibility Score</h3>
                  <div className="circular-meter-wrapper">
                    <svg className="circular-svg" viewBox="0 0 100 100">
                      <circle className="circle-bg" cx="50" cy="50" r="40" />
                      <circle 
                        className="circle-progress" 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        style={{
                          strokeDasharray: `${2 * Math.PI * 40}`,
                          strokeDashoffset: `${2 * Math.PI * 40 * (1 - evalData.resume_score / 100)}`,
                          stroke: getScoreColor(evalData.resume_score)
                        }}
                      />
                    </svg>
                    <div className="percentage-numerical-glow" style={{ color: getScoreColor(evalData.resume_score) }}>
                      {evalData.resume_score}<span>%</span>
                    </div>
                  </div>
                  <p className="critic-label">Resume ATS Compatibility Grade</p>
                </div>

                {/* Score Chart 2: Answers Score */}
                <div className="score-chart-panel">
                  <h3>Answer Quality Score</h3>
                  <div className="circular-meter-wrapper">
                    <svg className="circular-svg" viewBox="0 0 100 100">
                      <circle className="circle-bg" cx="50" cy="50" r="40" />
                      <circle 
                        className="circle-progress" 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        style={{
                          strokeDasharray: `${2 * Math.PI * 40}`,
                          strokeDashoffset: `${2 * Math.PI * 40 * (1 - evalData.answers_score / 100)}`,
                          stroke: getScoreColor(evalData.answers_score)
                        }}
                      />
                    </svg>
                    <div className="percentage-numerical-glow" style={{ color: getScoreColor(evalData.answers_score) }}>
                      {evalData.answers_score}<span>%</span>
                    </div>
                  </div>
                  <p className="critic-label">Technical & Verbal Quality Grade</p>
                </div>

                {/* Final Verdict Badge */}
                <div className="verdict-banner-panel">
                  <Award size={42} className="verdict-medal" />
                  <div className="verdict-info-meta">
                    <span className="verdict-meta-title">Hiring Verdict</span>
                    <span className={`verdict-pill-badge ${getVerdictBadgeClass(evalData.overall_verdict)}`}>
                      {evalData.overall_verdict}
                    </span>
                  </div>
                  <p className="verdict-explanatory">
                    AI Recruiter decision based on combined resume alignment and response accuracy metrics.
                  </p>
                </div>

              </div>

              {/* Section 1: Detailed Resume ATS Audit */}
              <div className="feedback-section-card resume-audit-card">
                <div className="section-card-title-row">
                  <FileText className="section-icon" />
                  <h2>Resume Compatibility & ATS Evaluation</h2>
                </div>

                <div className="ats-critique-text">
                  <strong>ATS Layout & Structure Audit:</strong>
                  <p>{evalData.resume_feedback?.ats_friendliness}</p>
                </div>

                <div className="bullet-critique-grid">
                  <div className="bullet-column bullet-strengths">
                    <h4>Resume Strengths</h4>
                    <ul>
                      {evalData.resume_feedback?.strengths?.map((item, idx) => (
                        <li key={idx}><CheckCircle className="bullet-icon-emerald" size={14} /> {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bullet-column bullet-vulnerabilities">
                    <h4>Resume Vulnerabilities</h4>
                    <ul>
                      {evalData.resume_feedback?.weaknesses?.map((item, idx) => (
                        <li key={idx}><AlertCircle className="bullet-icon-red" size={14} /> {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Interactive checklist action points */}
                <div className="ats-interactive-checklist">
                  <h4>CRITICAL ACTION CHECKLIST TO DEFEAT ATS CHECKS:</h4>
                  <p className="checklist-sub">Check off recommendations as you implement them in your resume builder</p>
                  
                  <div className="action-points-checklist">
                    {evalData.resume_feedback?.action_points?.map((action, idx) => {
                      const isChecked = !!checkedActionPoints[idx];
                      return (
                        <div 
                          key={idx} 
                          className={`checklist-item-row ${isChecked ? 'item-checked' : ''}`}
                          onClick={() => toggleActionPoint(idx)}
                        >
                          <div className="chk-box-wrapper">
                            {isChecked ? (
                              <CheckSquare className="chk-box active-chk" size={18} />
                            ) : (
                              <Square className="chk-box" size={18} />
                            )}
                          </div>
                          <span className="action-instruction-text">{action}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 2: side-by-side QA Comparison */}
              <div className="feedback-section-card answers-evaluation-card">
                <div className="section-card-title-row">
                  <Sparkles className="section-icon" />
                  <h2>Transcript Review & Suggested Blueprints</h2>
                </div>

                <div className="dialogues-comparison-wrapper">
                  {evalData.answers_feedback?.map((turnData, idx) => (
                    <div key={idx} className="qa-comparison-block">
                      <div className="qa-comparison-header">
                        <span className="question-num-tag">Turn {idx + 1} Question Critique</span>
                        <span className="turn-accuracy-score" style={{ backgroundColor: getScoreColor(turnData.score) + '22', color: getScoreColor(turnData.score), border: `1px solid ${getScoreColor(turnData.score)}44` }}>
                          Accuracy Score: {turnData.score}/100
                        </span>
                      </div>

                      <div className="qa-question-field">
                        <strong>Question Asked:</strong>
                        <p>{turnData.question}</p>
                      </div>

                      {/* Side by side dialogue comparisons */}
                      <div className="side-by-side-grid">
                        <div className="comparison-side candidate-response-side">
                          <h5>Your Response</h5>
                          <p>{turnData.candidate_answer}</p>
                          
                          <div className="side-critique-notes">
                            <div className="strength-note">
                              <strong>Response Strengths:</strong>
                              <p>{turnData.strengths}</p>
                            </div>
                            <div className="improvement-note">
                              <strong>Key Vulnerabilities:</strong>
                              <p>{turnData.improvement}</p>
                            </div>
                          </div>
                        </div>

                        <div className="comparison-side ideal-blueprint-side">
                          <div className="ideal-side-label">
                            <Sparkles size={14} /> <span>Suggested Perfect Response Blueprint</span>
                          </div>
                          <p className="ideal-text-blueprint">{turnData.ideal_answer}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: General Suggestions */}
              <div className="feedback-section-card general-polish-card">
                <div className="section-card-title-row">
                  <Award className="section-icon" />
                  <h2>Strategic Communication & Behavioral Tips</h2>
                </div>

                <ul className="behavioral-tips-list">
                  {evalData.general_suggestions?.map((tip, idx) => (
                    <li key={idx}>
                      <ChevronRight size={16} className="tip-arrow" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Printable Page Footer */}
              <div className="print-only print-scorecard-footer">
                <p>Mock Interview Coach Compiled Report Card • Powered by eSkillVeda AI Engines</p>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default MockInterview;
