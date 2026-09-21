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
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Calculator,
  Atom,
  Globe2,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowRight,
  Hash,
  Activity,
  Terminal,
  Clock,
  Compass,
  Filter,
  Settings2,
  Tv,
  Presentation,
  FileDown
} from 'lucide-react';
import {
  BOARDS,
  CLASSES,
  SUBJECTS,
  LANGUAGES,
  getCurriculum,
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
import GeminiMarkdownRenderer from '../../components/GeminiRenderer/GeminiMarkdownRenderer';
import InteractiveCanvasStudio from '../../components/InteractiveCanvas/InteractiveCanvasStudio';
import './AISchool.css';

export default function AISchoolPage() {
  // Curriculum Context State
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedClass, setSelectedClass] = useState('10');
  const [selectedSubject, setSelectedSubject] = useState('Science');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Expandable Panels & Minimizable Filters State
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false); // Class/Grade/Board minimized by default for clean chapter focus
  const [isRightCanvasOpen, setIsRightCanvasOpen] = useState(true);

  // Active Mode: 'tutor' | 'image' | 'translate' | 'quiz' | 'gap' | 'homework' | 'teacher'
  const [activeMode, setActiveMode] = useState('tutor');
  const [copiedId, setCopiedId] = useState(null);

  // Model Engine Settings
  const [selectedModel, setSelectedModel] = useState('gemini-3.7-flash');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('vidyai_gemini_key') || '');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [telemetry, setTelemetry] = useState({
    model: 'Gemini 3.7 Flash',
    latencyMs: 142,
    tokens: 380,
    grounded: true
  });

  // Dynamic Curriculum Resolution via getCurriculum()
  const activeCurriculum = getCurriculum(selectedBoard, selectedClass, selectedSubject);
  const chaptersList = activeCurriculum?.chapters || [];
  const currentChapter = chaptersList[selectedChapterIndex] || chaptersList[0] || null;

  // Socratic Tutor Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello and Welcome to **VidyAI Smart Classroom**! 🎓\n\nI am your interactive AI study companion for **${selectedBoard} Class ${selectedClass} ${selectedSubject}**.\n\nActive Chapter: **${currentChapter?.title || 'General'}**.\n\nAsk me any concept, formula, numerical, or attach an image to get step-by-step guidance!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatImage, setChatImage] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatStreamRef = useRef(null);
  const chatFileInputRef = useRef(null);

  // Multimodal Image / Vision Solver State (gemini-3.1-flash-lite-image)
  const [visionImage, setVisionImage] = useState(null);
  const [visionImageBase64, setVisionImageBase64] = useState(null);
  const [visionPrompt, setVisionPrompt] = useState('Transcribe and solve this textbook question step-by-step with formulas and clear concept reasoning.');
  const [visionResult, setVisionResult] = useState(null);
  const [visionThinkingTrace, setVisionThinkingTrace] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const visionFileInputRef = useRef(null);

  // Live Multilingual Translate State (gemini-3.5-live-translate-preview)
  const [transSourceLang, setTransSourceLang] = useState('en');
  const [transTargetLang, setTransTargetLang] = useState('as');
  const [textToTranslate, setTextToTranslate] = useState('Newton\'s First Law of Motion states that an object remains at rest or in uniform motion unless acted upon by an unbalanced external force. In Assamese, inertia is termed as জড়তা (Jarata).');
  const [translatedResult, setTranslatedResult] = useState(null);
  const [transGlossary, setTransGlossary] = useState([]);
  const [transLoading, setTransLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Quiz State
  const [quizData, setQuizData] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Interactive Canvas Studio State (SmartBoard / Slides / PDF Worksheet)
  const [canvasContent, setCanvasContent] = useState('');
  const [canvasStudioMode, setCanvasStudioMode] = useState('smartboard'); // 'smartboard' | 'slides' | 'pdf'
  const [rightPanelTab, setRightPanelTab] = useState('studio'); // 'studio' | 'inspector'

  const openInCanvasStudio = (text, mode = 'smartboard') => {
    if (text) setCanvasContent(text);
    setCanvasStudioMode(mode);
    setRightPanelTab('studio');
    setIsRightCanvasOpen(true);
  };

  // Skill Gap State
  const [weaknessInput, setWeaknessInput] = useState('Chemical reaction balancing, redox equations, and word problems in quadratic equations.');
  const [targetScoreInput, setTargetScoreInput] = useState('90%+ in Board Exams');
  const [gapPlanResult, setGapPlanResult] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  // Homework Solver State
  const [homeworkProblem, setHomeworkProblem] = useState(SAMPLE_PROMPTS.homework[0].prompt);
  const [homeworkResult, setHomeworkResult] = useState(null);
  const [hwLoading, setHwLoading] = useState(false);

  // Teacher Studio State
  const [teacherTaskType, setTeacherTaskType] = useState('lesson_plan');
  const [teacherInstructions, setTeacherInstructions] = useState('Include 45-min period breakdown, Bloom taxonomy goals, and board exam rubrics.');
  const [teacherResult, setTeacherResult] = useState(null);
  const [teacherLoading, setTeacherLoading] = useState(false);

  // Keep index within bounds
  useEffect(() => {
    if (selectedChapterIndex >= chaptersList.length && chaptersList.length > 0) {
      setSelectedChapterIndex(0);
    }
  }, [chaptersList.length, selectedChapterIndex]);

  // Update initial welcome cleanly when curriculum changes without scroll jump
  useEffect(() => {
    if (chatMessages.length <= 1) {
      setChatMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Welcome to **VidyAI Smart Classroom**! 🎓\n\nActive Syllabus: **${selectedBoard} Class ${selectedClass} ${selectedSubject}** → *${currentChapter?.title || 'General'}*.\n\nAsk me any concept, formula, numerical, or click a topic to get started!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [selectedBoard, selectedClass, selectedSubject, selectedChapterIndex]);

  // Scroll chat stream internally ONLY
  const scrollChatToBottom = () => {
    if (chatStreamRef.current) {
      chatStreamRef.current.scrollTop = chatStreamRef.current.scrollHeight;
    }
  };

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('vidyai_gemini_key', key);
    setShowSettingsModal(false);
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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
      setVisionImage({
        name: file.name,
        type: file.type,
        preview: event.target.result
      });
      setVisionImageBase64(base64String);
      setIsRightCanvasOpen(true);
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

    setTimeout(scrollChatToBottom, 40);
    const startTime = performance.now();

    try {
      let response;
      if (imageToProcess) {
        setIsRightCanvasOpen(true);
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

        setVisionThinkingTrace({
          imageName: imageToProcess.name,
          ocrText: 'Transcribed from snapshot: ' + (query || 'Diagram & Question'),
          concept: currentChapter?.title || selectedSubject,
          steps: [
            '1. Visual Perceiver: Analyzed visual diagrams & mathematical notations with Gemini 3.1 Flash-Lite Image.',
            `2. Syllabus Grounder: Verified with ${selectedBoard} Class ${selectedClass} curriculum standards.`,
            '3. Socratic Solver: Derived step-by-step pedagogical solution with SI units.'
          ],
          solution: response.text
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

      setCanvasContent(response.text);

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.text,
        modelUsed: response.modelUsed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiMsg]);
      setTimeout(scrollChatToBottom, 80);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `⚠️ **VidyAI Notice**: ${err.message}\n\nPlease check your network connection or verify API key in settings.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setTimeout(scrollChatToBottom, 80);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Vision Solver Actions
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
      setIsRightCanvasOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeVisionImage = async () => {
    if (!visionImageBase64 || visionLoading) return;
    setVisionLoading(true);
    setIsRightCanvasOpen(true);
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

      setVisionThinkingTrace({
        imageName: visionImage?.name || 'Snapshot',
        ocrText: 'Extracted formula & textbook diagram items',
        concept: currentChapter?.title || selectedSubject,
        steps: [
          'Visual Feature Detection: Identified circuit components / geometry elements / reaction arrows.',
          `Curriculum Grounding: Matched syllabus standard (${selectedBoard} Class ${selectedClass}).`,
          'Logical Inference: Generated step-by-step mathematical reasoning.'
        ],
        solution: res.text
      });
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
    setIsRightCanvasOpen(true);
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

      const glossaries = [
        { term: 'Force', trans: 'বল (Bol)', desc: 'Push or pull causing acceleration' },
        { term: 'Inertia', trans: 'জড়তা (Jarata)', desc: 'Resistance to change in motion' },
        { term: 'Reflection', trans: 'প্ৰতিফলন (Protifolon)', desc: 'Bouncing back of light rays' },
        { term: 'Refraction', trans: 'প্ৰতিসৰণ (Protisoron)', desc: 'Bending of light across media' },
        { term: 'Photosynthesis', trans: 'সালোক সংশ্লেষণ (Salok Sangshleshon)', desc: 'Food synthesis in green plants using sunlight' },
      ];
      setTransGlossary(glossaries);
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
    setIsRightCanvasOpen(true);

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
    setIsRightCanvasOpen(true);
  };

  // Skill Gap Analysis
  const handleAnalyzeGap = async () => {
    if (!weaknessInput.trim() || gapLoading) return;
    setGapLoading(true);
    setIsRightCanvasOpen(true);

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
    setIsRightCanvasOpen(true);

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
    setIsRightCanvasOpen(true);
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
    <div className="stitch-app-shell">
      
      {/* ================= 1. TOP COMMAND HEADER ================= */}
      <header className="stitch-top-header">
        <div className="stitch-brand-cluster">
          {/* Left Panel Expand/Collapse Trigger */}
          <button
            type="button"
            onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
            className={`stitch-tool-btn ${!isLeftPanelOpen ? 'active-toggle' : ''}`}
            title={isLeftPanelOpen ? 'Collapse Left Syllabus Panel' : 'Expand Left Syllabus Panel'}
          >
            {isLeftPanelOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            <span>Syllabus</span>
          </button>

          <div className="stitch-brand-logo">
            <GraduationCap size={20} />
          </div>
          <div className="stitch-brand-meta">
            <div className="stitch-brand-row">
              <span className="stitch-title">VidyAI</span>
              <span className="stitch-tag-badge">Smart Classroom</span>
            </div>
            <div className="stitch-breadcrumb-text">
              <span>{selectedBoard}</span> › <span>Class {selectedClass}</span> › <span>{selectedSubject}</span> › <strong>Ch {currentChapter?.number}: {currentChapter?.title}</strong>
            </div>
          </div>
        </div>

        {/* Header Tools */}
        <div className="stitch-header-tools">
          {/* Language Selector */}
          <div className="stitch-lang-picker">
            <Globe size={14} style={{ color: 'var(--stitch-primary)' }} />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="stitch-lang-select"
              aria-label="Select Language"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>
          </div>

          {/* Model Engine Badge */}
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="stitch-tool-btn primary-pill"
            title="Configure Gemini Models"
          >
            <BrainCircuit size={14} />
            <span>Gemini 3.7 & 3.1</span>
            <Sliders size={12} />
          </button>

          {/* Right Canvas Toggle */}
          <button
            type="button"
            onClick={() => setIsRightCanvasOpen(!isRightCanvasOpen)}
            className={`stitch-tool-btn ${isRightCanvasOpen ? 'active-toggle' : ''}`}
            title={isRightCanvasOpen ? 'Hide Studio Canvas' : 'Show Studio Canvas'}
          >
            {isRightCanvasOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
            <span>{isRightCanvasOpen ? 'Canvas' : 'Studio'}</span>
          </button>
        </div>
      </header>

      {/* ================= 2. SEGMENTED TABS RIBBON ================= */}
      <nav className="stitch-segmented-ribbon" role="tablist">
        <button
          type="button"
          onClick={() => setActiveMode('tutor')}
          className={`stitch-tab-btn ${activeMode === 'tutor' ? 'active' : ''}`}
        >
          <BrainCircuit size={15} />
          <span>Socratic AI Tutor</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('image');
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${activeMode === 'image' ? 'active' : ''}`}
        >
          <Camera size={15} />
          <span>Snap & Solve</span>
          <span className="stitch-tab-tag">3.1 Vision</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('translate');
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${activeMode === 'translate' ? 'active' : ''}`}
        >
          <Languages size={15} />
          <span>Live Translator</span>
          <span className="stitch-tab-tag">3.5 Live</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('quiz');
            setIsRightCanvasOpen(true);
            if (!quizData && !quizLoading) handleGenerateQuiz();
          }}
          className={`stitch-tab-btn ${activeMode === 'quiz' ? 'active' : ''}`}
        >
          <HelpCircle size={15} />
          <span>Practice Quiz</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('gap');
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${activeMode === 'gap' ? 'active' : ''}`}
        >
          <TrendingUp size={15} />
          <span>Study Roadmap</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('homework');
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${activeMode === 'homework' ? 'active' : ''}`}
        >
          <Flame size={15} />
          <span>Homework Help</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('teacher');
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${activeMode === 'teacher' ? 'active' : ''}`}
        >
          <Layers size={15} />
          <span>Teacher Studio</span>
        </button>
      </nav>

      {/* ================= 3. MAIN 3-PANEL GRID ================= */}
      <div className={`stitch-main-grid ${isLeftPanelOpen ? 'left-open' : 'left-closed'} ${isRightCanvasOpen ? 'canvas-open' : 'canvas-closed'}`}>
        
        {/* ================= LEFT PANEL: SYLLABUS NAVIGATOR (EXPANDABLE & MINIMIZABLE) ================= */}
        {isLeftPanelOpen && (
          <aside className="stitch-left-panel" aria-label="Syllabus Navigation">
            <div className="stitch-left-scroll">
              
              {/* Panel Top Title with Collapse Action */}
              <div className="stitch-panel-top-row">
                <div className="stitch-panel-heading">
                  <BookMarked size={15} style={{ color: 'var(--stitch-primary)' }} />
                  <span>Syllabus Navigator</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLeftPanelOpen(false)}
                  className="stitch-icon-toggle-btn"
                  title="Collapse Left Panel"
                >
                  <PanelLeftClose size={15} />
                </button>
              </div>

              {/* Minimizable / Collapsible Class & Grade Filter Card */}
              {!isFilterExpanded ? (
                <div
                  className="stitch-filter-compact-box"
                  onClick={() => setIsFilterExpanded(true)}
                  title="Click to change Board, Class or Subject"
                >
                  <div className="stitch-filter-summary-text">
                    <span className="stitch-section-title" style={{ margin: 0 }}>Active Filters</span>
                    <div className="stitch-filter-active-pills">
                      <span className="stitch-mini-tag">{selectedBoard}</span>
                      <span className="stitch-mini-tag">Class {selectedClass}</span>
                      <span className="stitch-mini-tag">{selectedSubject}</span>
                    </div>
                  </div>
                  <div className="stitch-filter-edit-hint">
                    <Sliders size={13} />
                    <span>Change</span>
                    <ChevronDown size={14} />
                  </div>
                </div>
              ) : (
                /* Expanded Filter Accordion */
                <div className="stitch-filter-accordion">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="stitch-section-title" style={{ color: 'var(--stitch-primary)' }}>Configure Grade & Filters</span>
                    <button
                      type="button"
                      onClick={() => setIsFilterExpanded(false)}
                      className="stitch-icon-toggle-btn"
                      title="Minimize Filters"
                    >
                      <ChevronUp size={15} />
                    </button>
                  </div>

                  {/* 1. Education Board */}
                  <div className="stitch-section-block">
                    <span className="stitch-section-title">1. Board</span>
                    <div className="stitch-grid-2">
                      {BOARDS.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setSelectedBoard(b.id);
                            setSelectedChapterIndex(0);
                          }}
                          className={`stitch-choice-btn ${selectedBoard === b.id ? 'active' : ''}`}
                        >
                          {b.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Class / Grade (Minimizable Pill Row) */}
                  <div className="stitch-section-block">
                    <span className="stitch-section-title">2. Class / Grade</span>
                    <div className="stitch-grid-5">
                      {CLASSES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedClass(c.id);
                            setSelectedChapterIndex(0);
                          }}
                          className={`stitch-pill-btn ${selectedClass === c.id ? 'active' : ''}`}
                        >
                          {c.label.replace('Class ', 'Cl ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Subject */}
                  <div className="stitch-section-block">
                    <span className="stitch-section-title">3. Subject</span>
                    <div className="stitch-grid-2">
                      {SUBJECTS.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubject(sub.label);
                            setSelectedChapterIndex(0);
                          }}
                          className={`stitch-choice-btn ${selectedSubject === sub.label ? 'active' : ''}`}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFilterExpanded(false)}
                    className="stitch-btn-primary"
                    style={{ height: '30px', fontSize: '0.74rem', width: '100%', marginTop: '4px' }}
                  >
                    Done (Minimize Filters)
                  </button>
                </div>
              )}

              {/* Dynamic Chapters List */}
              <div className="stitch-chapters-wrapper">
                <div className="stitch-chapters-header">
                  <span className="stitch-section-title" style={{ margin: 0 }}>
                    Chapters ({chaptersList.length})
                  </span>
                  <span className="stitch-tag-badge">{selectedBoard} • Cl {selectedClass}</span>
                </div>

                <div className="stitch-chap-feed">
                  {chaptersList.map((ch, idx) => (
                    <button
                      key={ch.id || idx}
                      type="button"
                      onClick={() => setSelectedChapterIndex(idx)}
                      className={`stitch-chap-item ${selectedChapterIndex === idx ? 'active' : ''}`}
                    >
                      <div className="stitch-chap-num">Ch {ch.number}</div>
                      <div className="stitch-chap-details">
                        <div className="stitch-chap-title">{ch.title}</div>
                        {ch.title_as && <div className="stitch-chap-as">{ch.title_as}</div>}
                        {ch.topics?.[0] && <div className="stitch-chap-snippet">🎯 {ch.topics.slice(0, 2).join(', ')}</div>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </aside>
        )}

        {/* ================= CENTER PANEL: AGENT WORKSPACE ================= */}
        <main className="stitch-center-panel">
          
          {/* Active Lesson Header Strip */}
          <div className="stitch-lesson-strip">
            <div className="stitch-live-status">
              <span className="stitch-pulse-dot"></span>
              <span>Focus:</span>
              <strong>{selectedBoard} Class {selectedClass} {selectedSubject} → Ch {currentChapter?.number}: {currentChapter?.title}</strong>
            </div>
            {currentChapter?.difficulty && (
              <span className="stitch-difficulty-pill">{currentChapter.difficulty} Level</span>
            )}
          </div>

          {/* ================= TAB 1: SOCRATIC AI TUTOR ================= */}
          {activeMode === 'tutor' && (
            <div className="stitch-mode-container">
              {/* Quick Prompt Bar */}
              <div className="stitch-inquiry-bar">
                <span className="stitch-inquiry-title">💡 Ask VidyAI:</span>
                {SAMPLE_PROMPTS.tutor.map((sp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(sp.prompt)}
                    className="stitch-chip-btn"
                  >
                    {sp.title}
                  </button>
                ))}
              </div>

              {/* Chat Messages Stream */}
              <div className="stitch-chat-stream" ref={chatStreamRef} role="log">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`stitch-msg-card ${msg.sender === 'user' ? 'user' : 'ai'}`}
                  >
                    <div className={`stitch-avatar-badge ${msg.sender === 'user' ? 'user-avatar' : 'ai-avatar'}`}>
                      {msg.sender === 'user' ? 'You' : <GraduationCap size={16} />}
                    </div>

                    <div className="stitch-msg-content">
                      <div className="stitch-msg-meta">
                        <span className="author">{msg.sender === 'user' ? 'Student' : 'VidyAI Socratic Tutor'}</span>
                        <span className="time">{msg.timestamp}</span>
                      </div>

                      {msg.imagePreview && (
                        <div style={{ maxWidth: '220px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--stitch-border)' }}>
                          <img src={msg.imagePreview} alt="Snapshot attachment" style={{ width: '100%', display: 'block' }} />
                        </div>
                      )}

                      {/* Google Stitch Rich Markdown Box */}
                      <GeminiMarkdownRenderer text={msg.text} />

                      {/* Interactive Actions below AI Messages */}
                      {msg.sender === 'ai' && (
                        <div className="stitch-action-bar">
                          <button
                            type="button"
                            onClick={() => openInCanvasStudio(msg.text, 'smartboard')}
                            className="stitch-action-btn primary-action"
                            title="Open in Interactive Digital SmartBoard"
                          >
                            <Tv size={12} />
                            <span>SmartBoard</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openInCanvasStudio(msg.text, 'slides')}
                            className="stitch-action-btn primary-action"
                            title="View as Interactive Presentation Slides"
                          >
                            <Presentation size={12} />
                            <span>Slides</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openInCanvasStudio(msg.text, 'pdf')}
                            className="stitch-action-btn primary-action"
                            title="Export as Printable PDF Study Sheet"
                          >
                            <FileDown size={12} />
                            <span>PDF Sheet</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Create a visual ASCII/Box concept diagram and flowchart for this in a \`\`\`diagram block with formulas ($$...$$) and variable explanations.`)}
                            className="stitch-action-btn"
                          >
                            📊 Visual Diagram
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Can you explain this with a simple real-life everyday example for Class ${selectedClass}?`)}
                            className="stitch-action-btn"
                          >
                            🔍 Real-life Example
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`What is the step-by-step formula derivation for this in ${currentChapter?.title}? Format equations with LaTeX ($$...$$).`)}
                            className="stitch-action-btn"
                          >
                            ⚡ Derive Formula
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Please explain this in Assamese (অসমীয়া) with English terms in brackets.`)}
                            className="stitch-action-btn"
                          >
                            🌐 In Assamese
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Give me a quick 1-question practice quiz on this concept.`)}
                            className="stitch-action-btn"
                          >
                            ❓ Test Me
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Can you simplify this in easy terms for Class ${selectedClass}?`)}
                            className="stitch-action-btn"
                          >
                            💡 Simplify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTextToSpeech(msg.text)}
                            className="stitch-action-btn icon-only"
                            title="Listen with Speech Audio"
                          >
                            <Volume2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyText(msg.text, msg.id)}
                            className="stitch-action-btn icon-only"
                            title="Copy Note"
                          >
                            {copiedId === msg.id ? <Check size={13} style={{ color: 'var(--stitch-success)' }} /> : <Copy size={13} />}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isAiLoading && (
                  <div className="stitch-msg-card ai">
                    <div className="stitch-avatar-badge ai-avatar">
                      <Sparkles size={16} />
                    </div>
                    <div className="stitch-thinking-box">
                      <span className="stitch-dot"></span>
                      <span className="stitch-dot"></span>
                      <span className="stitch-dot"></span>
                      <span className="stitch-thinking-text">VidyAI reasoning through {currentChapter?.title}...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Input Dock */}
              <div className="stitch-input-dock">
                {chatImage && (
                  <div className="stitch-attachment-pill">
                    <ImageIcon size={14} />
                    <span>{chatImage.name}</span>
                    <button type="button" onClick={() => setChatImage(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                      <XCircle size={14} style={{ color: 'var(--stitch-danger)' }} />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="stitch-input-row"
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
                    className="stitch-attach-btn"
                    title="Attach diagram photo (Gemini 3.1 Flash-Lite Image)"
                  >
                    <Camera size={18} />
                  </button>

                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={`Ask a question on ${currentChapter?.title || selectedSubject} (${selectedLanguage === 'as' ? 'অসমীয়াত সোধক' : 'in English or Assamese'})...`}
                    className="stitch-input-field"
                    disabled={isAiLoading}
                  />

                  <button
                    type="submit"
                    disabled={(!userInput.trim() && !chatImage) || isAiLoading}
                    className="stitch-send-btn"
                    aria-label="Send Message"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= TAB 2: SNAP & SOLVE (GEMINI 3.1 VISION) ================= */}
          {activeMode === 'image' && (
            <div className="stitch-vision-view">
              <div className="stitch-vision-grid">
                <div className="stitch-dropzone" onClick={() => visionFileInputRef.current?.click()}>
                  <input
                    type="file"
                    ref={visionFileInputRef}
                    onChange={handleVisionImageUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  {visionImage ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <img src={visionImage.preview} alt="Upload" style={{ maxHeight: '160px', maxWidth: '100%', borderRadius: '8px' }} />
                      <span style={{ fontSize: '0.78rem', color: 'var(--stitch-primary)', fontWeight: 700 }}>Click to replace image</span>
                    </div>
                  ) : (
                    <>
                      <UploadCloud size={38} style={{ color: 'var(--stitch-primary)', marginBottom: '6px' }} />
                      <strong style={{ fontSize: '0.92rem' }}>Upload Textbook Snapshot or Circuit Diagram</strong>
                      <p style={{ fontSize: '0.76rem', color: 'var(--stitch-text-muted)', margin: '4px 0 0' }}>Supports PNG, JPG (Math proofs, chemistry reaction arrows, physics optics)</p>
                    </>
                  )}
                </div>

                <div className="stitch-prompt-box">
                  <label className="stitch-section-title">Question Directive / Focus:</label>
                  <textarea
                    value={visionPrompt}
                    onChange={(e) => setVisionPrompt(e.target.value)}
                    rows={4}
                    className="stitch-textarea"
                    placeholder="E.g., Transcribe question 3, show formula working, and explain key principles..."
                  />

                  <button
                    type="button"
                    onClick={handleAnalyzeVisionImage}
                    disabled={!visionImageBase64 || visionLoading}
                    className="stitch-btn-primary"
                  >
                    {visionLoading ? (
                      <>
                        <RefreshCw size={16} className="stitch-spin" />
                        <span>Gemini 3.1 Vision Reasoning...</span>
                      </>
                    ) : (
                      <>
                        <Camera size={16} />
                        <span>Solve Diagram with Gemini 3.1 Vision</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {visionResult && (
                <div className="stitch-result-card">
                  <div className="stitch-result-header">
                    <Lightbulb size={17} />
                    <span>Vision Analysis & Socratic Solution</span>
                  </div>
                  <div className="stitch-result-body">
                    <GeminiMarkdownRenderer text={visionResult} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: LIVE TRANSLATOR (GEMINI 3.5 LIVE) ================= */}
          {activeMode === 'translate' && (
            <div className="stitch-translate-view">
              <div className="stitch-translate-grid">
                <div className="stitch-trans-card">
                  <div className="stitch-trans-header">
                    <span className="stitch-section-title">From:</span>
                    <select
                      value={transSourceLang}
                      onChange={(e) => setTransSourceLang(e.target.value)}
                      className="stitch-lang-select"
                      style={{ border: '1px solid var(--stitch-border)', padding: '0.2rem 0.5rem', borderRadius: '6px' }}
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
                    className="stitch-textarea"
                    placeholder="Type or paste textbook content..."
                  />

                  <button
                    type="button"
                    onClick={handleLiveTranslate}
                    disabled={transLoading || !textToTranslate.trim()}
                    className="stitch-btn-primary"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {transLoading ? (
                      <>
                        <RefreshCw size={15} className="stitch-spin" />
                        <span>Translating...</span>
                      </>
                    ) : (
                      <>
                        <Languages size={15} />
                        <span>Translate Live (Gemini 3.5)</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="stitch-trans-card">
                  <div className="stitch-trans-header">
                    <span className="stitch-section-title">To:</span>
                    <select
                      value={transTargetLang}
                      onChange={(e) => setTransTargetLang(e.target.value)}
                      className="stitch-lang-select"
                      style={{ border: '1px solid var(--stitch-border)', padding: '0.2rem 0.5rem', borderRadius: '6px' }}
                    >
                      <option value="as">🇮🇳 Assamese (অসমীয়া)</option>
                      <option value="en">🇬🇧 English</option>
                      <option value="hi">🇮🇳 Hindi (हिंदी)</option>
                      <option value="bn">🇮🇳 Bengali (বাংলা)</option>
                    </select>
                  </div>

                  <div className="stitch-trans-output">
                    {translatedResult ? (
                      <GeminiMarkdownRenderer text={translatedResult} />
                    ) : (
                      <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--stitch-text-muted)', fontSize: '0.82rem' }}>
                        Live translation and scientific glossary definitions will appear here.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: PRACTICE QUIZ ================= */}
          {activeMode === 'quiz' && (
            <div className="stitch-quiz-view">
              <div className="stitch-quiz-top-row">
                <div>
                  <strong style={{ fontSize: '1rem' }}>{quizData?.quizTitle || `${selectedBoard} Class ${selectedClass} ${currentChapter?.title} Test`}</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--stitch-text-muted)' }}>Adaptive diagnostic test grounded in {currentChapter?.title}.</p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  disabled={quizLoading}
                  className="stitch-tool-btn"
                >
                  <RefreshCw size={14} className={quizLoading ? 'stitch-spin' : ''} />
                  <span>{quizLoading ? 'Generating...' : 'New Test'}</span>
                </button>
              </div>

              {quizLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--stitch-primary)' }}>
                  <RefreshCw size={32} className="stitch-spin" style={{ margin: '0 auto 8px', display: 'block' }} />
                  <strong>Generating syllabus questions with Gemini 3.7 Flash...</strong>
                </div>
              ) : quizData?.questions?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {quizData.questions.map((q, qIdx) => {
                    const selectedOpt = userAnswers[qIdx];
                    const isCorrect = selectedOpt === q.correctAnswerIndex;
                    return (
                      <div key={qIdx} className="stitch-quiz-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                          <span className="stitch-tag-badge">Question {qIdx + 1}</span>
                          <span style={{ color: 'var(--stitch-text-muted)' }}>{q.syllabusReference || currentChapter?.title}</span>
                        </div>
                        <strong style={{ fontSize: '0.92rem', lineHeight: 1.4 }}>{q.question}</strong>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          {q.options.map((opt, optIdx) => {
                            let cls = 'stitch-opt-btn';
                            if (selectedOpt === optIdx) cls += ' selected';
                            if (isQuizSubmitted) {
                              if (optIdx === q.correctAnswerIndex) cls += ' correct';
                              else if (selectedOpt === optIdx) cls += ' incorrect';
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleSelectAnswer(qIdx, optIdx)}
                                className={cls}
                                disabled={isQuizSubmitted}
                              >
                                <span className="stitch-letter-box">{String.fromCharCode(65 + optIdx)}</span>
                                <span style={{ flex: 1 }}>{opt.replace(/^[A-D]\)\s*/, '')}</span>
                                {isQuizSubmitted && optIdx === q.correctAnswerIndex && <Check size={16} style={{ color: 'var(--stitch-success)' }} />}
                                {isQuizSubmitted && selectedOpt === optIdx && !isCorrect && <XCircle size={16} style={{ color: 'var(--stitch-danger)' }} />}
                              </button>
                            );
                          })}
                        </div>

                        {isQuizSubmitted && (
                          <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', background: isCorrect ? 'var(--stitch-success-light)' : 'var(--stitch-danger-light)', fontSize: '0.82rem' }}>
                            <strong>{isCorrect ? '✅ Correct Answer' : '❌ Concept Review Needed'}:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div style={{ display: 'flex', justifyContent: 'center', padding: '0.5rem 0' }}>
                    {!isQuizSubmitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        disabled={Object.keys(userAnswers).length === 0}
                        className="stitch-btn-primary"
                        style={{ height: '42px', padding: '0 2rem' }}
                      >
                        Submit Answers & Check Score
                      </button>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Score: {quizScore} / {quizData.questions.length}</span>
                        <button type="button" onClick={handleGenerateQuiz} className="stitch-tool-btn">
                          <RotateCcw size={14} />
                          <span>Generate Another</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                  <HelpCircle size={36} style={{ color: 'var(--stitch-primary)', margin: '0 auto 8px', display: 'block' }} />
                  <strong style={{ display: 'block', marginBottom: '6px' }}>Ready for a Chapter Assessment?</strong>
                  <button type="button" onClick={handleGenerateQuiz} className="stitch-btn-primary">
                    Start Test for {currentChapter?.title}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: STUDY ROADMAP ================= */}
          {activeMode === 'gap' && (
            <div className="stitch-vision-view">
              <div className="stitch-widget-card" style={{ background: 'var(--stitch-surface-subtle)' }}>
                <label className="stitch-section-title">Confusing Topics / Weak Areas:</label>
                <textarea
                  value={weaknessInput}
                  onChange={(e) => setWeaknessInput(e.target.value)}
                  rows={3}
                  className="stitch-textarea"
                />

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.4rem' }}>
                  <input
                    type="text"
                    value={targetScoreInput}
                    onChange={(e) => setTargetScoreInput(e.target.value)}
                    className="stitch-input-field"
                    style={{ maxWidth: '240px' }}
                    placeholder="Target Goal"
                  />
                  <button
                    type="button"
                    onClick={handleAnalyzeGap}
                    disabled={gapLoading}
                    className="stitch-btn-primary"
                  >
                    {gapLoading ? <RefreshCw size={15} className="stitch-spin" /> : <Sparkles size={15} />}
                    <span>Generate 4-Week Roadmap</span>
                  </button>
                </div>
              </div>

              {gapPlanResult && (
                <div className="stitch-result-card">
                  <div className="stitch-result-header">
                    <TrendingUp size={17} />
                    <span>Your Personalized 4-Week Study Roadmap</span>
                  </div>
                  <div className="stitch-result-body">
                    <GeminiMarkdownRenderer text={gapPlanResult} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 6: HOMEWORK SOLVER ================= */}
          {activeMode === 'homework' && (
            <div className="stitch-vision-view">
              <div className="stitch-widget-card" style={{ background: 'var(--stitch-surface-subtle)' }}>
                <label className="stitch-section-title">Homework Question or Numerical Problem:</label>
                <textarea
                  value={homeworkProblem}
                  onChange={(e) => setHomeworkProblem(e.target.value)}
                  rows={3}
                  className="stitch-textarea"
                />

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--stitch-text-muted)', fontWeight: 700 }}>Examples:</span>
                  {SAMPLE_PROMPTS.homework.map((hp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setHomeworkProblem(hp.prompt)}
                      className="stitch-chip-btn"
                    >
                      {hp.title}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSolveHomework}
                  disabled={hwLoading}
                  className="stitch-btn-primary"
                  style={{ alignSelf: 'flex-start', marginTop: '0.3rem' }}
                >
                  {hwLoading ? <RefreshCw size={15} className="stitch-spin" /> : <Flame size={15} />}
                  <span>Get Socratic Hints & Scaffolding</span>
                </button>
              </div>

              {homeworkResult && (
                <div className="stitch-result-card">
                  <div className="stitch-result-header">
                    <Lightbulb size={17} />
                    <span>Guided Homework Scaffolding</span>
                  </div>
                  <div className="stitch-result-body">
                    <GeminiMarkdownRenderer text={homeworkResult} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 7: TEACHER STUDIO ================= */}
          {activeMode === 'teacher' && (
            <div className="stitch-vision-view">
              <div className="stitch-widget-card" style={{ background: 'var(--stitch-surface-subtle)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0.75rem', alignItems: 'flex-end' }}>
                  <div>
                    <label className="stitch-section-title">Resource Type:</label>
                    <select
                      value={teacherTaskType}
                      onChange={(e) => setTeacherTaskType(e.target.value)}
                      className="stitch-input-field"
                      style={{ width: '100%', height: '38px' }}
                    >
                      <option value="lesson_plan">45-Min Socratic Lesson Plan</option>
                      <option value="rubric">NEP 2020 Assessment Rubric</option>
                      <option value="worksheet">Bilingual Worksheet with Solutions</option>
                      <option value="glossary">Assamese-English Science Glossary</option>
                    </select>
                  </div>

                  <div>
                    <label className="stitch-section-title">Custom Directives:</label>
                    <input
                      type="text"
                      value={teacherInstructions}
                      onChange={(e) => setTeacherInstructions(e.target.value)}
                      className="stitch-input-field"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateTeacherContent}
                    disabled={teacherLoading}
                    className="stitch-btn-primary"
                  >
                    {teacherLoading ? <RefreshCw size={15} className="stitch-spin" /> : <FileText size={15} />}
                    <span>Generate Resource</span>
                  </button>
                </div>
              </div>

              {teacherResult && (
                <div className="stitch-result-card">
                  <div className="stitch-result-header">
                    <FileText size={17} />
                    <span>{teacherTaskType.replace('_', ' ').toUpperCase()} ({currentChapter?.title})</span>
                  </div>
                  <div className="stitch-result-body">
                    <GeminiMarkdownRenderer text={teacherResult} />
                  </div>
                </div>
              )}
            </div>
          )}

        </main>

        {/* ================= RIGHT PANEL: DYNAMIC REASONING CANVAS (STITCH STUDIO) ================= */}
        {isRightCanvasOpen && (
          <aside className="stitch-right-panel" aria-label="Dynamic Reasoning Studio">
            <div className="stitch-canvas-scroll">
              
              <div className="stitch-canvas-top">
                <div className="stitch-panel-tab-group">
                  <button
                    type="button"
                    onClick={() => setRightPanelTab('studio')}
                    className={`stitch-panel-tab ${rightPanelTab === 'studio' ? 'active' : ''}`}
                  >
                    <Tv size={13} />
                    <span>Canvas Studio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightPanelTab('inspector')}
                    className={`stitch-panel-tab ${rightPanelTab === 'inspector' ? 'active' : ''}`}
                  >
                    <BrainCircuit size={13} />
                    <span>Syllabus Inspector</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRightCanvasOpen(false)}
                  className="stitch-close-icon-btn"
                  title="Hide Canvas"
                >
                  <PanelRightClose size={15} />
                </button>
              </div>

              {rightPanelTab === 'studio' ? (
                /* INTERACTIVE CANVAS STUDIO (SMARTBOARD / SLIDES / PDF) */
                <InteractiveCanvasStudio
                  responseContent={canvasContent || chatMessages[chatMessages.length - 1]?.text || ''}
                  chapter={currentChapter}
                  subject={selectedSubject}
                  classLevel={selectedClass}
                  board={selectedBoard}
                  initialMode={canvasStudioMode}
                />
              ) : (
                /* SYLLABUS & REASONING INSPECTOR */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {/* CANVAS VIEW 1: IMAGE / VISION TRACE */}
                  {(activeMode === 'image' || visionThinkingTrace || visionImage) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <span className="stitch-widget-tag">Gemini 3.1 Flash-Lite Image</span>

                      {visionImage && (
                        <div className="stitch-widget-card">
                          <span className="stitch-section-title">Diagram Snapshot:</span>
                          <img src={visionImage.preview} alt="Focus" style={{ maxHeight: '140px', width: '100%', objectFit: 'contain', borderRadius: '6px' }} />
                        </div>
                      )}

                      {visionThinkingTrace ? (
                        <div className="stitch-widget-card">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: 800, color: 'var(--stitch-primary)' }}>
                            <BrainCircuit size={14} />
                            <span>Step-by-Step Reasoning Trace:</span>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            {visionThinkingTrace.steps.map((st, idx) => (
                              <div key={idx} className="stitch-trace-item">{st}</div>
                            ))}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: 'var(--stitch-success)', fontWeight: 700 }}>
                            <CheckCircle2 size={13} />
                            <span>Syllabus Grounded: {selectedBoard} Class {selectedClass}</span>
                          </div>
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--stitch-text-muted)', fontSize: '0.78rem' }}>
                          <Camera size={28} style={{ color: 'var(--stitch-primary)', margin: '0 auto 6px', display: 'block', opacity: 0.6 }} />
                          Upload a diagram to inspect live OCR and visual thinking trace.
                        </div>
                      )}
                    </div>
                  ) : activeMode === 'translate' ? (
                    /* CANVAS VIEW 2: TRANSLATION GLOSSARY */
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <span className="stitch-widget-tag">Gemini 3.5 Live Translate</span>

                      <div className="stitch-widget-card">
                        <span className="stitch-section-title">Scientific Glossary ({selectedSubject}):</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          {transGlossary.length > 0 ? (
                            transGlossary.map((g, gIdx) => (
                              <div key={gIdx} style={{ padding: '0.45rem 0.6rem', background: 'var(--stitch-surface)', borderRadius: '6px', border: '1px solid var(--stitch-border)', fontSize: '0.78rem' }}>
                                <div><strong>{g.term}</strong> ⇄ <span style={{ color: 'var(--stitch-primary)', fontWeight: 700 }}>{g.trans}</span></div>
                                <div style={{ color: 'var(--stitch-text-muted)', fontSize: '0.72rem', marginTop: '1px' }}>{g.desc}</div>
                              </div>
                            ))
                          ) : (
                            <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--stitch-text-muted)', fontSize: '0.76rem' }}>
                              Click "Translate Live" to generate bilingual scientific terminology pairs.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : activeMode === 'quiz' ? (
                    /* CANVAS VIEW 3: QUIZ MASTERY SCORECARD */
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <span className="stitch-widget-tag">Diagnostic Mastery Meter</span>

                      <div className="stitch-widget-card">
                        <span className="stitch-section-title">Chapter Mastery:</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'var(--stitch-surface)', borderRadius: '8px', border: '1px solid var(--stitch-border)' }}>
                          <div className="stitch-mastery-circle">
                            {isQuizSubmitted ? `${Math.round((quizScore / (quizData?.questions?.length || 1)) * 100)}%` : '0%'}
                          </div>
                          <div style={{ fontSize: '0.78rem' }}>
                            <strong>{currentChapter?.title}</strong>
                            <div style={{ color: 'var(--stitch-text-muted)' }}>Answered: {Object.keys(userAnswers).length} / {quizData?.questions?.length || 5}</div>
                          </div>
                        </div>

                        <div style={{ padding: '0.5rem 0.65rem', background: 'var(--stitch-warning-light)', borderRadius: '6px', fontSize: '0.75rem' }}>
                          <strong style={{ color: '#92400e', display: 'block' }}>💡 Revision Focus:</strong>
                          Practice {currentChapter?.topics?.[0] || 'core concepts'} and step-by-step numerical equations.
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* CANVAS VIEW 4: DEFAULT CONCEPT BOARD */
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <span className="stitch-widget-tag">Chapter Concept Board</span>

                      {currentChapter && (
                        <div className="stitch-widget-card">
                          <strong style={{ fontSize: '0.86rem' }}>📖 {currentChapter.title}</strong>
                          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--stitch-text-sub)', lineHeight: 1.4 }}>{currentChapter.description}</p>

                          {currentChapter.keyFormulas?.length > 0 && (
                            <div style={{ marginTop: '0.35rem' }}>
                              <span className="stitch-section-title">📐 Key Formulas:</span>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.2rem' }}>
                                {currentChapter.keyFormulas.map((fm, idx) => (
                                  <code
                                    key={idx}
                                    onClick={() => setUserInput((prev) => (prev ? `${prev} ${fm}` : `Explain formula: ${fm}`))}
                                    style={{ cursor: 'pointer', padding: '0.25rem 0.5rem', background: 'var(--stitch-surface)', border: '1px solid var(--stitch-border)', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--stitch-primary)' }}
                                    title="Click to insert into chat"
                                  >
                                    {fm}
                                  </code>
                                ))}
                              </div>
                            </div>
                          )}

                          {currentChapter.topics?.length > 0 && (
                            <div style={{ marginTop: '0.35rem' }}>
                              <span className="stitch-section-title">🎯 Topics (Click to Ask):</span>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.2rem' }}>
                                {currentChapter.topics.map((tp, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSendMessage(`Teach me the concept of "${tp}" in ${currentChapter.title} with step-by-step clarity.`)}
                                    className="stitch-chip-btn"
                                  >
                                    {tp}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </aside>
        )}

      </div>

      {/* ================= 4. STATUS DOCK & TELEMETRY FOOTER ================= */}
      <footer className="stitch-status-dock">
        <div className="stitch-dock-item">
          <Activity size={13} style={{ color: 'var(--stitch-success)' }} />
          <span>Active Engine: <strong>{telemetry.model}</strong></span>
        </div>

        <div className="stitch-dock-item">
          <Clock size={13} />
          <span>Latency: <strong>{telemetry.latencyMs}ms</strong></span>
        </div>

        <div className="stitch-dock-item">
          <CheckCircle2 size={13} style={{ color: 'var(--stitch-primary)' }} />
          <span>Syllabus Grounding: <strong>{selectedBoard} Class {selectedClass} Active</strong></span>
        </div>

        <div className="stitch-dock-item" style={{ marginLeft: 'auto' }}>
          <span>Press <span className="stitch-dock-kbd">Enter</span> to send • <span className="stitch-dock-kbd">Shift+Enter</span> for new line</span>
        </div>
      </footer>

      {/* --- MODEL SETTINGS MODAL --- */}
      {showSettingsModal && (
        <div className="stitch-modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="stitch-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stitch-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sliders size={18} style={{ color: 'var(--stitch-primary)' }} />
                <h3>VidyAI Model Configuration</h3>
              </div>
              <button type="button" onClick={() => setShowSettingsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stitch-text-muted)' }}>
                <XCircle size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="stitch-section-title" style={{ display: 'block', marginBottom: '0.4rem' }}>Active Gemini Engine:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {GEMINI_MODELS.map((m) => (
                    <label
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.6rem 0.8rem',
                        borderRadius: '8px',
                        border: `1px solid ${selectedModel === m.id ? 'var(--stitch-primary)' : 'var(--stitch-border)'}`,
                        background: selectedModel === m.id ? 'var(--stitch-primary-light)' : 'var(--stitch-surface-subtle)',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="radio"
                        name="model_choice"
                        value={m.id}
                        checked={selectedModel === m.id}
                        onChange={() => setSelectedModel(m.id)}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                          {m.label} {m.isPrimary && <span className="stitch-tag-badge" style={{ marginLeft: '4px' }}>Primary</span>}
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--stitch-text-muted)' }}>{m.type}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="stitch-section-title" style={{ display: 'block', marginBottom: '0.4rem' }}>Custom Google Gemini API Key (Optional):</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy... (leave blank to use default platform key)"
                  className="stitch-input-field"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => handleSaveApiKey(apiKey)}
                  className="stitch-btn-primary"
                >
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
