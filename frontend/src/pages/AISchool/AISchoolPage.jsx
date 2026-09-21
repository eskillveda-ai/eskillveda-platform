import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  TrendingUp,
  Award,
  Compass,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Send,
  RefreshCw,
  Sliders,
  Globe,
  BrainCircuit,
  GraduationCap,
  Layers,
  ArrowRight,
  Lightbulb,
  FileText,
  Clock,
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
  Paperclip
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

  // Active Mode: 'tutor' | 'quiz' | 'gap' | 'homework' | 'image' | 'translate' | 'teacher'
  const [activeMode, setActiveMode] = useState('tutor');

  // Model Engine Settings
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

  const currentChapter =
    currentCurriculum?.chapters?.[selectedChapterIndex] ||
    currentCurriculum?.chapters?.[0] ||
    null;

  // Socratic Tutor Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Namaste! I am **VidyAI**, your Socratic AI Tutor powered by **Google Gemini 3.7 Flash (Medium Reasoning)**.\n\nI am synced with the **${selectedBoard} Class ${selectedClass} ${selectedSubject}** syllabus (${currentChapter?.title || 'Active Topic'}).\n\nAsk me any concept, formula, problem, or attach an image diagram for step-by-step guidance!`,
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
  const [weaknessInput, setWeaknessInput] = useState('Struggling with chemical reaction balancing, redox concepts, and word problems in quadratic equations.');
  const [targetScoreInput, setTargetScoreInput] = useState('90%+ (Board Exam Preparation)');
  const [gapPlanResult, setGapPlanResult] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  // Homework Solver State
  const [homeworkProblem, setHomeworkProblem] = useState(SAMPLE_PROMPTS.homework[0].prompt);
  const [homeworkResult, setHomeworkResult] = useState(null);
  const [hwLoading, setHwLoading] = useState(false);

  // Multimodal Image / Vision Solver State (gemini-3.1-flash-lite-image)
  const [visionImage, setVisionImage] = useState(null);
  const [visionImageBase64, setVisionImageBase64] = useState(null);
  const [visionPrompt, setVisionPrompt] = useState('Transcribe and solve this textbook question step-by-step with concept breakdown.');
  const [visionResult, setVisionResult] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const visionFileInputRef = useRef(null);

  // Live Multilingual Translate State (gemini-3.5-live-translate-preview)
  const [transSourceLang, setTransSourceLang] = useState('en');
  const [transTargetLang, setTransTargetLang] = useState('as');
  const [textToTranslate, setTextToTranslate] = useState('Newton\'s First Law states that every object will remain at rest or in uniform motion unless acted upon by an external force. In Assamese, inertia is known as জড়তা (Jarata).');
  const [translatedResult, setTranslatedResult] = useState(null);
  const [transLoading, setTransLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Teacher Studio State
  const [teacherTaskType, setTeacherTaskType] = useState('lesson_plan');
  const [teacherInstructions, setTeacherInstructions] = useState('Include 45-min period breakdown, Bloom taxonomy learning goals, and board exam marking rubrics.');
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
          text: `Namaste! I am **VidyAI**, your Socratic AI Tutor powered by **Google Gemini 3.7 Flash**.\n\nActive Context: **${selectedBoard} Class ${selectedClass} ${selectedSubject}** → *${currentChapter?.title || 'General'}*.\n\nHow can I help you understand this chapter today?`,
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
      text: query || 'Analyze attached diagram/image.',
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
        // Use gemini-3.1-flash-lite-image for image understanding
        response = await analyzeImageWithGemini({
          base64Data: imageToProcess.data,
          mimeType: imageToProcess.type,
          promptText: query || 'Explain this question and diagram step-by-step for my curriculum.',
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
        // Use gemini-3.7-flash for Socratic text reasoning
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
          text: `⚠️ **VidyAI Communication Notice**: ${err.message}\n\nPlease verify your network or configure a valid Google Gemini API key in the Model Engine settings.`,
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
      setGapPlanResult(`Error generating skill gap plan: ${err.message}`);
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
      {/* --- TOP HERO & CONTEXT BAR --- */}
      <header className="vidyai-hero">
        <div className="hero-brand">
          <div className="hero-logo-box">
            <GraduationCap className="hero-icon" size={28} />
          </div>
          <div>
            <div className="hero-title-row">
              <h1 className="hero-title">VidyAI</h1>
              <span className="hero-badge">AI School</span>
              <span className="hero-model-badge">
                <Sparkles size={13} className="sparkle-icon" />
                Gemini 3.7 Flash & 3.1 Vision
              </span>
            </div>
            <p className="hero-subtitle">
              Syllabus-aware • Multilingual (Assamese & English) • Vision OCR & Live Translation
            </p>
          </div>
        </div>

        {/* Global Selectors & Telemetry */}
        <div className="hero-controls">
          {/* Language Selector */}
          <div className="control-group">
            <Globe size={16} className="control-icon" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="control-select"
              aria-label="Select Language"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>
          </div>

          {/* Model Engine Badge & Settings */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="engine-pill-btn"
            title="Configure AI Model & Keys"
          >
            <BrainCircuit size={15} />
            <span className="engine-name">Gemini Models</span>
            <Sliders size={13} className="settings-cog" />
          </button>
        </div>
      </header>

      {/* --- CURRICULUM SELECTOR RIBBON --- */}
      <nav className="curriculum-ribbon" aria-label="Curriculum Selector">
        <div className="ribbon-item">
          <label className="ribbon-label">Board</label>
          <div className="ribbon-pills">
            {BOARDS.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setSelectedBoard(b.id);
                  setSelectedChapterIndex(0);
                }}
                className={`ribbon-pill ${selectedBoard === b.id ? 'active' : ''}`}
              >
                {b.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="ribbon-item">
          <label className="ribbon-label">Class</label>
          <div className="ribbon-pills">
            {CLASSES.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedClass(c.id);
                  setSelectedChapterIndex(0);
                }}
                className={`ribbon-pill ${selectedClass === c.id ? 'active' : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ribbon-item">
          <label className="ribbon-label">Subject</label>
          <div className="ribbon-pills">
            {['Science', 'Mathematics', 'AI'].map((sub) => (
              <button
                key={sub}
                onClick={() => {
                  setSelectedSubject(sub);
                  setSelectedChapterIndex(0);
                }}
                className={`ribbon-pill ${selectedSubject === sub ? 'active' : ''}`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* --- MAIN WORKSPACE GRID --- */}
      <div className="workspace-layout">
        {/* LEFT SIDEBAR: Chapter & Topics Explorer */}
        <aside className="chapter-sidebar">
          <div className="sidebar-header">
            <BookMarked size={18} className="sidebar-header-icon" />
            <h2 className="sidebar-title">Chapters & Syllabus</h2>
          </div>

          <div className="chapter-list">
            {currentCurriculum?.chapters?.map((ch, idx) => (
              <button
                key={ch.id || idx}
                onClick={() => setSelectedChapterIndex(idx)}
                className={`chapter-card-btn ${selectedChapterIndex === idx ? 'active' : ''}`}
              >
                <div className="chapter-num-badge">Ch {ch.number}</div>
                <div className="chapter-meta">
                  <div className="chapter-card-title">{ch.title}</div>
                  {ch.title_as && (
                    <div className="chapter-card-as">{ch.title_as}</div>
                  )}
                  <div className="chapter-card-tag">{ch.difficulty}</div>
                </div>
              </button>
            )) || (
              <div className="empty-state-text">No chapters found for this selection.</div>
            )}
          </div>

          {/* Active Chapter Details Box */}
          {currentChapter && (
            <div className="active-chapter-summary">
              <div className="chapter-summary-header">
                <Lightbulb size={16} />
                <span>Chapter Focus: {currentChapter.title}</span>
              </div>
              <p className="chapter-desc">{currentChapter.description}</p>
              {currentChapter.keyFormulas?.length > 0 && (
                <div className="formula-box">
                  <div className="formula-label">Key Formulas:</div>
                  {currentChapter.keyFormulas.map((f, i) => (
                    <code key={i} className="formula-tag">{f}</code>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>

        {/* RIGHT CONTENT: Mode Workspaces */}
        <main className="main-workspace">
          {/* Workspace Mode Tabs */}
          <div className="mode-nav-bar" role="tablist">
            <button
              onClick={() => setActiveMode('tutor')}
              className={`mode-tab-btn ${activeMode === 'tutor' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'tutor'}
            >
              <BrainCircuit size={17} />
              <span>🧠 Socratic AI Tutor</span>
            </button>

            <button
              onClick={() => setActiveMode('image')}
              className={`mode-tab-btn ${activeMode === 'image' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'image'}
            >
              <Camera size={17} />
              <span>📷 Image & Diagram Vision</span>
              <span className="tab-pill-badge">3.1 Lite</span>
            </button>

            <button
              onClick={() => setActiveMode('translate')}
              className={`mode-tab-btn ${activeMode === 'translate' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'translate'}
            >
              <Languages size={17} />
              <span>🌐 Live Translator</span>
              <span className="tab-pill-badge">3.5 Live</span>
            </button>

            <button
              onClick={() => {
                setActiveMode('quiz');
                if (!quizData && !quizLoading) handleGenerateQuiz();
              }}
              className={`mode-tab-btn ${activeMode === 'quiz' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'quiz'}
            >
              <HelpCircle size={17} />
              <span>📝 AI Quiz</span>
            </button>

            <button
              onClick={() => setActiveMode('gap')}
              className={`mode-tab-btn ${activeMode === 'gap' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'gap'}
            >
              <TrendingUp size={17} />
              <span>🎯 Skill Gap</span>
            </button>

            <button
              onClick={() => setActiveMode('homework')}
              className={`mode-tab-btn ${activeMode === 'homework' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'homework'}
            >
              <Flame size={17} />
              <span>⚡ Homework Helper</span>
            </button>

            <button
              onClick={() => setActiveMode('teacher')}
              className={`mode-tab-btn ${activeMode === 'teacher' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeMode === 'teacher'}
            >
              <Layers size={17} />
              <span>👩‍🏫 Teacher Studio</span>
            </button>
          </div>

          {/* TELEMETRY BAR */}
          <div className="telemetry-bar">
            <div className="telemetry-item">
              <span className="telemetry-label">Active Model:</span>
              <span className="telemetry-value highlight">{telemetry.model}</span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Curriculum Grounding:</span>
              <span className="telemetry-value grounded">
                <CheckCircle2 size={13} style={{ display: 'inline', marginRight: '3px' }} />
                {selectedBoard} Class {selectedClass}
              </span>
            </div>
            {telemetry.latencyMs > 0 && (
              <div className="telemetry-item">
                <span className="telemetry-label">Response Time:</span>
                <span className="telemetry-value">{telemetry.latencyMs}ms</span>
              </div>
            )}
          </div>

          {/* --- TAB 1: SOCRATIC AI TUTOR --- */}
          {activeMode === 'tutor' && (
            <div className="workspace-tab-content tutor-tab">
              {/* Sample Prompt Chips */}
              <div className="prompt-chips-row">
                <span className="chips-label">Try Asking:</span>
                {SAMPLE_PROMPTS.tutor.map((sp, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(sp.prompt)}
                    className="prompt-chip-btn"
                  >
                    {sp.title}
                  </button>
                ))}
              </div>

              {/* Chat Message Stream */}
              <div className="chat-stream-box" role="log" aria-live="polite">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`chat-bubble-wrap ${msg.sender === 'user' ? 'user-msg' : 'ai-msg'}`}
                  >
                    <div className="chat-avatar">
                      {msg.sender === 'user' ? (
                        <div className="avatar-user">You</div>
                      ) : (
                        <div className="avatar-ai">
                          <GraduationCap size={16} />
                        </div>
                      )}
                    </div>
                    <div className="chat-content-card">
                      <div className="chat-header-info">
                        <span className="chat-sender-name">
                          {msg.sender === 'user' ? 'Student' : 'VidyAI Socratic Tutor'}
                        </span>
                        <span className="chat-timestamp">{msg.timestamp}</span>
                      </div>
                      {msg.imagePreview && (
                        <div className="chat-msg-img-preview">
                          <img src={msg.imagePreview} alt="Uploaded attachment" />
                        </div>
                      )}
                      <div className="chat-text-body">
                        {msg.text.split('\n').map((line, lIdx) => {
                          if (line.startsWith('### ')) {
                            return <h3 key={lIdx} className="chat-h3">{line.replace('### ', '')}</h3>;
                          }
                          if (line.startsWith('## ')) {
                            return <h2 key={lIdx} className="chat-h2">{line.replace('## ', '')}</h2>;
                          }
                          if (line.startsWith('> ')) {
                            return (
                              <blockquote key={lIdx} className="chat-quote">
                                {line.replace('> ', '')}
                              </blockquote>
                            );
                          }
                          if (line.startsWith('- ') || line.startsWith('* ')) {
                            return <li key={lIdx} className="chat-li">{line.replace(/^[-*]\s*/, '')}</li>;
                          }
                          if (/^\d+\.\s/.test(line)) {
                            return <div key={lIdx} className="chat-num-step">{line}</div>;
                          }
                          if (!line.trim()) {
                            return <div key={lIdx} className="chat-spacer" />;
                          }
                          return <p key={lIdx} className="chat-p">{line}</p>;
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {isAiLoading && (
                  <div className="chat-bubble-wrap ai-msg loading-bubble">
                    <div className="chat-avatar">
                      <div className="avatar-ai pulse">
                        <Sparkles size={16} />
                      </div>
                    </div>
                    <div className="chat-content-card loading-card">
                      <div className="loading-indicator">
                        <span className="dot dot-1"></span>
                        <span className="dot dot-2"></span>
                        <span className="dot dot-3"></span>
                        <span className="loading-text">Gemini reasoning through syllabus...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Attachment Preview */}
              {chatImage && (
                <div className="chat-attachment-bar">
                  <ImageIcon size={16} />
                  <span className="attachment-name">{chatImage.name}</span>
                  <button onClick={() => setChatImage(null)} className="remove-attach-btn">
                    <XCircle size={15} />
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="chat-input-form"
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
                  className="chat-attach-btn"
                  title="Attach textbook question or diagram (gemini-3.1-flash-lite-image)"
                >
                  <Paperclip size={18} />
                </button>
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={`Ask a question on ${currentChapter?.title || selectedSubject} (${selectedLanguage === 'as' ? 'অসমীয়াত প্ৰশ্ন সোধক' : 'in English or Assamese'})...`}
                  className="chat-input-field"
                  disabled={isAiLoading}
                />
                <button
                  type="submit"
                  disabled={(!userInput.trim() && !chatImage) || isAiLoading}
                  className="chat-send-btn"
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          )}

          {/* --- TAB 2: MULTIMODAL IMAGE & DIAGRAM VISION SOLVER --- */}
          {activeMode === 'image' && (
            <div className="workspace-tab-content vision-tab">
              <div className="vision-banner">
                <div>
                  <h2 className="tab-title">📷 Multimodal Image & Diagram Solver</h2>
                  <p className="tab-subtitle">
                    Powered by <strong>gemini-3.1-flash-lite-image</strong> for textbook OCR, circuit diagrams, geometric proofs, and science schematics.
                  </p>
                </div>
                <div className="vision-model-pill">gemini-3.1-flash-lite-image</div>
              </div>

              <div className="vision-upload-grid">
                {/* Upload & Snapshot Box */}
                <div className="vision-dropzone-box">
                  <input
                    type="file"
                    ref={visionFileInputRef}
                    onChange={handleVisionImageUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />

                  {visionImage ? (
                    <div className="vision-preview-wrap">
                      <img src={visionImage.preview} alt="Uploaded diagram" className="vision-preview-img" />
                      <button
                        onClick={() => {
                          setVisionImage(null);
                          setVisionImageBase64(null);
                        }}
                        className="vision-change-btn"
                      >
                        Change Image
                      </button>
                    </div>
                  ) : (
                    <div
                      className="dropzone-inner"
                      onClick={() => visionFileInputRef.current?.click()}
                    >
                      <UploadCloud size={40} className="dropzone-icon" />
                      <h4>Upload or Drop Textbook Snapshot</h4>
                      <p>Supports PNG, JPG, JPEG (Question papers, circuit diagrams, math equations)</p>
                      <button className="browse-btn">Browse File</button>
                    </div>
                  )}
                </div>

                {/* Prompt & Solver Actions */}
                <div className="vision-controls-box">
                  <label className="form-label">Question Directives / Focus:</label>
                  <textarea
                    value={visionPrompt}
                    onChange={(e) => setVisionPrompt(e.target.value)}
                    rows={3}
                    className="form-textarea"
                    placeholder="E.g., Transcribe question 4, identify the formula, and solve step-by-step..."
                  />

                  <div className="vision-actions">
                    <button
                      onClick={handleAnalyzeVisionImage}
                      disabled={!visionImageBase64 || visionLoading}
                      className="analyze-vision-btn"
                    >
                      {visionLoading ? (
                        <>
                          <RefreshCw size={16} className="spinning" />
                          <span>Analyzing with Gemini 3.1 Lite Image...</span>
                        </>
                      ) : (
                        <>
                          <Camera size={16} />
                          <span>Solve Image with Gemini 3.1 Lite</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Vision Result Card */}
              {visionResult && (
                <div className="vision-result-card">
                  <div className="vision-result-header">
                    <Lightbulb size={18} />
                    <h3>Vision Analysis & Step-by-Step Solution</h3>
                  </div>
                  <div className="vision-result-body">
                    {visionResult.split('\n').map((line, idx) => (
                      <p key={idx} className="vision-p">{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 3: LIVE TRANSLATION & TERMINOLOGY BRIDGE --- */}
          {activeMode === 'translate' && (
            <div className="workspace-tab-content translate-tab">
              <div className="translate-banner">
                <div>
                  <h2 className="tab-title">🌐 Live Multilingual Translation Bridge</h2>
                  <p className="tab-subtitle">
                    Powered by <a href="https://ai.google.dev/gemini-api/docs/models/gemini-3.5-live-translate-preview" target="_blank" rel="noopener noreferrer" className="model-link"><strong>gemini-3.5-live-translate-preview</strong></a> for real-time educational translation with science glossary preservation.
                  </p>
                </div>
                <div className="translate-model-pill">gemini-3.5-live-translate-preview</div>
              </div>

              <div className="translate-grid">
                {/* Source Box */}
                <div className="translate-box source-box">
                  <div className="trans-box-header">
                    <label className="trans-lang-label">From:</label>
                    <select
                      value={transSourceLang}
                      onChange={(e) => setTransSourceLang(e.target.value)}
                      className="trans-select"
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
                    rows={5}
                    className="trans-textarea"
                    placeholder="Enter science or math lesson text..."
                  />
                  <div className="trans-box-footer">
                    <button
                      onClick={handleLiveTranslate}
                      disabled={transLoading || !textToTranslate.trim()}
                      className="translate-action-btn"
                    >
                      {transLoading ? (
                        <>
                          <RefreshCw size={15} className="spinning" />
                          <span>Translating...</span>
                        </>
                      ) : (
                        <>
                          <Languages size={15} />
                          <span>Translate Live</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Target Box */}
                <div className="translate-box target-box">
                  <div className="trans-box-header">
                    <label className="trans-lang-label">To:</label>
                    <select
                      value={transTargetLang}
                      onChange={(e) => setTransTargetLang(e.target.value)}
                      className="trans-select"
                    >
                      <option value="as">🇮🇳 Assamese (অসমীয়া)</option>
                      <option value="en">🇬🇧 English</option>
                      <option value="hi">🇮🇳 Hindi (हिंदी)</option>
                      <option value="bn">🇮🇳 Bengali (বাংলা)</option>
                    </select>
                    {translatedResult && (
                      <button
                        onClick={() => handleTextToSpeech(translatedResult)}
                        className={`tts-btn ${isSpeaking ? 'speaking' : ''}`}
                        title="Listen to pronunciation"
                      >
                        <Volume2 size={16} />
                        <span>{isSpeaking ? 'Stop Audio' : 'Speak'}</span>
                      </button>
                    )}
                  </div>
                  <div className="trans-output-area">
                    {translatedResult ? (
                      <div className="trans-output-text">
                        {translatedResult.split('\n').map((line, idx) => (
                          <p key={idx} className="trans-p">{line}</p>
                        ))}
                      </div>
                    ) : (
                      <div className="trans-placeholder">
                        <Languages size={32} />
                        <p>Live translated educational text with glossary terms will appear here.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- TAB 4: AI QUIZ & CHAPTER ASSESSMENT --- */}
          {activeMode === 'quiz' && (
            <div className="workspace-tab-content quiz-tab">
              <div className="quiz-header-banner">
                <div>
                  <h2 className="tab-title">
                    {quizData?.quizTitle || `${selectedBoard} Class ${selectedClass} ${currentChapter?.title} Quiz`}
                  </h2>
                  <p className="tab-subtitle">
                    Adaptive diagnostic assessment generated with Google Gemini 3.7 Flash.
                  </p>
                </div>
                <button
                  onClick={handleGenerateQuiz}
                  disabled={quizLoading}
                  className="regenerate-btn"
                >
                  <RefreshCw size={15} className={quizLoading ? 'spinning' : ''} />
                  <span>{quizLoading ? 'Generating...' : 'New Quiz'}</span>
                </button>
              </div>

              {quizLoading ? (
                <div className="quiz-loading-state">
                  <RefreshCw size={32} className="spinning" />
                  <p>Synthesizing syllabus-grounded questions with Gemini 3.7 Flash...</p>
                </div>
              ) : quizData?.questions?.length > 0 ? (
                <div className="quiz-questions-list">
                  {quizData.questions.map((q, qIndex) => {
                    const selectedOpt = userAnswers[qIndex];
                    const isCorrect = selectedOpt === q.correctAnswerIndex;
                    return (
                      <div key={q.id || qIndex} className="quiz-question-card">
                        <div className="question-header">
                          <span className="q-badge">Question {qIndex + 1}</span>
                          <span className="q-ref">{q.syllabusReference || currentChapter?.title}</span>
                        </div>
                        <h3 className="question-text">{q.question}</h3>

                        <div className="options-grid">
                          {q.options.map((opt, optIndex) => {
                            let optClass = 'option-btn';
                            if (selectedOpt === optIndex) optClass += ' selected';
                            if (isQuizSubmitted) {
                              if (optIndex === q.correctAnswerIndex) {
                                optClass += ' correct';
                              } else if (selectedOpt === optIndex) {
                                optClass += ' incorrect';
                              }
                            }
                            return (
                              <button
                                key={optIndex}
                                onClick={() => handleSelectAnswer(qIndex, optIndex)}
                                className={optClass}
                                disabled={isQuizSubmitted}
                              >
                                <span className="opt-letter">
                                  {String.fromCharCode(65 + optIndex)}
                                </span>
                                <span className="opt-text">{opt.replace(/^[A-D]\)\s*/, '')}</span>
                                {isQuizSubmitted && optIndex === q.correctAnswerIndex && (
                                  <Check size={16} className="opt-status-icon check" />
                                )}
                                {isQuizSubmitted && selectedOpt === optIndex && !isCorrect && (
                                  <XCircle size={16} className="opt-status-icon cross" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Explanation Box on Submission */}
                        {isQuizSubmitted && (
                          <div className={`explanation-box ${isCorrect ? 'correct-bg' : 'incorrect-bg'}`}>
                            <div className="explanation-title">
                              {isCorrect ? '✅ Correct Answer' : '❌ Needs Review'}
                            </div>
                            <p className="explanation-text">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Submit / Score Summary */}
                  <div className="quiz-footer-actions">
                    {!isQuizSubmitted ? (
                      <button
                        onClick={handleSubmitQuiz}
                        disabled={Object.keys(userAnswers).length === 0}
                        className="submit-quiz-btn"
                      >
                        Submit Quiz & Check Mastery
                      </button>
                    ) : (
                      <div className="quiz-score-summary">
                        <div className="score-badge">
                          <Award size={24} />
                          <span>Score: {quizScore} / {quizData.questions.length}</span>
                        </div>
                        <p className="score-feedback">
                          {quizScore === quizData.questions.length
                            ? '🌟 Outstanding! You have mastered this chapter topic.'
                            : quizScore >= Math.ceil(quizData.questions.length / 2)
                            ? '👍 Good understanding. Review the explanations above for missed concepts.'
                            : '📚 Recommended: Ask VidyAI Socratic Tutor to break down the weak areas!'}
                        </p>
                        <button onClick={handleGenerateQuiz} className="retry-btn">
                          <RotateCcw size={16} />
                          <span>Try Another Test</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="empty-quiz-box">
                  <p>Click "New Quiz" to generate a chapter test tailored to {currentChapter?.title}.</p>
                  <button onClick={handleGenerateQuiz} className="generate-first-quiz-btn">
                    Generate Quiz with Gemini 3.7 Flash
                  </button>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 5: SKILL GAP & 4-WEEK ROADMAP --- */}
          {activeMode === 'gap' && (
            <div className="workspace-tab-content gap-tab">
              <div className="gap-input-container">
                <h2 className="tab-title">Diagnostic Skill Gap & Recovery Planner</h2>
                <p className="tab-subtitle">
                  AI-driven learning gap detection with structured 4-week NCERT/SEBA syllabus recovery schedule.
                </p>

                <div className="form-group">
                  <label className="form-label">Describe your difficult topics or concepts:</label>
                  <textarea
                    value={weaknessInput}
                    onChange={(e) => setWeaknessInput(e.target.value)}
                    rows={3}
                    className="form-textarea"
                    placeholder="E.g., I find Electric circuits, Ohm's law numericals, and Trigonometric proofs confusing..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="form-label">Target Goal:</label>
                    <input
                      type="text"
                      value={targetScoreInput}
                      onChange={(e) => setTargetScoreInput(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <button
                    onClick={handleAnalyzeGap}
                    disabled={gapLoading || !weaknessInput.trim()}
                    className="generate-plan-btn"
                  >
                    {gapLoading ? (
                      <>
                        <RefreshCw size={16} className="spinning" />
                        <span>Analyzing with Gemini 3.7...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Generate 4-Week Roadmap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Plan Output Display */}
              {gapPlanResult && (
                <div className="plan-result-card">
                  <div className="plan-card-header">
                    <TrendingUp size={20} className="plan-icon" />
                    <h3>Your Custom 4-Week Learning Roadmap</h3>
                  </div>
                  <div className="plan-body">
                    {gapPlanResult.split('\n').map((line, idx) => {
                      if (line.startsWith('### ') || line.startsWith('## ')) {
                        return <h4 key={idx} className="plan-h4">{line.replace(/^#{2,3}\s*/, '')}</h4>;
                      }
                      if (line.startsWith('**Week')) {
                        return <div key={idx} className="plan-week-tag">{line}</div>;
                      }
                      if (line.startsWith('- ') || line.startsWith('* ')) {
                        return <li key={idx} className="plan-li">{line.replace(/^[-*]\s*/, '')}</li>;
                      }
                      return <p key={idx} className="plan-p">{line}</p>;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 6: HOMEWORK & PROBLEM SOLVER --- */}
          {activeMode === 'homework' && (
            <div className="workspace-tab-content homework-tab">
              <div className="hw-header">
                <h2 className="tab-title">Socratic Homework & Problem Solver</h2>
                <p className="tab-subtitle">
                  Step-by-step guidance, formula scaffolding, and guided clues without giving direct shortcut answers.
                </p>
              </div>

              <div className="hw-form">
                <label className="form-label">Enter Math/Science Homework Question:</label>
                <textarea
                  value={homeworkProblem}
                  onChange={(e) => setHomeworkProblem(e.target.value)}
                  rows={3}
                  className="form-textarea"
                  placeholder="Paste your numerical problem, equation, or theorem..."
                />

                <div className="hw-actions-row">
                  <div className="hw-presets">
                    <span className="preset-label">Quick Examples:</span>
                    {SAMPLE_PROMPTS.homework.map((hp, idx) => (
                      <button
                        key={idx}
                        onClick={() => setHomeworkProblem(hp.prompt)}
                        className="preset-btn"
                      >
                        {hp.title}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleSolveHomework}
                    disabled={hwLoading || !homeworkProblem.trim()}
                    className="solve-hw-btn"
                  >
                    {hwLoading ? (
                      <>
                        <RefreshCw size={16} className="spinning" />
                        <span>Analyzing Problem...</span>
                      </>
                    ) : (
                      <>
                        <Flame size={16} />
                        <span>Get Step-by-Step Guidance</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {homeworkResult && (
                <div className="hw-result-box">
                  <div className="hw-result-header">
                    <Lightbulb size={18} />
                    <h3>Guided Solution Scaffolding (Gemini 3.7 Flash)</h3>
                  </div>
                  <div className="hw-result-body">
                    {homeworkResult.split('\n').map((line, idx) => (
                      <p key={idx} className="hw-p">{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 7: TEACHER STUDIO --- */}
          {activeMode === 'teacher' && (
            <div className="workspace-tab-content teacher-tab">
              <div className="teacher-header">
                <h2 className="tab-title">Teacher & Content Studio</h2>
                <p className="tab-subtitle">
                  Automate Lesson Plans, NEP 2020 Pedagogical Rubrics, and Bilingual Exam Worksheets.
                </p>
              </div>

              <div className="teacher-controls-card">
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label className="form-label">Resource Type:</label>
                    <select
                      value={teacherTaskType}
                      onChange={(e) => setTeacherTaskType(e.target.value)}
                      className="form-select"
                    >
                      <option value="lesson_plan">45-Min Socratic Lesson Plan</option>
                      <option value="rubric">NEP 2020 Assessment Rubric</option>
                      <option value="worksheet">Bilingual Worksheet with Solutions</option>
                      <option value="glossary">Assamese-English Science Glossary</option>
                    </select>
                  </div>
                  <div className="form-group flex-2">
                    <label className="form-label">Custom Directives:</label>
                    <input
                      type="text"
                      value={teacherInstructions}
                      onChange={(e) => setTeacherInstructions(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <button
                    onClick={handleGenerateTeacherContent}
                    disabled={teacherLoading}
                    className="generate-teacher-btn"
                  >
                    {teacherLoading ? (
                      <>
                        <RefreshCw size={16} className="spinning" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <FileText size={16} />
                        <span>Generate Resource</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {teacherResult && (
                <div className="teacher-result-card">
                  <div className="teacher-result-header">
                    <FileText size={18} />
                    <h3>{teacherTaskType.replace('_', ' ').toUpperCase()} ({currentChapter?.title})</h3>
                  </div>
                  <div className="teacher-result-body">
                    {teacherResult.split('\n').map((line, idx) => (
                      <p key={idx} className="teacher-p">{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* --- MODEL & API KEY SETTINGS MODAL --- */}
      {showSettingsModal && (
        <div className="modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <Sliders size={20} className="modal-icon" />
                <h3>VidyAI Model Architecture & Engine Settings</h3>
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="close-btn">
                <XCircle size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-section">
                <label className="modal-label">Google Gemini Models Active in VidyAI:</label>
                <div className="model-radio-list">
                  {GEMINI_MODELS.map((m) => (
                    <label key={m.id} className={`model-radio-item ${selectedModel === m.id ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name="gemini_model"
                        value={m.id}
                        checked={selectedModel === m.id}
                        onChange={() => setSelectedModel(m.id)}
                      />
                      <div className="model-radio-info">
                        <span className="model-radio-label">
                          <strong>{m.label}</strong>
                          {m.isPrimary && <span className="primary-pill">Primary Socratic</span>}
                        </span>
                        <span className="model-role-tag">{m.type}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <label className="modal-label">
                  <Key size={15} style={{ display: 'inline', marginRight: '5px' }} />
                  Custom Google Gemini API Key (Optional Override):
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy... (leave blank to use default eSkillVeda platform key)"
                  className="modal-input"
                />
                <p className="modal-hint">
                  Direct connection with Google Generative Language APIs for Gemini 3.7 Flash, 3.1 Flash-Lite Image, and 3.5 Live Translate.
                </p>
              </div>

              <div className="modal-actions">
                <button onClick={() => handleSaveApiKey(apiKey)} className="save-btn">
                  Save & Apply Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
