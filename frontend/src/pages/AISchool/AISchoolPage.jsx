import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  TrendingUp,
  Award,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  Sliders,
  Globe,
  BrainCircuit,
  GraduationCap,
  Layers,
  Lightbulb,
  FileText,
  Key,
  Flame,
  Check,
  RotateCcw,
  BookMarked,
  Camera,
  Image as ImageIcon,
  Languages,
  Volume2,
  UploadCloud,
  Paperclip,
  ChevronDown
} from 'lucide-react';
import {
  BOARDS,
  CLASSES,
  LANGUAGES,
  CURRICULUM_DATA,
  SAMPLE_PROMPTS
} from './curriculumData';
import {
  askSocraticTutor,
  generateCurriculumQuiz,
  analyzeSkillGap,
  solveHomeworkStep,
  generateTeacherStudioContent,
  analyzeImageWithGemini,
  liveTranslateWithGemini,
  GEMINI_MODELS
} from '../../services/vidyaiService';
import './AISchool.css';

export default function AISchoolPage() {
  // Curriculum Context State
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedClass, setSelectedClass] = useState('10');
  const [selectedSubject, setSelectedSubject] = useState('Science');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Active Mode: 'tutor' | 'image' | 'translate' | 'quiz' | 'gap' | 'homework' | 'teacher'
  const [activeMode, setActiveMode] = useState('tutor');

  // Model Engine Settings (Modal closed by default)
  const [selectedModel, setSelectedModel] = useState('gemini-3.7-flash');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('vidyai_gemini_key') || '');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [telemetry, setTelemetry] = useState({
    model: 'Gemini 3.7 Flash',
    latencyMs: 0,
    tokens: 0,
    grounded: true
  });

  // Dynamic Curriculum Resolution
  const curriculumKey = `${selectedBoard}-${selectedClass}-${selectedSubject.toLowerCase()}`;
  const currentCurriculum =
    CURRICULUM_DATA[curriculumKey] ||
    CURRICULUM_DATA['CBSE-10-science'] ||
    Object.values(CURRICULUM_DATA)[0];

  const chaptersList = currentCurriculum?.chapters || [];
  const currentChapter = chaptersList[selectedChapterIndex] || chaptersList[0] || null;

  // Socratic Tutor Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello and Welcome to **VidyAI**! 🎓\n\nI am your AI study companion for **${selectedBoard} Class ${selectedClass} ${selectedSubject}**.\n\nCurrent Topic: **${currentChapter?.title || 'General'}**.\n\nAsk me anything! I will explain concepts step-by-step with real-life examples, formulas, and diagrams.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatImage, setChatImage] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef(null);
  const chatFileInputRef = useRef(null);

  // Quiz State
  const [quizData, setQuizData] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Skill Gap State
  const [weaknessInput, setWeaknessInput] = useState('Chemical equation balancing, redox reactions, and word problems in quadratic equations.');
  const [targetScoreInput, setTargetScoreInput] = useState('90%+ in Board Exams');
  const [gapPlanResult, setGapPlanResult] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  // Homework Solver State
  const [homeworkProblem, setHomeworkProblem] = useState(SAMPLE_PROMPTS.homework[0].prompt);
  const [homeworkResult, setHomeworkResult] = useState(null);
  const [hwLoading, setHwLoading] = useState(false);

  // Multimodal Image / Vision Solver State (gemini-3.1-flash-lite-image)
  const [visionImage, setVisionImage] = useState(null);
  const [visionImageBase64, setVisionImageBase64] = useState(null);
  const [visionPrompt, setVisionPrompt] = useState('Transcribe and solve this textbook question step-by-step with formulas and clear explanation.');
  const [visionResult, setVisionResult] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const visionFileInputRef = useRef(null);

  // Live Multilingual Translate State (gemini-3.5-live-translate-preview)
  const [transSourceLang, setTransSourceLang] = useState('en');
  const [transTargetLang, setTransTargetLang] = useState('as');
  const [textToTranslate, setTextToTranslate] = useState('Newton\'s First Law states that every object will continue in its state of rest or uniform motion unless an external force acts on it. In Assamese, inertia is called জড়তা.');
  const [translatedResult, setTranslatedResult] = useState(null);
  const [transLoading, setTransLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Teacher Studio State
  const [teacherTaskType, setTeacherTaskType] = useState('lesson_plan');
  const [teacherInstructions, setTeacherInstructions] = useState('Include 45-min period schedule, key learning outcomes, and assessment questions.');
  const [teacherResult, setTeacherResult] = useState(null);
  const [teacherLoading, setTeacherLoading] = useState(false);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  // Update welcome message when context changes
  useEffect(() => {
    if (chatMessages.length === 1) {
      setChatMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Welcome to **VidyAI**! 🎓\n\nWe are currently studying **${selectedBoard} Class ${selectedClass} ${selectedSubject}** → *${currentChapter?.title || 'General'}*.\n\nHow can I help you understand this chapter today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [selectedBoard, selectedClass, selectedSubject, selectedChapterIndex]);

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('vidyai_gemini_key', key);
    setShowSettingsModal(false);
  };

  // --- ACTIONS ---

  // Handle Image Upload for Chat
  const handleChatImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target.result.split(',')[1];
      setChatImage({
        name: file.name,
        type: file.type,
        data: base64String,
        preview: event.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  // Socratic Tutor Send Message
  const handleSendMessage = async (textToSend = userInput) => {
    const query = textToSend.trim();
    if ((!query && !chatImage) || isAiLoading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: query || 'Explain the attached question/diagram step-by-step.',
      imagePreview: chatImage?.preview,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const imageToProcess = chatImage;
    setUserInput('');
    setChatImage(null);
    setIsAiLoading(true);

    const startTime = performance.now();

    try {
      let response;
      if (imageToProcess) {
        response = await analyzeImageWithGemini({
          base64Data: imageToProcess.data,
          mimeType: imageToProcess.type,
          promptText: query || 'Explain this question and diagram step-by-step for school syllabus.',
          curriculumContext: {
            board: selectedBoard,
            classLevel: selectedClass,
            subject: selectedSubject,
            chapter: currentChapter
          },
          language: selectedLanguage,
          apiKey: apiKey || null
        });
      } else {
        response = await askSocraticTutor({
          message: query,
          curriculumContext: {
            board: selectedBoard,
            classLevel: selectedClass,
            subject: selectedSubject,
            chapter: currentChapter,
            topic: currentChapter?.topics?.[0] || null
          },
          language: selectedLanguage,
          history: chatMessages,
          apiKey: apiKey || null,
          model: selectedModel
        });
      }

      const elapsed = Math.round(performance.now() - startTime);

      setTelemetry({
        model: response.modelUsed || (imageToProcess ? 'Gemini 3.1 Flash-Lite Image' : selectedModel),
        latencyMs: elapsed,
        tokens: response.usage?.totalTokenCount || Math.round(response.text.length / 3.5),
        grounded: true
      });

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.text,
        modelUsed: response.modelUsed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `⚠️ **VidyAI Notice**: ${err.message}\n\nPlease check your internet connection or configure an API key in settings.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Multimodal Vision Solver Actions
  const handleVisionImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target.result.split(',')[1];
      setVisionImage({
        name: file.name,
        type: file.type,
        preview: event.target.result
      });
      setVisionImageBase64(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeVisionImage = async () => {
    if (!visionImageBase64 || visionLoading) return;
    setVisionLoading(true);
    const startTime = performance.now();

    try {
      const res = await analyzeImageWithGemini({
        base64Data: visionImageBase64,
        mimeType: visionImage?.type || 'image/jpeg',
        promptText: visionPrompt,
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapter: currentChapter
        },
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: 'gemini-3.1-flash-lite-image',
        latencyMs: elapsed
      }));

      setVisionResult(res.text);
    } catch (err) {
      console.error(err);
      setVisionResult(`Error analyzing image: ${err.message}`);
    } finally {
      setVisionLoading(false);
    }
  };

  // Live Multilingual Translate Actions
  const handleLiveTranslate = async () => {
    if (!textToTranslate.trim() || transLoading) return;
    setTransLoading(true);
    const startTime = performance.now();

    try {
      const res = await liveTranslateWithGemini({
        text: textToTranslate,
        sourceLang: transSourceLang,
        targetLang: transTargetLang,
        curriculumDomain: `${selectedSubject} (${selectedBoard} Class ${selectedClass})`,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: 'gemini-3.5-live-translate-preview',
        latencyMs: elapsed
      }));

      setTranslatedResult(res.text);
    } catch (err) {
      console.error(err);
      setTranslatedResult(`Error during translation: ${err.message}`);
    } finally {
      setTransLoading(false);
    }
  };

  const handleTextToSpeech = (text) => {
    if (!window.speechSynthesis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const cleanText = text.replace(/[*#>`]/g, '').slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Generate Quiz
  const handleGenerateQuiz = async () => {
    setQuizLoading(true);
    setUserAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(0);

    const startTime = performance.now();

    try {
      const res = await generateCurriculumQuiz({
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject
        },
        chapter: currentChapter,
        count: 5,
        difficulty: currentChapter?.difficulty || 'Medium',
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: res.modelUsed || selectedModel,
        latencyMs: elapsed
      }));

      setQuizData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectAnswer = (qIndex, optIndex) => {
    if (isQuizSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qIndex]: optIndex
    }));
  };

  const handleSubmitQuiz = () => {
    if (!quizData?.questions) return;
    let score = 0;
    quizData.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswerIndex) {
        score += 1;
      }
    });
    setQuizScore(score);
    setIsQuizSubmitted(true);
  };

  // Skill Gap Analysis
  const handleAnalyzeGap = async () => {
    if (!weaknessInput.trim() || gapLoading) return;
    setGapLoading(true);

    const startTime = performance.now();
    try {
      const res = await analyzeSkillGap({
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject
        },
        weaknesses: weaknessInput,
        targetScore: targetScoreInput,
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: res.modelUsed || selectedModel,
        latencyMs: elapsed
      }));

      setGapPlanResult(res.text);
    } catch (err) {
      console.error(err);
      setGapPlanResult(`Error generating study plan: ${err.message}`);
    } finally {
      setGapLoading(false);
    }
  };

  // Homework Solver
  const handleSolveHomework = async () => {
    if (!homeworkProblem.trim() || hwLoading) return;
    setHwLoading(true);

    const startTime = performance.now();
    try {
      const res = await solveHomeworkStep({
        problemStatement: homeworkProblem,
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject
        },
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: res.modelUsed || selectedModel,
        latencyMs: elapsed
      }));

      setHomeworkResult(res.text);
    } catch (err) {
      console.error(err);
      setHomeworkResult(`Error providing homework assistance: ${err.message}`);
    } finally {
      setHwLoading(false);
    }
  };

  // Teacher Studio Generator
  const handleGenerateTeacherContent = async () => {
    setTeacherLoading(true);
    const startTime = performance.now();
    try {
      const res = await generateTeacherStudioContent({
        taskType: teacherTaskType,
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject
        },
        chapter: currentChapter,
        customInstructions: teacherInstructions,
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      const elapsed = Math.round(performance.now() - startTime);
      setTelemetry((prev) => ({
        ...prev,
        model: res.modelUsed || selectedModel,
        latencyMs: elapsed
      }));

      setTeacherResult(res.text);
    } catch (err) {
      console.error(err);
      setTeacherResult(`Error generating teacher content: ${err.message}`);
    } finally {
      setTeacherLoading(false);
    }
  };

  return (
    <div className="vidyai-container">
      {/* --- TOP CLASSROOM HEADER --- */}
      <header className="vidyai-header-card">
        <div className="header-left">
          <div className="header-icon-badge">
            <GraduationCap size={28} />
          </div>
          <div className="header-text-block">
            <div className="header-title-row">
              <h1 className="header-main-title">VidyAI Smart Classroom</h1>
              <span className="header-tag">AI School</span>
            </div>
            <p className="header-desc-text">
              Syllabus-grounded AI learning assistant for school students in English, Assamese, and Hindi.
            </p>
          </div>
        </div>

        {/* Global Selectors */}
        <div className="header-right-controls">
          {/* Language Selector */}
          <div className="lang-picker-box">
            <Globe size={16} className="picker-icon" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="lang-select-elem"
              aria-label="Select Language"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>
          </div>

          {/* Model Engine Settings Pill */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="model-settings-btn"
            title="Configure AI Models & Keys"
          >
            <BrainCircuit size={16} />
            <span>Gemini 3.7 & 3.1</span>
            <Sliders size={13} />
          </button>
        </div>
      </header>

      {/* --- SYLLABUS & CHAPTER CONTROLS BAR --- */}
      <section className="syllabus-control-bar" aria-label="Syllabus and Chapter Controls">
        <div className="control-filter-row">
          {/* Board Selector */}
          <div className="filter-group">
            <span className="filter-label">Board:</span>
            <div className="filter-pills-list">
              {BOARDS.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBoard(b.id);
                    setSelectedChapterIndex(0);
                  }}
                  className={`filter-pill ${selectedBoard === b.id ? 'active' : ''}`}
                >
                  {b.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Class Selector */}
          <div className="filter-group">
            <span className="filter-label">Class:</span>
            <div className="filter-pills-list">
              {CLASSES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedClass(c.id);
                    setSelectedChapterIndex(0);
                  }}
                  className={`filter-pill ${selectedClass === c.id ? 'active' : ''}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Selector */}
          <div className="filter-group">
            <span className="filter-label">Subject:</span>
            <div className="filter-pills-list">
              {['Science', 'Mathematics', 'AI'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => {
                    setSelectedSubject(sub);
                    setSelectedChapterIndex(0);
                  }}
                  className={`filter-pill ${selectedSubject === sub ? 'active' : ''}`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chapter Selection Dropdown & Info */}
        <div className="chapter-selector-strip">
          <div className="chapter-dropdown-wrap">
            <BookMarked size={18} className="strip-icon" />
            <label className="strip-label">Select Chapter:</label>
            <select
              value={selectedChapterIndex}
              onChange={(e) => setSelectedChapterIndex(Number(e.target.value))}
              className="chapter-dropdown-select"
            >
              {chaptersList.map((ch, idx) => (
                <option key={ch.id || idx} value={idx}>
                  Chapter {ch.number}: {ch.title} {ch.title_as ? `(${ch.title_as})` : ''}
                </option>
              ))}
            </select>
          </div>

          {currentChapter && (
            <div className="chapter-meta-pills">
              <span className="meta-pill difficulty">Level: {currentChapter.difficulty}</span>
              {currentChapter.keyFormulas?.[0] && (
                <span className="meta-pill formula" title={currentChapter.keyFormulas.join(' | ')}>
                  Formula: {currentChapter.keyFormulas[0]}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* --- STUDENT-FRIENDLY WORKSPACE MODES --- */}
      <nav className="student-mode-cards-grid" aria-label="Study Modes">
        <button
          onClick={() => setActiveMode('tutor')}
          className={`student-mode-card ${activeMode === 'tutor' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box tutor-icon">
            <BrainCircuit size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Ask AI Tutor</div>
            <div className="mode-card-desc">Socratic concept learning & examples</div>
          </div>
        </button>

        <button
          onClick={() => setActiveMode('image')}
          className={`student-mode-card ${activeMode === 'image' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box vision-icon">
            <Camera size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Snap & Solve</div>
            <div className="mode-card-desc">Upload textbook photo or diagram</div>
          </div>
          <span className="mode-badge-pill">3.1 Vision</span>
        </button>

        <button
          onClick={() => setActiveMode('translate')}
          className={`student-mode-card ${activeMode === 'translate' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box translate-icon">
            <Languages size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Live Translator</div>
            <div className="mode-card-desc">English ⇄ Assamese ⇄ Hindi with audio</div>
          </div>
          <span className="mode-badge-pill">3.5 Live</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('quiz');
            if (!quizData && !quizLoading) handleGenerateQuiz();
          }}
          className={`student-mode-card ${activeMode === 'quiz' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box quiz-icon">
            <HelpCircle size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Practice Quiz</div>
            <div className="mode-card-desc">Test yourself & get instant score</div>
          </div>
        </button>

        <button
          onClick={() => setActiveMode('gap')}
          className={`student-mode-card ${activeMode === 'gap' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box plan-icon">
            <TrendingUp size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Study Roadmap</div>
            <div className="mode-card-desc">4-week exam recovery plan</div>
          </div>
        </button>

        <button
          onClick={() => setActiveMode('homework')}
          className={`student-mode-card ${activeMode === 'homework' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box hw-icon">
            <Flame size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Homework Help</div>
            <div className="mode-card-desc">Step-by-step hints for tough problems</div>
          </div>
        </button>

        <button
          onClick={() => setActiveMode('teacher')}
          className={`student-mode-card ${activeMode === 'teacher' ? 'active' : ''}`}
        >
          <div className="mode-card-icon-box teacher-icon">
            <Layers size={22} />
          </div>
          <div className="mode-card-info">
            <div className="mode-card-title">Teacher Studio</div>
            <div className="mode-card-desc">Lesson plans, rubrics & test sheets</div>
          </div>
        </button>
      </nav>

      {/* --- ACTIVE MAIN WORKSPACE CARD --- */}
      <main className="student-workspace-card">
        {/* Status & Model Banner */}
        <div className="workspace-status-header">
          <div className="status-item">
            <span className="status-dot"></span>
            <span className="status-label">Active Lesson:</span>
            <strong className="status-highlight">
              {selectedBoard} Class {selectedClass} • {currentChapter?.title || selectedSubject}
            </strong>
          </div>
          <div className="status-item right">
            <span className="engine-tag">{telemetry.model}</span>
            {telemetry.latencyMs > 0 && <span className="latency-tag">{telemetry.latencyMs}ms</span>}
          </div>
        </div>

        {/* ================= MODE 1: SOCRATIC AI TUTOR ================= */}
        {activeMode === 'tutor' && (
          <div className="tutor-workspace-view">
            {/* Helpful Prompt Chips */}
            <div className="helpful-chips-row">
              <span className="chips-title">💡 Quick Questions:</span>
              {SAMPLE_PROMPTS.tutor.map((sp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sp.prompt)}
                  className="quick-chip-btn"
                >
                  {sp.title}
                </button>
              ))}
            </div>

            {/* Chat Stream Box */}
            <div className="student-chat-stream" role="log" aria-live="polite">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-bubble-container ${msg.sender === 'user' ? 'from-student' : 'from-ai'}`}
                >
                  <div className="bubble-sender-avatar">
                    {msg.sender === 'user' ? (
                      <div className="student-avatar">You</div>
                    ) : (
                      <div className="ai-avatar">
                        <GraduationCap size={18} />
                      </div>
                    )}
                  </div>

                  <div className="bubble-message-box">
                    <div className="bubble-top-meta">
                      <span className="bubble-author">
                        {msg.sender === 'user' ? 'Student' : 'VidyAI Tutor'}
                      </span>
                      <span className="bubble-time">{msg.timestamp}</span>
                    </div>

                    {msg.imagePreview && (
                      <div className="chat-uploaded-preview">
                        <img src={msg.imagePreview} alt="Uploaded attachment" />
                      </div>
                    )}

                    <div className="bubble-rendered-text">
                      {msg.text.split('\n').map((line, lIdx) => {
                        if (line.startsWith('### ')) {
                          return <h3 key={lIdx} className="student-h3">{line.replace('### ', '')}</h3>;
                        }
                        if (line.startsWith('## ')) {
                          return <h2 key={lIdx} className="student-h2">{line.replace('## ', '')}</h2>;
                        }
                        if (line.startsWith('> ')) {
                          return (
                            <blockquote key={lIdx} className="student-quote">
                              {line.replace('> ', '')}
                            </blockquote>
                          );
                        }
                        if (line.startsWith('- ') || line.startsWith('* ')) {
                          return <li key={lIdx} className="student-li">{line.replace(/^[-*]\s*/, '')}</li>;
                        }
                        if (/^\d+\.\s/.test(line)) {
                          return <div key={lIdx} className="student-num-step">{line}</div>;
                        }
                        if (!line.trim()) {
                          return <div key={lIdx} className="student-spacer" />;
                        }
                        return <p key={lIdx} className="student-p">{line}</p>;
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {isAiLoading && (
                <div className="chat-bubble-container from-ai loading-state">
                  <div className="bubble-sender-avatar">
                    <div className="ai-avatar pulse">
                      <Sparkles size={18} />
                    </div>
                  </div>
                  <div className="bubble-message-box loading-box">
                    <div className="loading-spinner-row">
                      <span className="spinner-dot"></span>
                      <span className="spinner-dot"></span>
                      <span className="spinner-dot"></span>
                      <span className="loading-msg">VidyAI is preparing a step-by-step explanation...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Attachment Bar */}
            {chatImage && (
              <div className="chat-selected-file-pill">
                <ImageIcon size={16} />
                <span className="file-name">{chatImage.name}</span>
                <button onClick={() => setChatImage(null)} className="remove-file-btn">
                  <XCircle size={16} />
                </button>
              </div>
            )}

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="student-chat-input-bar"
            >
              <input
                type="file"
                ref={chatFileInputRef}
                onChange={handleChatImageSelect}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => chatFileInputRef.current?.click()}
                className="attach-camera-btn"
                title="Attach question image or diagram (Gemini 3.1 Lite Image)"
              >
                <Camera size={20} />
              </button>

              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={`Ask anything on ${currentChapter?.title || selectedSubject} (${selectedLanguage === 'as' ? 'অসমীয়াত প্ৰশ্ন সোধক' : 'in English or Assamese'})...`}
                className="student-text-input"
                disabled={isAiLoading}
              />

              <button
                type="submit"
                disabled={(!userInput.trim() && !chatImage) || isAiLoading}
                className="send-message-btn"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        )}

        {/* ================= MODE 2: SNAP & SOLVE (GEMINI 3.1 VISION) ================= */}
        {activeMode === 'image' && (
          <div className="vision-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">📷 Snap & Solve: Textbook & Diagram Solver</h2>
                <p className="view-subtitle">
                  Upload a photo of your textbook question, math problem, circuit diagram, or geometry figure.
                </p>
              </div>
              <div className="model-indicator-badge">gemini-3.1-flash-lite-image</div>
            </div>

            <div className="vision-two-col-layout">
              {/* Left: Upload Box */}
              <div className="vision-upload-card">
                <input
                  type="file"
                  ref={visionFileInputRef}
                  onChange={handleVisionImageUpload}
                  accept="image/*"
                  style={{ display: 'none' }}
                />

                {visionImage ? (
                  <div className="image-preview-box">
                    <img src={visionImage.preview} alt="Uploaded problem" className="preview-element" />
                    <button
                      onClick={() => {
                        setVisionImage(null);
                        setVisionImageBase64(null);
                      }}
                      className="change-image-btn"
                    >
                      Choose Different Photo
                    </button>
                  </div>
                ) : (
                  <div
                    className="upload-dropzone-inner"
                    onClick={() => visionFileInputRef.current?.click()}
                  >
                    <UploadCloud size={48} className="upload-icon" />
                    <h3 className="upload-title">Click to Upload Question Photo</h3>
                    <p className="upload-hint">Supports PNG, JPG, JPEG from phone or computer</p>
                    <button className="select-file-btn">Select Image</button>
                  </div>
                )}
              </div>

              {/* Right: Question Directives & Action */}
              <div className="vision-action-card">
                <label className="input-label">What should VidyAI help you solve?</label>
                <textarea
                  value={visionPrompt}
                  onChange={(e) => setVisionPrompt(e.target.value)}
                  rows={4}
                  className="student-textarea"
                  placeholder="E.g., Read the question in the image, show step-by-step math working, and explain the formula used..."
                />

                <button
                  onClick={handleAnalyzeVisionImage}
                  disabled={!visionImageBase64 || visionLoading}
                  className="solve-vision-btn"
                >
                  {visionLoading ? (
                    <>
                      <RefreshCw size={18} className="spin-icon" />
                      <span>Reading & Solving Image...</span>
                    </>
                  ) : (
                    <>
                      <Camera size={18} />
                      <span>Solve Image with Gemini 3.1 Vision</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Vision Output Display */}
            {visionResult && (
              <div className="output-result-card">
                <div className="output-card-header">
                  <Lightbulb size={20} />
                  <h3>Step-by-Step Solution & Concept Scaffolding</h3>
                </div>
                <div className="output-card-body">
                  {visionResult.split('\n').map((line, idx) => (
                    <p key={idx} className="result-p">{line}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= MODE 3: LIVE TRANSLATOR (GEMINI 3.5 LIVE) ================= */}
        {activeMode === 'translate' && (
          <div className="translate-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">🌐 Live Multilingual Translation Bridge</h2>
                <p className="view-subtitle">
                  Instant live translation between English, Assamese, and Hindi with school science & math glossaries.
                </p>
              </div>
              <div className="model-indicator-badge">gemini-3.5-live-translate-preview</div>
            </div>

            <div className="translate-two-col-layout">
              {/* Source Box */}
              <div className="translate-card source">
                <div className="trans-header-row">
                  <label className="trans-label">Translate From:</label>
                  <select
                    value={transSourceLang}
                    onChange={(e) => setTransSourceLang(e.target.value)}
                    className="trans-dropdown"
                  >
                    <option value="en">🇬🇧 English</option>
                    <option value="as">🇮🇳 Assamese (অসমীয়া)</option>
                    <option value="hi">🇮🇳 Hindi (हिंदी)</option>
                    <option value="bn">🇮🇳 Bengali (বাংলা)</option>
                  </select>
                </div>

                <textarea
                  value={textToTranslate}
                  onChange={(e) => setTextToTranslate(e.target.value)}
                  rows={6}
                  className="trans-input-area"
                  placeholder="Type or paste any textbook paragraph or concept..."
                />

                <div className="trans-footer-row">
                  <button
                    onClick={handleLiveTranslate}
                    disabled={transLoading || !textToTranslate.trim()}
                    className="execute-translate-btn"
                  >
                    {transLoading ? (
                      <>
                        <RefreshCw size={16} className="spin-icon" />
                        <span>Translating...</span>
                      </>
                    ) : (
                      <>
                        <Languages size={16} />
                        <span>Translate Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Target Box */}
              <div className="translate-card target">
                <div className="trans-header-row">
                  <label className="trans-label">Translate To:</label>
                  <select
                    value={transTargetLang}
                    onChange={(e) => setTransTargetLang(e.target.value)}
                    className="trans-dropdown"
                  >
                    <option value="as">🇮🇳 Assamese (অসমীয়া)</option>
                    <option value="en">🇬🇧 English</option>
                    <option value="hi">🇮🇳 Hindi (हिंदी)</option>
                    <option value="bn">🇮🇳 Bengali (বাংলা)</option>
                  </select>

                  {translatedResult && (
                    <button
                      onClick={() => handleTextToSpeech(translatedResult)}
                      className={`audio-speak-btn ${isSpeaking ? 'speaking' : ''}`}
                      title="Listen to pronunciation"
                    >
                      <Volume2 size={16} />
                      <span>{isSpeaking ? 'Stop Audio' : 'Speak'}</span>
                    </button>
                  )}
                </div>

                <div className="trans-result-display">
                  {translatedResult ? (
                    <div className="trans-rendered-body">
                      {translatedResult.split('\n').map((line, idx) => (
                        <p key={idx} className="trans-result-p">{line}</p>
                      ))}
                    </div>
                  ) : (
                    <div className="trans-empty-state">
                      <Languages size={36} className="empty-icon" />
                      <p>Click "Translate Now" to view the bilingual translation and scientific glossary.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 4: PRACTICE QUIZ ================= */}
        {activeMode === 'quiz' && (
          <div className="quiz-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">
                  {quizData?.quizTitle || `${selectedBoard} Class ${selectedClass} ${currentChapter?.title} Quiz`}
                </h2>
                <p className="view-subtitle">
                  Test your understanding with 5 syllabus-grounded questions.
                </p>
              </div>

              <button
                onClick={handleGenerateQuiz}
                disabled={quizLoading}
                className="new-quiz-action-btn"
              >
                <RefreshCw size={16} className={quizLoading ? 'spin-icon' : ''} />
                <span>{quizLoading ? 'Generating...' : 'Create New Test'}</span>
              </button>
            </div>

            {quizLoading ? (
              <div className="quiz-loading-banner">
                <RefreshCw size={36} className="spin-icon" />
                <p>Generating new questions for {currentChapter?.title}...</p>
              </div>
            ) : quizData?.questions?.length > 0 ? (
              <div className="quiz-cards-flow">
                {quizData.questions.map((q, qIndex) => {
                  const selectedOpt = userAnswers[qIndex];
                  const isCorrect = selectedOpt === q.correctAnswerIndex;
                  return (
                    <div key={q.id || qIndex} className="quiz-single-question-card">
                      <div className="q-card-top">
                        <span className="q-number-pill">Question {qIndex + 1}</span>
                        <span className="q-topic-ref">{q.syllabusReference || currentChapter?.title}</span>
                      </div>

                      <h3 className="q-question-heading">{q.question}</h3>

                      <div className="q-options-stack">
                        {q.options.map((opt, optIndex) => {
                          let btnClass = 'quiz-option-button';
                          if (selectedOpt === optIndex) btnClass += ' selected';
                          if (isQuizSubmitted) {
                            if (optIndex === q.correctAnswerIndex) {
                              btnClass += ' correct';
                            } else if (selectedOpt === optIndex) {
                              btnClass += ' incorrect';
                            }
                          }

                          return (
                            <button
                              key={optIndex}
                              onClick={() => handleSelectAnswer(qIndex, optIndex)}
                              className={btnClass}
                              disabled={isQuizSubmitted}
                            >
                              <span className="opt-key">{String.fromCharCode(65 + optIndex)}</span>
                              <span className="opt-title">{opt.replace(/^[A-D]\)\s*/, '')}</span>
                              {isQuizSubmitted && optIndex === q.correctAnswerIndex && (
                                <Check size={18} className="status-mark check" />
                              )}
                              {isQuizSubmitted && selectedOpt === optIndex && !isCorrect && (
                                <XCircle size={18} className="status-mark cross" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation on Submission */}
                      {isQuizSubmitted && (
                        <div className={`answer-explanation-box ${isCorrect ? 'is-correct' : 'is-incorrect'}`}>
                          <div className="explanation-header">
                            {isCorrect ? '✅ Well Done! Correct Answer' : '❌ Review Concept'}
                          </div>
                          <p className="explanation-paragraph">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Submit Actions */}
                <div className="quiz-submission-bar">
                  {!isQuizSubmitted ? (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(userAnswers).length === 0}
                      className="submit-answers-btn"
                    >
                      Submit Answers & View Score
                    </button>
                  ) : (
                    <div className="score-reveal-card">
                      <div className="score-circle-badge">
                        <Award size={28} />
                        <span>Your Score: {quizScore} / {quizData.questions.length}</span>
                      </div>
                      <p className="score-summary-feedback">
                        {quizScore === quizData.questions.length
                          ? '🌟 Excellent! You scored 100% on this topic.'
                          : quizScore >= 3
                          ? '👍 Good job! Review the explanations above to master missed concepts.'
                          : '📚 Ask VidyAI Socratic Tutor to explain the difficult questions!'}
                      </p>
                      <button onClick={handleGenerateQuiz} className="try-another-quiz-btn">
                        <RotateCcw size={16} />
                        <span>Try Another Quiz</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="quiz-empty-prompt">
                <HelpCircle size={40} className="empty-icon" />
                <h3>Ready to Test Your Knowledge?</h3>
                <p>Generate a quiz on {currentChapter?.title || selectedSubject}.</p>
                <button onClick={handleGenerateQuiz} className="start-quiz-btn">
                  Start Quiz
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= MODE 5: STUDY ROADMAP & GAP ================= */}
        {activeMode === 'gap' && (
          <div className="gap-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">🎯 4-Week Study Plan & Learning Gap Recovery</h2>
                <p className="view-subtitle">
                  Get a personalized, week-by-week study roadmap to master weak topics and prepare for exams.
                </p>
              </div>
            </div>

            <div className="gap-input-form-card">
              <div className="input-group">
                <label className="input-label">Which topics do you find difficult or confusing?</label>
                <textarea
                  value={weaknessInput}
                  onChange={(e) => setWeaknessInput(e.target.value)}
                  rows={3}
                  className="student-textarea"
                  placeholder="E.g., Electricity circuits, Ohm's law numericals, and Trigonometry formulas..."
                />
              </div>

              <div className="input-row">
                <div className="input-group flex-1">
                  <label className="input-label">Target Exam Goal:</label>
                  <input
                    type="text"
                    value={targetScoreInput}
                    onChange={(e) => setTargetScoreInput(e.target.value)}
                    className="student-text-input"
                  />
                </div>

                <button
                  onClick={handleAnalyzeGap}
                  disabled={gapLoading || !weaknessInput.trim()}
                  className="generate-roadmap-btn"
                >
                  {gapLoading ? (
                    <>
                      <RefreshCw size={16} className="spin-icon" />
                      <span>Creating Roadmap...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Generate 4-Week Plan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {gapPlanResult && (
              <div className="output-result-card roadmap-card">
                <div className="output-card-header">
                  <TrendingUp size={20} />
                  <h3>Your 4-Week Curriculum Recovery Schedule</h3>
                </div>
                <div className="output-card-body">
                  {gapPlanResult.split('\n').map((line, idx) => {
                    if (line.startsWith('### ') || line.startsWith('## ')) {
                      return <h4 key={idx} className="roadmap-h4">{line.replace(/^#{2,3}\s*/, '')}</h4>;
                    }
                    if (line.startsWith('**Week')) {
                      return <div key={idx} className="week-highlight-tag">{line}</div>;
                    }
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return <li key={idx} className="roadmap-li">{line.replace(/^[-*]\s*/, '')}</li>;
                    }
                    return <p key={idx} className="result-p">{line}</p>;
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= MODE 6: HOMEWORK HELPER ================= */}
        {activeMode === 'homework' && (
          <div className="homework-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">⚡ Homework Helper: Step-by-Step Guidance</h2>
                <p className="view-subtitle">
                  Get helpful clues, formulas, and hints for tough math or science questions without spoiling the final answer.
                </p>
              </div>
            </div>

            <div className="hw-input-card">
              <label className="input-label">Type or Paste Homework Question:</label>
              <textarea
                value={homeworkProblem}
                onChange={(e) => setHomeworkProblem(e.target.value)}
                rows={3}
                className="student-textarea"
                placeholder="Paste your numerical or question here..."
              />

              <div className="hw-quick-presets-row">
                <span className="presets-label">Examples:</span>
                {SAMPLE_PROMPTS.homework.map((hp, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHomeworkProblem(hp.prompt)}
                    className="preset-sample-btn"
                  >
                    {hp.title}
                  </button>
                ))}
              </div>

              <div className="hw-submit-row">
                <button
                  onClick={handleSolveHomework}
                  disabled={hwLoading || !homeworkProblem.trim()}
                  className="get-hw-help-btn"
                >
                  {hwLoading ? (
                    <>
                      <RefreshCw size={16} className="spin-icon" />
                      <span>Analyzing Problem...</span>
                    </>
                  ) : (
                    <>
                      <Flame size={16} />
                      <span>Get Guided Hints & Formula</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {homeworkResult && (
              <div className="output-result-card">
                <div className="output-card-header">
                  <Lightbulb size={20} />
                  <h3>Guided Solution Scaffolding</h3>
                </div>
                <div className="output-card-body">
                  {homeworkResult.split('\n').map((line, idx) => (
                    <p key={idx} className="result-p">{line}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= MODE 7: TEACHER STUDIO ================= */}
        {activeMode === 'teacher' && (
          <div className="teacher-workspace-view">
            <div className="mode-view-header">
              <div>
                <h2 className="view-title">👩‍🏫 Teacher & Content Studio</h2>
                <p className="view-subtitle">
                  Generate NEP 2020 lesson plans, rubric guides, and bilingual worksheets for class tests.
                </p>
              </div>
            </div>

            <div className="teacher-input-card">
              <div className="teacher-controls-row">
                <div className="input-group flex-1">
                  <label className="input-label">Resource Type:</label>
                  <select
                    value={teacherTaskType}
                    onChange={(e) => setTeacherTaskType(e.target.value)}
                    className="student-select"
                  >
                    <option value="lesson_plan">45-Minute Socratic Lesson Plan</option>
                    <option value="rubric">NEP 2020 Assessment Rubric</option>
                    <option value="worksheet">Bilingual Worksheet with Solutions</option>
                    <option value="glossary">Assamese-English Science Glossary</option>
                  </select>
                </div>

                <div className="input-group flex-2">
                  <label className="input-label">Custom Directives:</label>
                  <input
                    type="text"
                    value={teacherInstructions}
                    onChange={(e) => setTeacherInstructions(e.target.value)}
                    className="student-text-input"
                  />
                </div>

                <button
                  onClick={handleGenerateTeacherContent}
                  disabled={teacherLoading}
                  className="generate-teacher-btn"
                >
                  {teacherLoading ? (
                    <>
                      <RefreshCw size={16} className="spin-icon" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <FileText size={16} />
                      <span>Create Resource</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {teacherResult && (
              <div className="output-result-card">
                <div className="output-card-header">
                  <FileText size={20} />
                  <h3>{teacherTaskType.replace('_', ' ').toUpperCase()} ({currentChapter?.title})</h3>
                </div>
                <div className="output-card-body">
                  {teacherResult.split('\n').map((line, idx) => (
                    <p key={idx} className="result-p">{line}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- AI MODEL SETTINGS MODAL (Controlled by settings button) --- */}
      {showSettingsModal && (
        <div className="modal-backdrop" onClick={() => setShowSettingsModal(false)}>
          <div className="settings-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div className="dialog-title-wrap">
                <Sliders size={20} className="dialog-icon" />
                <h3>VidyAI Model Configuration</h3>
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="dialog-close-btn">
                <XCircle size={22} />
              </button>
            </div>

            <div className="dialog-body">
              <div className="dialog-section">
                <label className="dialog-label">Active Gemini Models in VidyAI:</label>
                <div className="model-options-list">
                  {GEMINI_MODELS.map((m) => (
                    <label key={m.id} className={`model-option-card ${selectedModel === m.id ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name="model_choice"
                        value={m.id}
                        checked={selectedModel === m.id}
                        onChange={() => setSelectedModel(m.id)}
                      />
                      <div className="model-meta-info">
                        <span className="model-main-name">
                          <strong>{m.label}</strong>
                          {m.isPrimary && <span className="primary-pill">Primary</span>}
                        </span>
                        <span className="model-type-pill">{m.type}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="dialog-section">
                <label className="dialog-label">
                  <Key size={15} style={{ display: 'inline', marginRight: '6px' }} />
                  Custom Google Gemini API Key (Optional):
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy... (leave blank to use default eSkillVeda platform key)"
                  className="dialog-input"
                />
              </div>

              <div className="dialog-footer">
                <button onClick={() => handleSaveApiKey(apiKey)} className="save-dialog-btn">
                  Save & Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
