import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  Award,
  CheckCircle2,
  Tv,
  Volume2,
  FileDown,
  Maximize2,
  Check,
  Send,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Atom,
  Calculator,
  Globe2,
  Cpu,
  Layers,
  BrainCircuit,
  GraduationCap,
  Users,
  Clock,
  BarChart3,
  Lightbulb,
  ExternalLink,
  Sliders,
  FileText,
  Presentation,
  Play,
  RotateCcw
} from 'lucide-react';

export default function LearningJourneyView({
  selectedBoard,
  setSelectedBoard,
  selectedClass,
  setSelectedClass,
  selectedSubject,
  setSelectedSubject,
  selectedChapterIndex,
  setSelectedChapterIndex,
  selectedLanguage,
  setSelectedLanguage,
  currentChapter,
  chaptersList,
  onLaunchSmartboard,
  onLaunchQuiz,
  onLaunchTutorWithPrompt,
  onOpenBoardModal,
  isAiLoading
}) {
  // Local state for Slide preview navigation in Student View
  const [activeSlide, setActiveSlide] = useState(1);
  const totalSlides = 6;
  const [activeSubtopicIndex, setActiveSubtopicIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [aiQuestionInput, setAiQuestionInput] = useState('');
  const [aiResponseText, setAiResponseText] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [teacherTab, setTeacherTab] = useState('prepare'); // 'prepare' | 'notes' | 'worksheets' | 'quiz' | 'slides'
  const [teacherSelectedTopic, setTeacherSelectedTopic] = useState('2.1 What are nutrients?');
  const [isGeneratingTeacherContent, setIsGeneratingTeacherContent] = useState(false);
  const [teacherGeneratedNotice, setTeacherGeneratedNotice] = useState(false);

  // Available classes
  const classes = ['6', '7', '8', '9', '10', '11', '12'];

  // Available subjects
  const subjects = [
    { id: 'Science', label: 'Science', icon: Atom, bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800/60' },
    { id: 'Mathematics', label: 'Mathematics', icon: Calculator, bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800/60' },
    { id: 'English', label: 'English', icon: BookOpen, bg: 'bg-pink-50 dark:bg-pink-950/40', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-200 dark:border-pink-800/60' },
    { id: 'Social', label: 'Social Science', icon: Globe2, bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800/60' },
  ];

  // Default subtopics for Chapter 2
  const subtopics = useMemo(() => {
    if (currentChapter?.subtopics && currentChapter.subtopics.length > 0) {
      return currentChapter.subtopics.map((s, idx) => ({
        id: `${currentChapter.number || 2}.${idx + 1}`,
        title: s
      }));
    }
    return [
      { id: '2.1', title: 'What are nutrients?' },
      { id: '2.2', title: 'Carbohydrates' },
      { id: '2.3', title: 'Proteins' },
      { id: '2.4', title: 'Fats' },
      { id: '2.5', title: 'Vitamins and minerals' },
      { id: '2.6', title: 'Balanced diet' },
    ];
  }, [currentChapter]);

  // Handle Question submit to AI Teacher
  const handleAskQuestion = (promptText) => {
    const query = promptText || aiQuestionInput;
    if (!query.trim()) return;
    setAiQuestionInput(query);
    setAiResponseText(`Thinking: Answering your question regarding "${query}" in simple terms...`);
    if (onLaunchTutorWithPrompt) {
      onLaunchTutorWithPrompt(query);
    }
  };

  // Handle speech narration
  const handleToggleAudio = () => {
    if ('speechSynthesis' in window) {
      if (isPlayingAudio) {
        window.speechSynthesis.cancel();
        setIsPlayingAudio(false);
      } else {
        const textToRead = `Chapter ${currentChapter?.number || 2}: ${currentChapter?.title || 'Components of Food'}. Nutrients are substances in food that our body needs for energy, growth, repair and good health. Carbohydrates give energy. Proteins help in growth and repair. Fats provide energy. Vitamins and minerals keep us healthy.`;
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.rate = 0.95;
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);
        setIsPlayingAudio(true);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // Mock teacher generator
  const handleGenerateTeacherLesson = () => {
    setIsGeneratingTeacherContent(true);
    setTimeout(() => {
      setIsGeneratingTeacherContent(false);
      setTeacherGeneratedNotice(true);
      setTimeout(() => setTeacherGeneratedNotice(false), 4000);
    }, 1200);
  };

  return (
    <div className="learning-journey-wrapper w-full max-w-[1520px] mx-auto px-3 sm:px-6 py-6 space-y-10">
      
      {/* ================= 1. BRAND HERO HEADER ================= */}
      <div className="journey-hero relative rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 sm:p-8 text-white shadow-xl overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold tracking-wide uppercase">
              <Sparkles size={14} className="text-amber-300" />
              <span>eSkillVeda AI School • Learn Today. Grow Tomorrow.</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Smart Learning for Every Student <br className="hidden sm:inline" />
              <span className="text-emerald-200">Easier Teaching for Every Teacher</span>
            </h1>

            <p className="text-sm sm:text-base text-emerald-100/90 font-medium max-w-2xl">
              Curriculum-aligned • Multilingual • AI-powered • Simple to use
            </p>
          </div>

          {/* Floating Badges */}
          <div className="flex flex-row lg:flex-col gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg flex items-center gap-2 transform hover:scale-105 transition-transform">
              <span className="text-base">⭐</span>
              <span>Same syllabus • Easier explanations • Better learning</span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/95 text-slate-900 font-bold text-xs sm:text-sm shadow-lg flex items-center gap-2 transform hover:scale-105 transition-transform">
              <Globe2 size={16} className="text-emerald-600" />
              <span>In my language at my pace</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 2. SECTION 1: STUDENT JOURNEY (FOR LEARNERS) ================= */}
      <section className="journey-stepper-section bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <GraduationCap size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Student Journey (for Learners)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Just a few clicks to start learning. No AI knowledge needed!
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            Active: Class {selectedClass} • {selectedSubject} ({selectedBoard})
          </div>
        </div>

        {/* 5-Step Connected Flow Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-3 relative">

          {/* STEP 1: CHOOSE CLASS */}
          <div className="step-card bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">1</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Choose Your Class</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Which class are you in?</p>
              
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {classes.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedClass(c)}
                    className={`py-1.5 px-2 text-xs font-bold rounded-lg transition-all ${
                      selectedClass === c
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Class {c}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-blue-600 dark:text-blue-400 font-semibold">
              <span>Selected: Class {selectedClass}</span>
              <Check size={14} />
            </div>
          </div>

          {/* STEP 2: SELECT BOARD & LANGUAGE */}
          <div className="step-card bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center">2</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Select Board & Language</span>
              </div>

              {/* Education Board */}
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Your education board</p>
                <div className="flex flex-wrap gap-1.5">
                  {['CBSE', 'SEBA', 'Other'].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => {
                        if (b === 'Other') {
                          if (onOpenBoardModal) onOpenBoardModal();
                        } else {
                          setSelectedBoard(b);
                        }
                      }}
                      className={`py-1 px-2.5 text-xs font-semibold rounded-lg transition-all ${
                        selectedBoard === b || (b === 'Other' && selectedBoard !== 'CBSE' && selectedBoard !== 'SEBA')
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {b === 'SEBA' ? 'SEBA (Assam)' : b === 'Other' ? 'Other Boards' : b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div className="space-y-1.5 pt-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Choose language for learning</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'en', label: 'English' },
                    { id: 'as', label: 'অসমীয়া' },
                    { id: 'hi', label: 'हिन्दी' }
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setSelectedLanguage(l.id)}
                      className={`py-1 px-2.5 text-xs font-semibold rounded-lg transition-all ${
                        selectedLanguage === l.id
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-purple-600 dark:text-purple-400 font-semibold">
              <span>{selectedBoard} • {selectedLanguage.toUpperCase()}</span>
              <Check size={14} />
            </div>
          </div>

          {/* STEP 3: PICK A SUBJECT */}
          <div className="step-card bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">3</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Pick a Subject</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Select course subject</p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {subjects.map((s) => {
                  const Icon = s.icon;
                  const isActive = selectedSubject.toLowerCase() === s.id.toLowerCase();
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSubject(s.id)}
                      className={`p-2 rounded-xl flex flex-col items-center justify-center text-center gap-1 transition-all border ${
                        isActive
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-102'
                          : `${s.bg} ${s.border} text-slate-800 dark:text-slate-200 hover:scale-102`
                      }`}
                    >
                      <Icon size={18} className={isActive ? 'text-white' : s.text} />
                      <span className="text-xs font-bold leading-tight">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <span>Selected: {selectedSubject}</span>
              <Check size={14} />
            </div>
          </div>

          {/* STEP 4: EXPLORE CHAPTERS */}
          <div className="step-card bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center">4</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Explore Chapters</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md">
                  Class {selectedClass} • {selectedSubject}
                </span>
                <span className="text-[11px] text-slate-400">{chaptersList?.length || 0} chapters</span>
              </div>

              <div className="space-y-1.5 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
                {(!chaptersList || chaptersList.length === 0) ? (
                  <div className="p-3 text-center rounded-xl bg-slate-100/80 dark:bg-slate-800/60 text-xs text-slate-500">
                    <p className="font-semibold text-slate-600 dark:text-slate-400">No chapters found</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Try selecting another subject or board</p>
                  </div>
                ) : (
                  (chaptersList || []).slice(0, 6).map((ch, idx) => {
                    const isCurrent = idx === selectedChapterIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedChapterIndex(idx)}
                        className={`w-full text-left p-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all ${
                          isCurrent
                            ? 'bg-amber-600 text-white font-bold shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                          isCurrent ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}>
                          {ch.number || idx + 1}
                        </span>
                        <span className="truncate">{ch.title}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-amber-600 dark:text-amber-400 font-semibold">
              <span className="truncate">Ch {currentChapter?.number || 1}: {currentChapter?.title || 'Fundamentals'}</span>
              <Check size={14} />
            </div>
          </div>

          {/* STEP 5: START LEARNING ACTION CARDS */}
          <div className="step-card bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-pink-600 text-white font-bold text-xs flex items-center justify-center">5</span>
                <span className="font-bold text-sm text-slate-900 dark:text-white">Start Learning</span>
              </div>

              {/* 4 Action Options */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="w-full text-left p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-blue-300 group transition-all flex items-center gap-2"
                >
                  <Tv size={15} className="shrink-0 text-blue-600 group-hover:text-white" />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold leading-tight truncate">Watch with Smartboard</p>
                    <p className="text-[10px] text-blue-500/80 dark:text-blue-300/70 group-hover:text-blue-100 truncate">Visual explanation with diagrams</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="w-full text-left p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-600 hover:text-white text-purple-700 dark:text-purple-300 group transition-all flex items-center gap-2"
                >
                  <Volume2 size={15} className={`shrink-0 text-purple-600 group-hover:text-white ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold leading-tight truncate">{isPlayingAudio ? 'Pause Narration' : 'Listen in your language'}</p>
                    <p className="text-[10px] text-purple-500/80 dark:text-purple-300/70 group-hover:text-purple-100 truncate">Audio explanation</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="w-full text-left p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 group transition-all flex items-center gap-2"
                >
                  <FileDown size={15} className="shrink-0 text-emerald-600 group-hover:text-white" />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold leading-tight truncate">Read & Download Notes</p>
                    <p className="text-[10px] text-emerald-500/80 dark:text-emerald-300/70 group-hover:text-emerald-100 truncate">Important points & summary</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onLaunchQuiz}
                  className="w-full text-left p-2 rounded-xl bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-800/60 hover:bg-pink-600 hover:text-white text-pink-700 dark:text-pink-300 group transition-all flex items-center gap-2"
                >
                  <CheckCircle2 size={15} className="shrink-0 text-pink-600 group-hover:text-white" />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold leading-tight truncate">Practice & Quiz</p>
                    <p className="text-[10px] text-pink-500/80 dark:text-pink-300/70 group-hover:text-pink-100 truncate">Check your understanding</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-[11px] text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/30 p-2 rounded-xl">
              <Lightbulb size={13} className="shrink-0 text-amber-500" />
              <span>Ask anything in simple language!</span>
            </div>
          </div>

        </div>
      </section>

      {/* ================= 3. SECTION 2: LEARNING INTERFACE (STUDENT VIEW) ================= */}
      <section className="student-view-section bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <BookOpen size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Learning Interface (Student View) – Simple, Visual and Interactive
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Classroom-style slides with live AI tutor and downloadable study notes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLaunchSmartboard}
              className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Maximize2 size={13} />
              <span>Full Screen Classroom Mode</span>
            </button>
          </div>
        </div>

        {/* 3-Column Student View Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Mini-Nav: Subtopics */}
          <div className="lg:col-span-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-700/60">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                  eV
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">eSkillVeda AI School</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Interactive Student Deck</p>
                </div>
              </div>

              {/* Navigation list */}
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                  Chapter {currentChapter?.number || 2}: {currentChapter?.title || 'Components of Food'}
                </p>
                {subtopics.map((sub, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveSubtopicIndex(idx);
                      setActiveSlide(idx + 1);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-all ${
                      activeSubtopicIndex === idx
                        ? 'bg-blue-600 text-white font-bold shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    <span>{sub.id} {sub.title}</span>
                    {activeSubtopicIndex === idx && <ChevronRight size={14} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                <span>Progress: {Math.round(((activeSubtopicIndex + 1) / subtopics.length) * 100)}%</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{activeSubtopicIndex + 1}/{subtopics.length} Done</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${((activeSubtopicIndex + 1) / subtopics.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center Main Stage: Smartboard Lesson Slide Player */}
          <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl flex flex-col justify-between min-h-[460px] relative overflow-hidden">
            {/* Header Breadcrumbs & Controls */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 text-xs">
              <div className="flex items-center gap-1.5 text-slate-300 font-semibold truncate">
                <span className="text-emerald-400">Class {selectedClass}</span> ›
                <span>{selectedSubject}</span> ›
                <span>Ch {currentChapter?.number || 2}</span> ›
                <span className="text-white font-bold truncate">2.1 What are nutrients?</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className={`p-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 transition-colors ${isPlayingAudio ? 'text-amber-400 bg-amber-950/30' : 'text-slate-300'}`}
                  title="Listen to lesson audio"
                >
                  <Volume2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
                  title="Expand to Full Smartboard"
                >
                  <Maximize2 size={14} />
                </button>
              </div>
            </div>

            {/* Slide Body */}
            <div className="my-auto py-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
                  Smartboard Lesson
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  Slide {activeSlide} of {totalSlides}
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  What are Nutrients?
                </h3>
                <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-xl">
                  Nutrients are substances in food that our body needs for energy, growth, repair and good health.
                </p>
              </div>

              {/* Visual 4-Pill Food Diagram Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 space-y-1">
                  <div className="text-lg">🍞</div>
                  <h5 className="font-bold text-xs text-amber-300">Carbohydrates</h5>
                  <p className="text-[11px] text-amber-100/80">Give energy</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-200 space-y-1">
                  <div className="text-lg">🥛</div>
                  <h5 className="font-bold text-xs text-red-300">Proteins</h5>
                  <p className="text-[11px] text-red-100/80">Help in growth & repair</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-200 space-y-1">
                  <div className="text-lg">🥑</div>
                  <h5 className="font-bold text-xs text-orange-300">Fats</h5>
                  <p className="text-[11px] text-orange-100/80">Provide energy</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 space-y-1">
                  <div className="text-lg">🥗</div>
                  <h5 className="font-bold text-xs text-emerald-300">Vitamins & Minerals</h5>
                  <p className="text-[11px] text-emerald-100/80">Keep us healthy</p>
                </div>
              </div>
            </div>

            {/* Slide Navigation Controls */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => Math.max(1, prev - 1))}
                  disabled={activeSlide === 1}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-bold text-slate-300">
                  {activeSlide} / {totalSlides}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => Math.min(totalSlides, prev + 1))}
                  disabled={activeSlide === totalSlides}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all rounded-full"
                  style={{ width: `${(activeSlide / totalSlides) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: AI Teacher & Learning Tools */}
          <div className="lg:col-span-3 space-y-4 flex flex-col justify-between">
            {/* AI Teacher Q&A Box */}
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                  <BrainCircuit size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">AI Teacher</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Ask questions in simple words</p>
                </div>
              </div>

              {/* Prompt Input */}
              <div className="relative">
                <input
                  type="text"
                  value={aiQuestionInput}
                  onChange={(e) => setAiQuestionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                  placeholder="Ask your question in simple words..."
                  className="w-full text-xs p-2.5 pr-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => handleAskQuestion()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-700"
                >
                  <Send size={14} />
                </button>
              </div>

              {/* Suggested Quick Prompts */}
              <div className="space-y-1 pt-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suggested Questions</p>
                {[
                  'Why do we need proteins?',
                  'Explain in Assamese',
                  'Give an example',
                  'Make it even simpler'
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAskQuestion(prompt)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-1.5"
                  >
                    <Check size={12} className="text-emerald-500 shrink-0" />
                    <span className="truncate">{prompt}</span>
                  </button>
                ))}
              </div>

              {/* Response feedback */}
              {aiResponseText && (
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-xs text-blue-800 dark:text-blue-200 animate-in fade-in">
                  {aiResponseText}
                </div>
              )}

              {/* Error State Alert */}
              {errorMessage && (
                <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-center justify-between animate-in fade-in">
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="text-[10px] font-bold text-red-600 underline ml-2 shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* Learning Tools Quick Grid */}
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Award size={14} className="text-amber-500" />
                <span>Learning Tools</span>
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-center flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <FileText size={18} className="text-orange-500" />
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Notes (PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-center flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <Volume2 size={18} className="text-purple-500" />
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Listen Audio</span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-center flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <Maximize2 size={18} className="text-blue-500" />
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Full Screen</span>
                </button>

                <button
                  type="button"
                  onClick={onLaunchQuiz}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-center flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Practice Quiz</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= 4. SECTION 3: TEACHER TOOLS (PLAN, PREPARE AND TEACH) ================= */}
      <section className="teacher-tools-section bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Presentation size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Teacher Tools – Plan, Prepare and Teach Easily</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">No AI Expertise Needed</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Save time • Focus on students • Teach better
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 flex items-center gap-1.5">
            <Clock size={14} />
            <span>Generate slides in 10 seconds</span>
          </div>
        </div>

        {/* 2-Column Teacher Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Generator Panel */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-5">
            {/* Teacher action tabs */}
            <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-200 dark:border-slate-700/60">
              {[
                { id: 'prepare', label: 'Prepare Lessons' },
                { id: 'notes', label: 'Generate Notes' },
                { id: 'worksheets', label: 'Create Worksheets' },
                { id: 'quiz', label: 'Make Quiz' },
                { id: 'slides', label: 'Convert to Slides' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTeacherTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    teacherTab === tab.id
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Selectors grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  {classes.map((c) => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Chapter & Topic</label>
                <select
                  value={teacherSelectedTopic}
                  onChange={(e) => setTeacherSelectedTopic(e.target.value)}
                  className="w-full text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  {subtopics.map((s) => (
                    <option key={s.id} value={`${s.id} ${s.title}`}>
                      Ch {currentChapter?.number || 2}: {s.id} {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Generate Action Button */}
            <div>
              <button
                type="button"
                onClick={handleGenerateTeacherLesson}
                disabled={isGeneratingTeacherContent}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 transform hover:scale-[1.01]"
              >
                <Sparkles size={16} className={isGeneratingTeacherContent ? 'animate-spin' : ''} />
                <span>{isGeneratingTeacherContent ? 'Crafting Beautiful Lesson...' : 'Generate Lesson with AI'}</span>
              </button>
              {teacherGeneratedNotice && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold text-center mt-2 animate-in fade-in">
                  ✓ Lesson generated successfully! Ready to use in classroom.
                </p>
              )}
            </div>

            {/* Checklist of what AI produces */}
            <div className="space-y-2 pt-2">
              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">AI will create for you:</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                {[
                  'Beautiful slides (editable)',
                  'Simple and clear explanation',
                  'Diagrams and illustrations',
                  'Notes for students (PDF)',
                  'Worksheet and questions',
                  'Quiz with answer key',
                  'Content in your selected language'
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <Check size={14} className="text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Slide Preview & Classroom Readiness */}
          <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
            {/* Slide Preview Deck */}
            <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                <span className="font-bold text-emerald-400">Generated Lesson Deck</span>
                <span className="text-slate-400">Class 6 • Science</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 text-center space-y-2">
                <h4 className="text-base font-extrabold text-white">Nutrients in Our Food</h4>
                <div className="flex items-center justify-center gap-2 text-2xl py-1">
                  <span>🍞</span>
                  <span>🥛</span>
                  <span>🥗</span>
                  <span>🥑</span>
                </div>
                <p className="text-xs text-slate-300">Slide 1 of 8: Energy-giving & body-building foods</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
                >
                  Edit Deck
                </button>
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={onLaunchSmartboard}
                  className="py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors"
                >
                  Use in Class
                </button>
              </div>
            </div>

            {/* Student Progress Tracker mini-table */}
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Users size={14} className="text-blue-500" />
                  <span>Track Student Progress</span>
                </h4>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Live Telemetry</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold">
                      <th className="pb-1">Student</th>
                      <th className="pb-1">Completed</th>
                      <th className="pb-1">Quiz</th>
                      <th className="pb-1">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    <tr>
                      <td className="py-1.5 font-bold">Riya</td>
                      <td className="py-1.5">8 lessons</td>
                      <td className="py-1.5 text-emerald-600 font-bold">92%</td>
                      <td className="py-1.5">2h 15m</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-bold">Arjun</td>
                      <td className="py-1.5">6 lessons</td>
                      <td className="py-1.5 text-blue-600 font-bold">80%</td>
                      <td className="py-1.5">1h 40m</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-bold">Pallavi</td>
                      <td className="py-1.5">7 lessons</td>
                      <td className="py-1.5 text-emerald-600 font-bold">88%</td>
                      <td className="py-1.5">1h 55m</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 italic">
                "I can see how my students are doing in real-time!"
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================= 5. SECTION 4: BEHIND THE SCENES - AI AGENTS WORKING TOGETHER ================= */}
      <section className="agents-pipeline-section bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-indigo-900/50 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-indigo-900/60">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
              <BrainCircuit size={13} />
              <span>Multi-Agent Autonomous Pipeline</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white">
              Behind the Scenes – AI Agents Working Together
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/80">
              You don't need to manage this — each agent coordinates autonomously to deliver seamless learning
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-white border border-white/10">
            Tri-Agent Core Architecture
          </div>
        </div>

        {/* 7-Stage Flowchart Pipeline */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { step: '1', title: 'Your Request', desc: 'Student or Teacher selects a topic', icon: '👤', color: 'border-blue-500/40 bg-blue-950/40 text-blue-300' },
            { step: '2', title: 'Curriculum Agent', desc: 'Fetches correct syllabus & topics', icon: '📚', color: 'border-purple-500/40 bg-purple-950/40 text-purple-300' },
            { step: '3', title: 'Content Agent', desc: 'Creates explanations, examples & slides', icon: '💡', color: 'border-amber-500/40 bg-amber-950/40 text-amber-300' },
            { step: '4', title: 'Language Agent', desc: 'Converts to language & creates audio', icon: '🌐', color: 'border-pink-500/40 bg-pink-950/40 text-pink-300' },
            { step: '5', title: 'Notes Agent', desc: 'Generates notes, worksheets & summary', icon: '📄', color: 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300' },
            { step: '6', title: 'Quiz Agent', desc: 'Creates questions & checks answers', icon: '✍️', color: 'border-cyan-500/40 bg-cyan-950/40 text-cyan-300' },
            { step: '7', title: 'Complete Package', desc: 'Ready for classroom or home study', icon: '🎁', color: 'border-teal-500/40 bg-teal-950/40 text-teal-300' }
          ].map((agent, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border ${agent.color} flex flex-col justify-between space-y-2 hover:scale-105 transition-transform`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">{agent.icon}</span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-white/10">#{agent.step}</span>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold leading-tight">{agent.title}</h4>
                <p className="text-[10px] opacity-80 leading-relaxed">{agent.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
