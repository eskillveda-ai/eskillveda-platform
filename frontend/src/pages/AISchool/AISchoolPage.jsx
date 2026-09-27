import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Zap,
  BarChart3,
  Palette,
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
  FileDown,
  Plus,
  MessageSquare,
  Trash2,
  Search,
  ExternalLink,
  Workflow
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
  planVisualLearning,
  prepareSmartClassroom,
  searchChaptersWithTavily,
  searchBoardsWithTavily,
  GEMINI_MODELS
} from '../../services/vidyaiService';
import { useSearchParams } from 'react-router-dom';
import GeminiMarkdownRenderer from '../../components/GeminiRenderer/GeminiMarkdownRenderer';
import InteractiveCanvasStudio from '../../components/InteractiveCanvas/InteractiveCanvasStudio';
import { Select } from '../../components/ui/Select';
import './AISchool.css';

export default function AISchoolPage() {
  const [searchParams] = useSearchParams();
  const isFullscreenParam = searchParams.get('studio') === 'fullscreen' || searchParams.get('fullscreen') === 'true';

  // Read saved state if opened in fullscreen tab
  const savedFullscreenState = useMemo(() => {
    if (!isFullscreenParam) return null;
    try {
      const raw = localStorage.getItem('vidyai_fullscreen_canvas');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [isFullscreenParam]);

  // Curriculum Context State
  const [selectedBoard, setSelectedBoard] = useState(() => savedFullscreenState?.board || 'CBSE');
  const [selectedClass, setSelectedClass] = useState(() => savedFullscreenState?.classLevel || '10');
  const [selectedSubject, setSelectedSubject] = useState(() => savedFullscreenState?.subject || 'Science');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(() => savedFullscreenState?.chapterIndex ?? 0);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedTopic, setSelectedTopic] = useState(() => savedFullscreenState?.selectedTopic || null);
  const [isPreparingClassroom, setIsPreparingClassroom] = useState(false);
  const [isStudioMaximized, setIsStudioMaximized] = useState(() => isFullscreenParam ? true : false);

  // Board Discovery & Tavily Search State
  const [allBoardsList, setAllBoardsList] = useState(BOARDS);
  const [showBoardDiscoveryModal, setShowBoardDiscoveryModal] = useState(false);
  const [boardDiscoveryQuery, setBoardDiscoveryQuery] = useState('');
  const [isSearchingBoards, setIsSearchingBoards] = useState(false);
  const [boardCategoryTab, setBoardCategoryTab] = useState('All'); // 'All' | 'Central' | 'State' | 'International'

  // Dynamic & Tavily Live Chapters State
  const [customChaptersMap, setCustomChaptersMap] = useState({});
  const [chapterSearchQuery, setChapterSearchQuery] = useState('');
  const [isSyncingTavily, setIsSyncingTavily] = useState(false);
  const [tavilyStatusMessage, setTavilyStatusMessage] = useState('');

  // ChatGPT-Style Left Sidebar & Chat History State
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(() => isFullscreenParam ? false : true);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [activeSidebarTab, setActiveSidebarTab] = useState('chapters'); // 'chapters' | 'history'

  const [chatSessions, setChatSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('vidyai_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [currentSessionId, setCurrentSessionId] = useState(() => Date.now().toString());

  // Right Panel / Canvas Studio State
  const [isRightCanvasOpen, setIsRightCanvasOpen] = useState(() => isFullscreenParam ? true : false);
  const [canvasStudioMode, setCanvasStudioMode] = useState(() => savedFullscreenState?.canvasStudioMode || 'smartboard');
  const [canvasWidthMode, setCanvasWidthMode] = useState('normal'); // 'normal' | 'split' | 'wide'
  const [canvasContent, setCanvasContent] = useState(() => savedFullscreenState?.canvasContent || '');
  const [plannerData, setPlannerData] = useState(() => savedFullscreenState?.plannerData || null);
  const [isPlanningVisual, setIsPlanningVisual] = useState(false);
  const [liveAutoVisualSync, setLiveAutoVisualSync] = useState(false);

  // Active Mode: 'tutor' | 'image' | 'translate' | 'quiz' | 'gap' | 'homework' | 'teacher'
  const [activeMode, setActiveMode] = useState('tutor');
  const [copiedId, setCopiedId] = useState(null);

  // Model Engine Settings
  const [selectedModel, setSelectedModel] = useState('gemini-3.7-flash');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('vidyai_gemini_key') || '');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [telemetry, setTelemetry] = useState({
    model: 'Gemini 3.7 Flash',
    latencyMs: 120,
    tokens: 350,
    grounded: true
  });

  // Resolve Chapters List (Tavily live chapters or curriculumData)
  const curriculumKey = `${selectedBoard}-${selectedClass}-${selectedSubject}`;
  const baseCurriculum = getCurriculum(selectedBoard, selectedClass, selectedSubject);
  const chaptersList = useMemo(() => {
    if (customChaptersMap[curriculumKey] && customChaptersMap[curriculumKey].length > 0) {
      return customChaptersMap[curriculumKey];
    }
    return baseCurriculum?.chapters || [];
  }, [customChaptersMap, curriculumKey, baseCurriculum]);

  const filteredChapters = useMemo(() => {
    if (!chapterSearchQuery.trim()) return chaptersList;
    const q = chapterSearchQuery.toLowerCase();
    return chaptersList.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        (c.title_as && c.title_as.toLowerCase().includes(q)) ||
        (c.topics && c.topics.some((t) => t.toLowerCase().includes(q)))
    );
  }, [chaptersList, chapterSearchQuery]);

  const currentChapter = chaptersList[selectedChapterIndex] || chaptersList[0] || null;

  // Socratic Tutor Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello and Welcome to **VidyAI Smart Classroom**!\n\nI am your interactive AI study companion for **${selectedBoard} Class ${selectedClass} ${selectedSubject}**.\n\nActive Chapter: **${currentChapter?.title || 'General'}**.\n\nAsk me any concept, formula derivation, numerical, or click **Visual Learning** below any answer to generate interactive SmartBoard visuals and teacher presentation slides!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatImage, setChatImage] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatStreamRef = useRef(null);
  const chatFileInputRef = useRef(null);

  // Multimodal Image / Vision Solver State
  const [visionImage, setVisionImage] = useState(null);
  const [visionImageBase64, setVisionImageBase64] = useState(null);
  const [visionPrompt, setVisionPrompt] = useState('Transcribe and solve this textbook question step-by-step with formulas and clear concept reasoning.');
  const [visionResult, setVisionResult] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const visionFileInputRef = useRef(null);

  // Live Multilingual Translate State (Sarvam AI + Gemini 3.5 Live)
  const [transSourceLang, setTransSourceLang] = useState('en');
  const [transTargetLang, setTransTargetLang] = useState('as');
  const [textToTranslate, setTextToTranslate] = useState('Newton\'s First Law of Motion states that an object remains at rest or in uniform motion unless acted upon by an unbalanced external force. In Assamese, inertia is termed as জড়তা (Jarata).');
  const [translatedResult, setTranslatedResult] = useState(null);
  const [translationEngine, setTranslationEngine] = useState('Sarvam AI Neural Translation (India)');
  const [transLoading, setTransLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Quiz State
  const [quizData, setQuizData] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Skill Gap State
  const [weaknessInput, setWeaknessInput] = useState('Balancing chemical redox equations, and quadratic formula word problems.');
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

  // Keep selected index valid
  useEffect(() => {
    if (selectedChapterIndex >= chaptersList.length && chaptersList.length > 0) {
      setSelectedChapterIndex(0);
    }
  }, [chaptersList.length, selectedChapterIndex]);

  // Save chat history to localStorage
  useEffect(() => {
    if (chatMessages.length > 1) {
      setChatSessions((prev) => {
        const title = chatMessages.find((m) => m.sender === 'user')?.text?.slice(0, 35) || `${selectedSubject} Session`;
        const updatedSession = {
          id: currentSessionId,
          title,
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapterTitle: currentChapter?.title || selectedSubject,
          messages: chatMessages,
          plannerData: plannerData,
          updatedAt: new Date().toISOString()
        };
        const filtered = prev.filter((s) => s.id !== currentSessionId);
        const nextSessions = [updatedSession, ...filtered].slice(0, 25);
        try {
          localStorage.setItem('vidyai_chat_history', JSON.stringify(nextSessions));
        } catch (e) {
          console.warn('Storage quota error', e);
        }
        return nextSessions;
      });
    }
  }, [chatMessages, plannerData, currentSessionId, selectedBoard, selectedClass, selectedSubject, currentChapter]);

  // Scroll chat internally
  const scrollChatToBottom = () => {
    if (chatStreamRef.current) {
      chatStreamRef.current.scrollTop = chatStreamRef.current.scrollHeight;
    }
  };

  // --- ACTIONS ---

  // 1. New Chat Session
  const handleNewChat = () => {
    const newId = Date.now().toString();
    setCurrentSessionId(newId);
    setChatMessages([
      {
        id: 'welcome-' + newId,
        sender: 'ai',
        text: `Started a new study session for **${selectedBoard} Class ${selectedClass} ${selectedSubject}**!\n\nActive Chapter: **${currentChapter?.title || 'General'}**.\n\nAsk any question or click a topic chip below to get started.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setPlannerData(null);
    setCanvasContent('');
    setActiveMode('tutor');
  };

  // 2. Select Past Chat Session
  const handleSelectSession = (session) => {
    setCurrentSessionId(session.id);
    setSelectedBoard(session.board || 'CBSE');
    setSelectedClass(session.classLevel || '10');
    setSelectedSubject(session.subject || 'Science');
    setChatMessages(session.messages || []);
    if (session.plannerData) {
      setPlannerData(session.plannerData);
    }
    setActiveMode('tutor');
  };

  // 3. Delete Session
  const handleDeleteSession = (sessionId, e) => {
    e.stopPropagation();
    setChatSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      try {
        localStorage.setItem('vidyai_chat_history', JSON.stringify(filtered));
      } catch (err) {
        void err;
      }
      return filtered;
    });
    if (currentSessionId === sessionId) {
      handleNewChat();
    }
  };

  // 4a. Live Tavily Education Board Discovery
  const handleSearchBoardsTavily = async (customQ = null) => {
    const queryToUse = customQ !== null ? customQ : (boardDiscoveryQuery || 'recognized school education boards in India state and central CBSE ICSE 2026');
    setIsSearchingBoards(true);
    try {
      const res = await searchBoardsWithTavily({
        query: queryToUse,
        apiKey: apiKey || null
      });
      if (res && res.boards && res.boards.length > 0) {
        setAllBoardsList((prev) => {
          const existingIds = new Set(prev.map((b) => b.id));
          const newBoards = res.boards.filter((b) => !existingIds.has(b.id));
          return [...prev, ...newBoards];
        });
      }
    } catch (err) {
      console.error('Board search error:', err);
    } finally {
      setIsSearchingBoards(false);
    }
  };

  // 4b. Sync Chapters with Tavily Live Search
  const handleSyncTavilySyllabus = async (boardOverride = null, classOverride = null, subjOverride = null) => {
    const board = boardOverride || selectedBoard;
    const classLevel = classOverride || selectedClass;
    const subject = subjOverride || selectedSubject;
    const key = `${board}-${classLevel}-${subject}`;

    setIsSyncingTavily(true);
    setTavilyStatusMessage(`Searching Tavily for official ${board} Class ${classLevel} ${subject} syllabus 2026...`);

    try {
      const res = await searchChaptersWithTavily({
        board,
        classLevel,
        subject,
        apiKey: apiKey || null
      });

      if (res && res.chapters && res.chapters.length > 0) {
        setCustomChaptersMap((prev) => ({
          ...prev,
          [key]: res.chapters
        }));
        setSelectedChapterIndex(0);
        setTavilyStatusMessage(`Loaded ${res.chapters.length} official chapters via ${res.source || 'Tavily Search'}!`);
      } else {
        setTavilyStatusMessage('Standard curriculum loaded.');
      }
    } catch (err) {
      console.error(err);
      setTavilyStatusMessage(`Tavily search notice: ${err.message}`);
    } finally {
      setIsSyncingTavily(false);
      setTimeout(() => setTavilyStatusMessage(null), 4000);
    }
  };

  // Auto-load chapters when Board, Class, or Subject is changed by the user
  useEffect(() => {
    setSelectedChapterIndex(0);
    const key = `${selectedBoard}-${selectedClass}-${selectedSubject}`;
    // If not already in customChaptersMap and base curriculum is fallback, load via Tavily
    if (!customChaptersMap[key]) {
      handleSyncTavilySyllabus(selectedBoard, selectedClass, selectedSubject);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBoard, selectedClass, selectedSubject]);

  // 5. Trigger Visual Learning Planner
  const handleTriggerVisualLearning = async (rawText, conceptTitle) => {
    setIsPlanningVisual(true);
    setIsRightCanvasOpen(true);
    setIsStudioMaximized(true);
    setCanvasStudioMode('smartboard');

    const concept = conceptTitle || currentChapter?.title || selectedSubject;

    try {
      const plan = await planVisualLearning({
        concept,
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapter: currentChapter
        },
        rawResponse: rawText,
        language: selectedLanguage,
        apiKey: apiKey || null
      });

      setPlannerData(plan);
      setCanvasContent(rawText);
    } catch (err) {
      console.error('Visual planner error:', err);
      setCanvasContent(rawText);
    } finally {
      setIsPlanningVisual(false);
    }
  };

  // 5B. Prepare Smart Classroom for a Chapter / Topic (Tavily Syllabus + 3-12 Adaptive Slides)
  const handlePrepareSmartClassroom = async (topic = null, targetChapter = null) => {
    const ch = targetChapter || currentChapter;
    const chosenTopic = topic || ch?.topics?.[0] || ch?.title || selectedSubject;
    setSelectedTopic(chosenTopic);
    setIsPreparingClassroom(true);
    setIsRightCanvasOpen(true);
    setIsStudioMaximized(true); // Remove chat interface and maximize visual studio side-by-side with left panel
    setCanvasWidthMode('wide');
    setCanvasStudioMode('slides');

    try {
      const res = await prepareSmartClassroom({
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapter: ch
        },
        chapter: ch,
        selectedTopic: chosenTopic,
        language: selectedLanguage,
        slideLimit: 12,
        apiKey: apiKey || null
      });

      if (res && res.plannerData) {
        setPlannerData(res.plannerData);
        setCanvasContent(res.pdfMaterial || res.markdownNote || '');
      } else if (res) {
        setPlannerData(res);
        setCanvasContent(res.pdfMaterial || '');
      }
    } catch (err) {
      console.error('Smart Classroom preparation error:', err);
    } finally {
      setIsPreparingClassroom(false);
    }
  };

  // 6. Handle Chat Send Message
  const handleSendMessage = async (textToSend = userInput) => {
    const query = textToSend.trim();
    if ((!query && !chatImage) || isAiLoading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: query || 'Explain the attached textbook diagram step-by-step.',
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
      setCanvasContent(response.text);
      setTimeout(scrollChatToBottom, 80);

      if (liveAutoVisualSync) {
        handleTriggerVisualLearning(response.text, query);
      }
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `**VidyAI Notice**: ${err.message}\n\nPlease verify your network or API keys.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setTimeout(scrollChatToBottom, 80);
    } finally {
      setIsAiLoading(false);
    }
  };

  // 7. Live Multilingual Translation with Sarvam AI & Gemini Fallback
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
        model: res.engine || 'Sarvam AI / Gemini 3.5 Live',
        latencyMs: elapsed
      }));

      setTranslatedResult(res.text);
      setTranslationEngine(res.engine || 'Sarvam AI Neural Translation (India)');
    } catch (err) {
      console.error(err);
      setTranslatedResult(`Error during translation: ${err.message}`);
    } finally {
      setTransLoading(false);
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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

  // 8. Quiz Actions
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
    setUserAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!quizData?.questions) return;
    let score = 0;
    quizData.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswerIndex) score += 1;
    });
    setQuizScore(score);
    setIsQuizSubmitted(true);
  };

  // 9. Vision Image Solver
  const handleVisionImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target.result.split(',')[1];
      setVisionImage({ name: file.name, type: file.type, preview: event.target.result });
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
      setTelemetry((prev) => ({ ...prev, model: 'gemini-3.1-flash-lite-image', latencyMs: elapsed }));
      setVisionResult(res.text);
    } catch (err) {
      console.error(err);
      setVisionResult(`Error analyzing image: ${err.message}`);
    } finally {
      setVisionLoading(false);
    }
  };

  // Open Board Screen Full in a Different New Tab
  const handleOpenBoardFullscreenNewTab = (overrideContent, overrideMode) => {
    try {
      const stateToPersist = {
        board: selectedBoard,
        subject: selectedSubject,
        classLevel: selectedClass,
        chapter: currentChapter,
        chapterIndex: selectedChapterIndex,
        selectedTopic: selectedTopic,
        canvasContent: overrideContent || canvasContent || chatMessages[chatMessages.length - 1]?.text || '',
        plannerData: plannerData,
        canvasStudioMode: overrideMode || canvasStudioMode,
        timestamp: Date.now()
      };
      localStorage.setItem('vidyai_fullscreen_canvas', JSON.stringify(stateToPersist));
      window.open('/ai-school?studio=fullscreen', '_blank');
    } catch (e) {
      console.error('Error opening board in new tab', e);
    }
  };

  return (
    <div className="stitch-app-shell">
      
      {/* ================= 1. TOP COMMAND HEADER ================= */}
      <header className="stitch-top-header">
        <div className="stitch-brand-cluster">
          <button
            type="button"
            onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
            className={`stitch-tool-btn ${!isLeftPanelOpen ? 'active-toggle' : ''}`}
            title={isLeftPanelOpen ? 'Collapse Left Sidebar' : 'Expand Left Sidebar'}
          >
            {isLeftPanelOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            <span>Sidebar</span>
          </button>

          <div className="stitch-brand-logo">
            <GraduationCap size={18} />
          </div>
          <div className="stitch-brand-meta">
            <div className="stitch-brand-row">
              <span className="stitch-title">VidyAI</span>
              <span className="stitch-tag-badge">AI Learning Platform</span>
            </div>
            <div className="stitch-breadcrumb-text">
              <span>{selectedBoard}</span> › <span>Class {selectedClass}</span> › <span>{selectedSubject}</span> › <strong>Ch {currentChapter?.number || 1}: {currentChapter?.title || 'Fundamentals'}</strong>
            </div>
          </div>
        </div>

        {/* Header Tools */}
        <div className="stitch-header-tools">
          {/* Quick Syllabus Switcher Button */}
          <button
            type="button"
            onClick={() => setShowFilterModal(true)}
            className="stitch-tool-btn filter-pill"
            title="Change Board, Class, or Subject"
          >
            <Sliders size={13} />
            <span>{selectedBoard} • Cl {selectedClass} • {selectedSubject}</span>
            <ChevronDown size={12} />
          </button>

          {/* Language Selector */}
          <Select
            leftIcon={<Globe />}
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            size="sm"
            aria-label="Select Language"
            options={LANGUAGES.map((l) => ({
              value: l.id,
              label: l.native || l.label,
            }))}
          />

          {/* Model Settings Button */}
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="stitch-tool-btn primary-pill"
            title="Configure AI Models & Keys"
          >
            <BrainCircuit size={14} />
            <span>Gemini & Sarvam</span>
          </button>

          {/* Right Canvas Studio Toggle */}
          <button
            type="button"
            onClick={() => setIsRightCanvasOpen(!isRightCanvasOpen)}
            className={`stitch-tool-btn ${isRightCanvasOpen ? 'active-toggle' : ''}`}
            title={isRightCanvasOpen ? 'Hide Studio Canvas' : 'Open Visual Studio'}
          >
            {isRightCanvasOpen ? <PanelRightClose size={15} /> : <Palette size={15} />}
            <span>{isRightCanvasOpen ? 'Close Studio' : 'Visual Studio'}</span>
          </button>
        </div>
      </header>

      {/* ================= 2. SEGMENTED TABS RIBBON ================= */}
      <nav className="stitch-segmented-ribbon" role="tablist">
        <button
          type="button"
          onClick={() => {
            setActiveMode('tutor');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'tutor' && !isStudioMaximized ? 'active' : ''}`}
        >
          <BrainCircuit size={15} />
          <span>Socratic AI Tutor</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsStudioMaximized(true);
            setIsRightCanvasOpen(true);
          }}
          className={`stitch-tab-btn ${isStudioMaximized ? 'active' : ''}`}
          style={{
            background: isStudioMaximized ? 'linear-gradient(135deg, #0c53a0, #1b74cb)' : undefined,
            color: isStudioMaximized ? '#ffffff' : undefined,
            fontWeight: isStudioMaximized ? 700 : undefined
          }}
        >
          <Tv size={15} />
          <span>Visual Studio (SmartBoard)</span>
          <span
            className="stitch-tab-tag"
            style={{
              background: isStudioMaximized ? 'rgba(255,255,255,0.25)' : undefined,
              color: isStudioMaximized ? '#ffffff' : undefined
            }}
          >
            Maximized
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('image');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'image' && !isStudioMaximized ? 'active' : ''}`}
        >
          <Camera size={15} />
          <span>Snap & Solve</span>
          <span className="stitch-tab-tag">3.1 Vision</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('translate');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'translate' && !isStudioMaximized ? 'active' : ''}`}
        >
          <Languages size={15} />
          <span>Live Translator</span>
          <span className="stitch-tab-tag">Sarvam AI + Gemini</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('quiz');
            setIsStudioMaximized(false);
            if (!quizData && !quizLoading) handleGenerateQuiz();
          }}
          className={`stitch-tab-btn ${activeMode === 'quiz' && !isStudioMaximized ? 'active' : ''}`}
        >
          <HelpCircle size={15} />
          <span>Practice Quiz</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('gap');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'gap' && !isStudioMaximized ? 'active' : ''}`}
        >
          <TrendingUp size={15} />
          <span>Study Roadmap</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('homework');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'homework' && !isStudioMaximized ? 'active' : ''}`}
        >
          <Flame size={15} />
          <span>Homework Help</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('teacher');
            setIsStudioMaximized(false);
          }}
          className={`stitch-tab-btn ${activeMode === 'teacher' && !isStudioMaximized ? 'active' : ''}`}
        >
          <Layers size={15} />
          <span>Teacher Studio</span>
        </button>
      </nav>

      {/* ================= 3. MAIN 3-PANEL GRID (CHATGPT STYLE) ================= */}
      <div className={`stitch-main-grid ${isLeftPanelOpen ? 'left-open' : 'left-closed'} ${isRightCanvasOpen ? 'canvas-open' : 'canvas-closed'} ${isStudioMaximized ? 'studio-maximized' : ''} width-${canvasWidthMode}`}>
        
        {/* ================= LEFT SIDEBAR: CHATGPT STYLE CHAT HISTORY & CHAPTER NAVIGATOR ================= */}
        {isLeftPanelOpen && (
          <aside className="stitch-left-panel" aria-label="ChatGPT Style Navigation">
            <div className="stitch-left-scroll">
              
              {/* + New Chat Action Button */}
              <button
                type="button"
                onClick={handleNewChat}
                className="stitch-new-chat-btn"
                title="Start a Fresh Chat Session"
              >
                <Plus size={16} />
                <span>New Study Session</span>
              </button>

              {/* Sidebar Mode Tabs: Chapters vs Chat History */}
              <div className="stitch-sidebar-tab-pills">
                <button
                  type="button"
                  onClick={() => setActiveSidebarTab('chapters')}
                  className={`stitch-side-tab ${activeSidebarTab === 'chapters' ? 'active' : ''}`}
                >
                  <BookMarked size={13} />
                  <span>Chapters ({chaptersList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSidebarTab('history')}
                  className={`stitch-side-tab ${activeSidebarTab === 'history' ? 'active' : ''}`}
                >
                  <MessageSquare size={13} />
                  <span>History ({chatSessions.length})</span>
                </button>
              </div>

              {/* SECTION A: CHAPTERS & TAVILY SEARCH EXPLORER */}
              {activeSidebarTab === 'chapters' && (
                <div className="stitch-chapters-wrapper">
                  
                  {/* Interactive Curriculum Switcher Card */}
                  <div className="stitch-curriculum-card">
                    <div className="stitch-curriculum-card-header">
                      <span className="stitch-curriculum-title">
                        <Sliders size={12} className="shrink-0" />
                        <span>Curriculum & Board</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowBoardDiscoveryModal(true);
                          if (allBoardsList.length <= BOARDS.length) {
                            handleSearchBoardsTavily('');
                          }
                        }}
                        className="stitch-curriculum-discover-btn"
                        title="Search all national and state boards via Tavily"
                      >
                        <Search size={11} className="shrink-0" />
                        <span>Discover Boards</span>
                      </button>
                    </div>

                    {/* Board Selector */}
                    <div className="stitch-curriculum-row">
                      <label className="stitch-curriculum-label">Board:</label>
                      <Select
                        value={selectedBoard}
                        onChange={(e) => {
                          setSelectedBoard(e.target.value);
                          setSelectedChapterIndex(0);
                        }}
                        size="md"
                        fullWidth
                        aria-label="Select Education Board"
                        options={allBoardsList.map((b) => ({
                          value: b.id,
                          label: `${b.name} (${b.region || b.category || 'Board'})`
                        }))}
                      />
                    </div>

                    {/* Grade / Class Selector */}
                    <div className="stitch-curriculum-row">
                      <label className="stitch-curriculum-label">Grade / Class:</label>
                      <Select
                        value={selectedClass}
                        onChange={(e) => {
                          setSelectedClass(e.target.value);
                          setSelectedChapterIndex(0);
                        }}
                        size="md"
                        fullWidth
                        aria-label="Select Class"
                        options={CLASSES.map((c) => ({
                          value: c.id,
                          label: c.label
                        }))}
                      />
                    </div>

                    {/* Subject Selector */}
                    <div className="stitch-curriculum-row">
                      <label className="stitch-curriculum-label">Subject:</label>
                      <Select
                        value={selectedSubject}
                        onChange={(e) => {
                          setSelectedSubject(e.target.value);
                          setSelectedChapterIndex(0);
                        }}
                        size="md"
                        fullWidth
                        aria-label="Select Subject"
                        options={SUBJECTS.map((sub) => ({
                          value: sub.id,
                          label: sub.label
                        }))}
                      />
                    </div>
                  </div>

                  {tavilyStatusMessage && (
                    <div style={{ fontSize: '0.75rem', color: '#38bdf8', padding: '0.4rem 0.6rem', marginTop: '0.4rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                      {tavilyStatusMessage}
                    </div>
                  )}

                  {/* Search Chapter & Tavily Sync Strip */}
                  <div className="stitch-search-input-box" style={{ marginTop: '0.45rem' }}>
                    <Search size={13} style={{ color: 'var(--stitch-text-muted)' }} />
                    <input
                      type="text"
                      value={chapterSearchQuery}
                      onChange={(e) => setChapterSearchQuery(e.target.value)}
                      placeholder="Search syllabus chapters..."
                      className="stitch-search-field"
                    />
                  </div>

                  {/* Tavily Live Syllabus Sync Trigger */}
                  <button
                    type="button"
                    onClick={() => handleSyncTavilySyllabus()}
                    disabled={isSyncingTavily}
                    className="stitch-tavily-sync-btn"
                    title="Search Tavily for official 2026 syllabus chapters"
                  >
                    <RefreshCw size={13} className={isSyncingTavily ? 'stitch-spin' : ''} />
                    <span>{isSyncingTavily ? 'Syncing via Tavily...' : 'Sync Live Syllabus (Tavily)'}</span>
                  </button>

                  {/* Prepare Smart Classroom Action Button */}
                  <button
                    type="button"
                    onClick={() => handlePrepareSmartClassroom(null, currentChapter)}
                    disabled={isPreparingClassroom}
                    className="stitch-prepare-classroom-btn"
                    title="Generate visual Smartboard & Teacher Slide Deck for this chapter"
                  >
                    <Sparkles size={14} className={isPreparingClassroom ? 'stitch-spin' : ''} />
                    <span>{isPreparingClassroom ? 'Preparing Smart Classroom...' : 'Prepare Smart Classroom'}</span>
                  </button>

                  {/* Dynamic Chapters List with Clickable Sub-Topics */}
                  {isSyncingTavily && filteredChapters.length === 0 ? (
                    <div className="stitch-chapters-loading-state">
                      <RefreshCw size={20} className="stitch-spin" />
                      <span>Fetching official {selectedBoard} Class {selectedClass} chapters via Tavily...</span>
                    </div>
                  ) : (
                    <div className="stitch-chap-feed">
                      {filteredChapters.map((ch, idx) => (
                        <div
                          key={ch.id || idx}
                          className={`stitch-chap-item ${selectedChapterIndex === idx ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedChapterIndex(idx);
                            if (ch.topics?.[0]) {
                              setSelectedTopic(ch.topics[0]);
                            }
                          }}
                        >
                          <div className="stitch-chap-num">Ch {ch.number || idx + 1}</div>
                          <div className="stitch-chap-details">
                            <div className="stitch-chap-title">{ch.title}</div>
                            {ch.title_as && <div className="stitch-chap-as">{ch.title_as}</div>}
                            
                            {/* Clickable Sub-Topics */}
                            {ch.topics && ch.topics.length > 0 && (
                              <div className="stitch-chap-subtopics-container" onClick={(e) => e.stopPropagation()}>
                                <span className="stitch-chap-subtopics-label">
                                  <Layers size={10} /> Sub-topics (Click to Launch):
                                </span>
                                <div className="stitch-chap-subtopics-list">
                                  {ch.topics.map((t, tIdx) => (
                                    <button
                                      key={tIdx}
                                      type="button"
                                      className={`stitch-subtopic-btn ${selectedTopic === t && selectedChapterIndex === idx ? 'active' : ''}`}
                                      onClick={() => {
                                        setSelectedChapterIndex(idx);
                                        handlePrepareSmartClassroom(t, ch);
                                      }}
                                      title={`Prepare SmartBoard & Slides for "${t}"`}
                                    >
                                      <span>• {t}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION B: CHATGPT-STYLE CHAT HISTORY */}
              {activeSidebarTab === 'history' && (
                <div className="stitch-history-wrapper">
                  <div className="stitch-search-input-box">
                    <Search size={13} style={{ color: 'var(--stitch-text-muted)' }} />
                    <input
                      type="text"
                      value={historySearchQuery}
                      onChange={(e) => setHistorySearchQuery(e.target.value)}
                      placeholder="Filter conversations..."
                      className="stitch-search-field"
                    />
                  </div>

                  <div className="stitch-history-feed">
                    {chatSessions.length === 0 ? (
                      <div className="stitch-empty-history">
                        <MessageSquare size={24} style={{ opacity: 0.4, margin: '0 auto 6px', display: 'block' }} />
                        <span>No past conversations yet. Your sessions will appear here automatically!</span>
                      </div>
                    ) : (
                      chatSessions
                        .filter((s) => !historySearchQuery.trim() || s.title.toLowerCase().includes(historySearchQuery.toLowerCase()))
                        .map((session) => (
                          <div
                            key={session.id}
                            onClick={() => handleSelectSession(session)}
                            className={`stitch-history-item ${currentSessionId === session.id ? 'active' : ''}`}
                          >
                            <MessageSquare size={13} className="stitch-history-icon" />
                            <div className="stitch-history-meta">
                              <span className="stitch-history-title">{session.title}</span>
                              <span className="stitch-history-sub">{session.subject} • Cl {session.classLevel}</span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteSession(session.id, e)}
                              className="stitch-history-del-btn"
                              title="Delete Session"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

            </div>
          </aside>
        )}

        {/* ================= CENTER WORKSPACE: AGENTIC LEARNING CORE (HIDDEN IN MAXIMIZED STUDIO MODE) ================= */}
        {!isStudioMaximized && (
          <main className="stitch-center-panel">
            {/* Active Lesson Header Strip */}
            <div className="stitch-lesson-strip">
              <div className="stitch-live-status">
                <span className="stitch-pulse-dot"></span>
                <span>Active Lesson:</span>
                <strong>{selectedBoard} Class {selectedClass} {selectedSubject} → Ch {currentChapter?.number || 1}: {currentChapter?.title || 'Core Topic'}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginLeft: 'auto' }}>
                <button
                  type="button"
                  onClick={() => handlePrepareSmartClassroom(selectedTopic, currentChapter)}
                  disabled={isPreparingClassroom}
                  className="stitch-tool-btn"
                  style={{
                    background: 'linear-gradient(135deg, #0c53a0, #1b74cb)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    boxShadow: '0 2px 8px rgba(12, 83, 160, 0.35)'
                  }}
                  title="Prepare SmartBoard visuals & slides in maximized studio"
                >
                  <Sparkles size={13} className={isPreparingClassroom ? 'stitch-spin' : ''} />
                  <span>{isPreparingClassroom ? 'Preparing...' : 'Prepare Smart Classroom'}</span>
                </button>

                {currentChapter?.difficulty && (
                  <span className="stitch-difficulty-pill">{currentChapter.difficulty} Level</span>
                )}
              </div>
            </div>

          {/* ================= TAB 1: SOCRATIC AI TUTOR (CHATGPT-STYLE CHAT) ================= */}
          {activeMode === 'tutor' && (
            <div className="stitch-mode-container">
              {/* Quick Prompt Bar & Live Canvas Sync Switch */}
              <div className="stitch-inquiry-bar">
                <span className="stitch-inquiry-title inline-flex items-center gap-1.5">
                  <Lightbulb size={14} className="text-amber-500 shrink-0" />
                  <span>Ask VidyAI:</span>
                </span>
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
                <button
                  type="button"
                  onClick={() => setLiveAutoVisualSync(!liveAutoVisualSync)}
                  className={`stitch-chip-btn inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${liveAutoVisualSync ? 'active' : ''}`}
                  style={{
                    marginLeft: 'auto',
                    border: `1px solid ${liveAutoVisualSync ? '#38bdf8' : 'var(--stitch-border)'}`,
                    background: liveAutoVisualSync ? 'rgba(56, 189, 248, 0.15)' : 'var(--stitch-surface)',
                    color: liveAutoVisualSync ? '#38bdf8' : 'var(--stitch-text-sub)',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                  title="Automatically open canvas and stream live smartboard visuals for every answer"
                >
                  <Zap size={12} className={`shrink-0 ${liveAutoVisualSync ? 'text-cyan-400' : ''}`} />
                  <span className="whitespace-nowrap">Live SmartBoard Sync: {liveAutoVisualSync ? 'ON' : 'OFF'}</span>
                </button>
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
                        <div style={{ maxWidth: '240px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--stitch-border)', marginBottom: '0.5rem' }}>
                          <img src={msg.imagePreview} alt="Snapshot attachment" style={{ width: '100%', display: 'block' }} />
                        </div>
                      )}

                      {/* Markdown & LaTeX KaTeX Display */}
                      <GeminiMarkdownRenderer text={msg.text} />

                      {/* Interactive Actions below AI Messages */}
                      {msg.sender === 'ai' && (
                        <div className="stitch-action-bar">
                          {/* Prominent Visual Learning Planner Button */}
                          <button
                            type="button"
                            onClick={() => handleTriggerVisualLearning(msg.text, currentChapter?.title)}
                            className="stitch-action-btn visual-learning-highlight"
                            title="Generate real Smartboard visuals, 4 teacher slides, and PDF worksheet"
                          >
                            <Sparkles size={13} className="shrink-0" />
                            <span>Visual Learning (SmartBoard & Slides)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCanvasContent(msg.text);
                              setCanvasStudioMode('smartboard');
                              setIsRightCanvasOpen(true);
                              setIsStudioMaximized(true);
                            }}
                            className="stitch-action-btn"
                            title="Open in SmartBoard (Maximized Studio)"
                          >
                            <Tv size={12} />
                            <span>SmartBoard</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCanvasContent(msg.text);
                              setCanvasStudioMode('slides');
                              setIsRightCanvasOpen(true);
                              setIsStudioMaximized(true);
                            }}
                            className="stitch-action-btn"
                            title="View as Teacher Presentation Slides (Maximized Studio)"
                          >
                            <Presentation size={12} />
                            <span>Slides</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCanvasContent(msg.text);
                              setCanvasStudioMode('pdf');
                              setIsRightCanvasOpen(true);
                              setIsStudioMaximized(true);
                            }}
                            className="stitch-action-btn"
                            title="Printable Study Sheet (Maximized Studio)"
                          >
                            <FileDown size={12} />
                            <span>PDF Sheet</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Create a visual concept flowchart for this in a \`\`\`diagram block with formulas ($$...$$) and variable explanations.`)}
                            className="stitch-action-btn inline-flex items-center gap-1.5"
                          >
                            <BarChart3 size={13} className="shrink-0 text-cyan-400" />
                            <span>Visual Diagram</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Can you explain this with a simple real-life everyday example for Class ${selectedClass}?`)}
                            className="stitch-action-btn inline-flex items-center gap-1.5"
                          >
                            <Search size={13} className="shrink-0 text-cyan-400" />
                            <span>Real-life Example</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendMessage(`What is the step-by-step formula derivation for this in ${currentChapter?.title}? Format equations with LaTeX ($$...$$).`)}
                            className="stitch-action-btn inline-flex items-center gap-1.5"
                          >
                            <Calculator size={13} className="shrink-0 text-cyan-400" />
                            <span>Derive Formula</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSendMessage(`Please explain this in Assamese (অসমীয়া) with English terms in brackets.`)}
                            className="stitch-action-btn inline-flex items-center gap-1.5"
                          >
                            <Languages size={13} className="shrink-0 text-cyan-400" />
                            <span>In Assamese</span>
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
                      <span className="stitch-thinking-text">VidyAI reasoning through {currentChapter?.title || selectedSubject}...</span>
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
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const base64String = event.target.result.split(',')[1];
                        setChatImage({ name: file.name, type: file.type, preview: event.target.result, data: base64String });
                      };
                      reader.readAsDataURL(file);
                    }}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => chatFileInputRef.current?.click()}
                    className="stitch-attach-btn"
                    title="Attach diagram snapshot (Gemini 3.1 Vision)"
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
                      <strong style={{ fontSize: '0.92rem' }}>Upload Textbook Snapshot or Diagram</strong>
                      <p style={{ fontSize: '0.76rem', color: 'var(--stitch-text-muted)', margin: '4px 0 0' }}>Supports JPG, PNG (Optics rays, circuits, chemical reactions, geometry proofs)</p>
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
                    placeholder="E.g., Transcribe question, derive formula step-by-step, and explain key principles..."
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
                    <span>Vision Analysis & Step-by-Step Solution</span>
                  </div>
                  <div className="stitch-result-body">
                    <GeminiMarkdownRenderer text={visionResult} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: LIVE TRANSLATOR (SARVAM AI + GEMINI FALLBACK) ================= */}
          {activeMode === 'translate' && (
            <div className="stitch-translate-view">
              <div className="stitch-translate-grid">
                <div className="stitch-trans-card">
                  <div className="stitch-trans-header">
                    <span className="stitch-section-title">From:</span>
                    <Select
                      size="sm"
                      leftIcon={<Globe size={13} />}
                      value={transSourceLang}
                      onChange={(e) => setTransSourceLang(e.target.value)}
                    >
                      <option value="en">English</option>
                      <option value="as">Assamese (অসমীয়া)</option>
                      <option value="hi">Hindi (हिंदी)</option>
                      <option value="bn">Bengali (বাংলা)</option>
                      <option value="gu">Gujarati (ગુજરાતી)</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                      <option value="te">Telugu (తెలుగు)</option>
                    </Select>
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
                        <span>Translating via Sarvam AI...</span>
                      </>
                    ) : (
                      <>
                        <Languages size={15} />
                        <span>Translate (Sarvam AI / Gemini Fallback)</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="stitch-trans-card">
                  <div className="stitch-trans-header">
                    <span className="stitch-section-title">To:</span>
                    <Select
                      size="sm"
                      leftIcon={<Globe size={13} />}
                      value={transTargetLang}
                      onChange={(e) => setTransTargetLang(e.target.value)}
                    >
                      <option value="as">Assamese (অসমীয়া)</option>
                      <option value="en">English</option>
                      <option value="hi">Hindi (हिंदी)</option>
                      <option value="bn">Bengali (বাংলা)</option>
                      <option value="gu">Gujarati (ગુજરાતી)</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                      <option value="te">Telugu (తెలుగు)</option>
                    </Select>
                  </div>

                  <div className="stitch-trans-output">
                    {translatedResult ? (
                      <div>
                        <div className="inline-flex items-center gap-1.5" style={{ fontSize: '0.72rem', color: 'var(--stitch-primary)', fontWeight: 700, marginBottom: '0.4rem' }}>
                          <Zap size={11} className="shrink-0" />
                          <span>Engine: {translationEngine}</span>
                        </div>
                        <GeminiMarkdownRenderer text={translatedResult} />
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--stitch-text-muted)', fontSize: '0.82rem' }}>
                        Live neural translation will appear here preserving LaTeX equations and scientific terminology.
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
                  <strong style={{ fontSize: '1rem' }}>{quizData?.quizTitle || `${selectedBoard} Class ${selectedClass} ${currentChapter?.title} Assessment`}</strong>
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
                  <strong>Generating syllabus MCQs with Gemini 3.7 Flash...</strong>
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
                            <strong className="inline-flex items-center gap-1">
                              {isCorrect ? <Check size={14} className="text-emerald-500 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
                              <span>{isCorrect ? 'Correct Answer' : 'Concept Review'}:</span>
                            </strong> {q.explanation}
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
                <label className="stitch-section-title">Weak Areas / Challenging Topics:</label>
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
                    placeholder="Target Score (e.g. 90%+)"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      setGapLoading(true);
                      try {
                        const res = await analyzeSkillGap({
                          curriculumContext: { board: selectedBoard, classLevel: selectedClass, subject: selectedSubject },
                          weaknesses: weaknessInput,
                          targetScore: targetScoreInput,
                          language: selectedLanguage,
                          apiKey: apiKey || null
                        });
                        setGapPlanResult(res.text);
                      } catch (e) {
                        setGapPlanResult(`Error: ${e.message}`);
                      } finally {
                        setGapLoading(false);
                      }
                    }}
                    disabled={gapLoading}
                    className="stitch-btn-primary"
                  >
                    {gapLoading ? <RefreshCw size={15} className="stitch-spin" /> : <Sparkles size={15} />}
                    <span>Generate 4-Week Study Roadmap</span>
                  </button>
                </div>
              </div>

              {gapPlanResult && (
                <div className="stitch-result-card">
                  <div className="stitch-result-header">
                    <TrendingUp size={17} />
                    <span>Personalized 4-Week Study Roadmap</span>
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
                  onClick={async () => {
                    setHwLoading(true);
                    try {
                      const res = await solveHomeworkStep({
                        problemStatement: homeworkProblem,
                        curriculumContext: { board: selectedBoard, classLevel: selectedClass, subject: selectedSubject },
                        language: selectedLanguage,
                        apiKey: apiKey || null
                      });
                      setHomeworkResult(res.text);
                    } catch (e) {
                      setHomeworkResult(`Error: ${e.message}`);
                    } finally {
                      setHwLoading(false);
                    }
                  }}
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
                    <Select
                      fullWidth
                      size="md"
                      leftIcon={<FileText size={14} />}
                      value={teacherTaskType}
                      onChange={(e) => setTeacherTaskType(e.target.value)}
                    >
                      <option value="lesson_plan">45-Min Socratic Lesson Plan</option>
                      <option value="rubric">NEP 2020 Assessment Rubric</option>
                      <option value="worksheet">Bilingual Worksheet with Solutions</option>
                      <option value="glossary">Assamese-English Science Glossary</option>
                    </Select>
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
                    onClick={async () => {
                      setTeacherLoading(true);
                      try {
                        const res = await generateTeacherStudioContent({
                          taskType: teacherTaskType,
                          curriculumContext: { board: selectedBoard, classLevel: selectedClass, subject: selectedSubject },
                          chapter: currentChapter,
                          customInstructions: teacherInstructions,
                          language: selectedLanguage,
                          apiKey: apiKey || null
                        });
                        setTeacherResult(res.text);
                      } catch (e) {
                        setTeacherResult(`Error: ${e.message}`);
                      } finally {
                        setTeacherLoading(false);
                      }
                    }}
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
        )}

        {/* ================= RIGHT PANEL: INTERACTIVE CANVAS STUDIO (SMARTBOARD, SLIDES, PDF) ================= */}
        {(isRightCanvasOpen || isStudioMaximized) && (
          <aside className={`stitch-right-panel ${isStudioMaximized ? 'studio-maximized-panel' : ''}`} aria-label="Dynamic Reasoning Studio">
            <div className="stitch-canvas-scroll" style={{ padding: isStudioMaximized ? 0 : '0.85rem' }}>
              <InteractiveCanvasStudio
                responseContent={canvasContent || chatMessages[chatMessages.length - 1]?.text || ''}
                plannerData={plannerData}
                isPlanningVisual={isPlanningVisual || isPreparingClassroom}
                chapter={currentChapter}
                subject={selectedSubject}
                classLevel={selectedClass}
                board={selectedBoard}
                selectedTopic={selectedTopic}
                onSelectTopic={(t) => handlePrepareSmartClassroom(t, currentChapter)}
                isStudioMaximized={isStudioMaximized}
                onSwitchToChat={() => setIsStudioMaximized(false)}
                initialMode={canvasStudioMode}
                canvasWidthMode={canvasWidthMode}
                onSetCanvasWidthMode={setCanvasWidthMode}
                onOpenFullscreen={handleOpenBoardFullscreenNewTab}
                isStandaloneFullscreen={isFullscreenParam}
                onClose={() => {
                  setIsRightCanvasOpen(false);
                  setIsStudioMaximized(false);
                }}
              />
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
          <span>Syllabus: <strong>{selectedBoard} Class {selectedClass} ({selectedSubject})</strong></span>
        </div>

        <div className="stitch-dock-item" style={{ marginLeft: 'auto' }}>
          <span>Press <span className="stitch-dock-kbd">Enter</span> to send • Click <span className="stitch-dock-kbd">Visual Learning</span> for SmartBoard visuals & Slides</span>
        </div>
      </footer>

      {/* --- SYLLABUS & FILTER POPUP MODAL --- */}
      {showFilterModal && (
        <div className="stitch-modal-overlay" onClick={() => setShowFilterModal(false)}>
          <div className="stitch-modal-card" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
            <div className="stitch-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sliders size={18} style={{ color: 'var(--stitch-primary)' }} />
                <h3>Select Grade, Board & Subject</h3>
              </div>
              <button type="button" onClick={() => setShowFilterModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stitch-text-muted)' }}>
                <XCircle size={20} />
              </button>
            </div>

            <div className="stitch-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* 1. Board Selector with Tavily Search Trigger */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span className="stitch-section-title" style={{ margin: 0 }}>1. Education Board</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFilterModal(false);
                      setShowBoardDiscoveryModal(true);
                    }}
                    className="stitch-curriculum-discover-btn"
                  >
                    <Search size={11} />
                    <span>Search with Tavily</span>
                  </button>
                </div>
                <div className="stitch-grid-2" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                  {allBoardsList.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setSelectedBoard(b.id);
                        setSelectedChapterIndex(0);
                      }}
                      className={`stitch-choice-btn ${selectedBoard === b.id ? 'active' : ''}`}
                    >
                      <span>{b.name}</span>
                      <small style={{ opacity: 0.7, fontSize: '0.68rem', display: 'block' }}>{b.region || b.category}</small>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Class */}
              <div>
                <span className="stitch-section-title">2. Class / Grade</span>
                <div className="stitch-grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(65px, 1fr))', gap: '0.4rem' }}>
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
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Subject */}
              <div>
                <span className="stitch-section-title">3. Subject</span>
                <div className="stitch-grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.4rem' }}>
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
            </div>

            <div className="stitch-modal-footer">
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="stitch-btn-primary"
                style={{ height: '38px', width: '100%' }}
              >
                Apply Syllabus Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TAVILY EDUCATION BOARDS DISCOVERY MODAL --- */}
      {showBoardDiscoveryModal && (
        <div className="stitch-modal-overlay" onClick={() => setShowBoardDiscoveryModal(false)}>
          <div className="stitch-modal-card" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="stitch-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Globe2 size={18} style={{ color: 'var(--stitch-primary)' }} />
                <h3>Discover Education Boards (Tavily Search)</h3>
              </div>
              <button type="button" onClick={() => setShowBoardDiscoveryModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stitch-text-muted)' }}>
                <XCircle size={20} />
              </button>
            </div>

            <div className="stitch-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Search Bar */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <div className="stitch-search-input-box" style={{ flex: 1, margin: 0 }}>
                  <Search size={14} style={{ color: 'var(--stitch-text-muted)' }} />
                  <input
                    type="text"
                    value={boardDiscoveryQuery}
                    onChange={(e) => setBoardDiscoveryQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearchBoardsTavily();
                    }}
                    placeholder="e.g., Assam boards, Maharashtra board, CBSE, ICSE, Cambridge..."
                    className="stitch-search-field"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSearchBoardsTavily()}
                  disabled={isSearchingBoards}
                  className="stitch-btn-primary"
                  style={{ padding: '0 0.9rem', height: '34px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                >
                  {isSearchingBoards ? <RefreshCw size={13} className="stitch-spin" /> : <Search size={13} />}
                  <span>{isSearchingBoards ? 'Searching...' : 'Search Boards'}</span>
                </button>
              </div>

              {/* Category Filter Pills */}
              <div className="stitch-category-pills">
                {['All', 'Central', 'State', 'International'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBoardCategoryTab(cat)}
                    className={`stitch-category-pill ${boardCategoryTab === cat ? 'active' : ''}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Boards Grid */}
              <div className="stitch-board-results-grid">
                {allBoardsList
                  .filter((b) => {
                    if (boardCategoryTab === 'All') return true;
                    if (boardCategoryTab === 'Central') return b.category === 'Central' || b.region === 'National';
                    if (boardCategoryTab === 'State') return b.category === 'State' || b.region !== 'National' && b.region !== 'International';
                    if (boardCategoryTab === 'International') return b.category === 'International' || b.region === 'International';
                    return true;
                  })
                  .filter((b) => {
                    if (!boardDiscoveryQuery.trim()) return true;
                    const q = boardDiscoveryQuery.toLowerCase();
                    return (
                      b.name.toLowerCase().includes(q) ||
                      b.id.toLowerCase().includes(q) ||
                      (b.region && b.region.toLowerCase().includes(q)) ||
                      (b.description && b.description.toLowerCase().includes(q))
                    );
                  })
                  .map((b) => (
                    <div
                      key={b.id}
                      onClick={() => {
                        setSelectedBoard(b.id);
                        setSelectedChapterIndex(0);
                        setShowBoardDiscoveryModal(false);
                      }}
                      className={`stitch-board-card ${selectedBoard === b.id ? 'active' : ''}`}
                    >
                      <div className="stitch-board-card-top">
                        <span className="stitch-board-id-badge">{b.id}</span>
                        <span className="stitch-board-region-badge">{b.region || b.category || 'Board'}</span>
                      </div>
                      <div className="stitch-board-card-name">{b.name}</div>
                      {b.description && <div className="stitch-board-card-desc">{b.description}</div>}
                    </div>
                  ))}
              </div>
            </div>

            <div className="stitch-modal-footer" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.74rem', color: 'var(--stitch-text-muted)' }}>
                Showing {allBoardsList.length} recognized school education boards
              </span>
              <button
                type="button"
                onClick={() => setShowBoardDiscoveryModal(false)}
                className="stitch-tool-btn"
                style={{ height: '30px', fontSize: '0.76rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODEL SETTINGS MODAL --- */}
      {showSettingsModal && (
        <div className="stitch-modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="stitch-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="stitch-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sliders size={18} style={{ color: 'var(--stitch-primary)' }} />
                <h3>VidyAI AI Model & API Configuration</h3>
              </div>
              <button type="button" onClick={() => setShowSettingsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--stitch-text-muted)' }}>
                <XCircle size={20} />
              </button>
            </div>

            <div className="stitch-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="stitch-section-title" style={{ display: 'block', marginBottom: '0.4rem' }}>Primary Reasoning Engine:</label>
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
            </div>

            <div className="stitch-modal-footer">
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('vidyai_gemini_key', apiKey);
                  setShowSettingsModal(false);
                }}
                className="stitch-btn-primary"
              >
                Save & Apply Settings
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

