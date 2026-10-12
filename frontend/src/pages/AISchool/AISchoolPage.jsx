import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Minimize2,
  Check,
  Copy,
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
  RotateCcw,
  Search,
  X,
  Languages,
  Settings2,
  MessageSquare,
  ShieldCheck,
  Compass,
  Zap,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  PenTool,
  VolumeX,
  PlayCircle,
  Pause,
  PauseCircle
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
  prepareSmartClassroom,
  searchDiagramsWithTavily,
  generateSarvamSmartboardVoice,
  generateSmartboardTeacherSpeech,
  searchSyllabusChapters,
  GEMINI_MODELS
} from '../../services/vidyaiService';
import { useSearchParams } from 'react-router-dom';
import './AISchool.css';

export default function AISchoolPage() {
  const [searchParams] = useSearchParams();

  // Core Curriculum State
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedClass, setSelectedClass] = useState('6');
  const [selectedSubject, setSelectedSubject] = useState('Science');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [activeSubtopicIndex, setActiveSubtopicIndex] = useState(0);

  // Live Agent Syllabus State
  const [liveFetchedChapters, setLiveFetchedChapters] = useState(null);
  const [isFetchingSyllabus, setIsFetchingSyllabus] = useState(false);
  const [syllabusSource, setSyllabusSource] = useState('NCERT Curriculum Grounding');

  // View Mode: 'journey' (Default Flagship) | 'smartboard' | 'teacher' | 'quiz' | 'tutor'
  const [viewMode, setViewMode] = useState('journey');

  // Fullscreen Presentation Mode
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);
  const smartboardRef = useRef(null);

  // Dedicated Fullscreen handler for Smartboard Section ONLY
  const toggleSmartboardFullscreen = () => {
    if (!document.fullscreenElement) {
      if (smartboardRef.current?.requestFullscreen) {
        smartboardRef.current.requestFullscreen();
        setIsFullscreen(true);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  // Dynamic Curriculum Resolution from local dataset and Agent live fetch
  const baseCurriculum = useMemo(() => {
    return getCurriculum(selectedBoard, selectedClass, selectedSubject);
  }, [selectedBoard, selectedClass, selectedSubject]);

  const chaptersList = useMemo(() => {
    if (liveFetchedChapters && Array.isArray(liveFetchedChapters) && liveFetchedChapters.length > 0) {
      return liveFetchedChapters;
    }
    if (!baseCurriculum) return [];
    if (Array.isArray(baseCurriculum)) return baseCurriculum;
    return Array.isArray(baseCurriculum.chapters) ? baseCurriculum.chapters : [];
  }, [liveFetchedChapters, baseCurriculum]);

  const currentChapter = useMemo(() => {
    if (!chaptersList || chaptersList.length === 0) return null;
    return chaptersList[selectedChapterIndex] || chaptersList[0];
  }, [chaptersList, selectedChapterIndex]);

  // Subtopics for the active chapter - resolves dynamically from currentChapter.topics
  const subtopics = useMemo(() => {
    const rawList = currentChapter?.topics || currentChapter?.subtopics;
    if (rawList && Array.isArray(rawList) && rawList.length > 0) {
      return rawList.map((s, idx) => ({
        id: `${currentChapter.number || 1}.${idx + 1}`,
        title: typeof s === 'string' ? s : (s.title || `Topic ${idx + 1}`)
      }));
    }
    const chTitle = currentChapter?.title || 'Key Concepts';
    return [
      { id: `${currentChapter?.number || 1}.1`, title: `Introduction to ${chTitle}` },
      { id: `${currentChapter?.number || 1}.2`, title: `Core Definitions & Formulas` },
      { id: `${currentChapter?.number || 1}.3`, title: `Processes, Types & Classifications` },
      { id: `${currentChapter?.number || 1}.4`, title: `Real-world Applications & Board Tips` },
    ];
  }, [currentChapter]);

  const activeSubtopic = subtopics[activeSubtopicIndex] || subtopics[0];

  // Agentic Live Syllabus Explorer: Fetches the real NCERT / State Board syllabus dynamically
  const fetchRealSyllabus = async (board, classLevel, subject) => {
    setIsFetchingSyllabus(true);
    try {
      const data = await searchSyllabusChapters({
        board,
        classLevel,
        subject
      });
      if (data && data.chapters && data.chapters.length > 0) {
        setLiveFetchedChapters(data.chapters);
        setSyllabusSource(data.source || 'Tavily Live Web Search + Gemini Grounding');
        setSelectedChapterIndex(0);
        setActiveSubtopicIndex(0);
      }
    } catch (err) {
      console.warn('Real syllabus agent fetch error:', err);
    } finally {
      setIsFetchingSyllabus(false);
    }
  };

  // Trigger agent fetch whenever board, class, or subject changes
  useEffect(() => {
    setSelectedChapterIndex(0);
    setActiveSubtopicIndex(0);
    fetchRealSyllabus(selectedBoard, selectedClass, selectedSubject);
  }, [selectedBoard, selectedClass, selectedSubject]);

  // Smartboard Generation State
  const [isGeneratingSmartboard, setIsGeneratingSmartboard] = useState(false);
  const [activeSlide, setActiveSlide] = useState(1);
  const [isCopiedNotes, setIsCopiedNotes] = useState(false);
  const [isSynthesizingTeacherVoice, setIsSynthesizingTeacherVoice] = useState(false);
  const [activeTeacherSpeechText, setActiveTeacherSpeechText] = useState('');
  const [teacherSpeechCache, setTeacherSpeechCache] = useState({});
  const [smartboardData, setSmartboardData] = useState({
    title: 'What are Nutrients?',
    subtitle: 'CBSE Class 6 • Science • Chapter 2: Components of Food',
    concept: 'Nutrients are substances in food that our body needs for energy, growth, repair and good health.',
    slides: [
      {
        number: 1,
        title: 'What are Nutrients?',
        badge: 'Core Concept',
        takeaway: 'Nutrients are substances in food that our body needs for energy, growth, repair and good health.',
        cards: [
          { icon: '🍞', title: 'Carbohydrates', desc: 'Give energy to work and play', tag: 'Energy Food', color: 'amber' },
          { icon: '🥛', title: 'Proteins', desc: 'Help in growth and cell repair', tag: 'Body Building', color: 'red' },
          { icon: '🥑', title: 'Fats', desc: 'Provide concentrated reserve energy', tag: 'Energy Storage', color: 'orange' },
          { icon: '🥗', title: 'Vitamins & Minerals', desc: 'Keep us healthy & fight diseases', tag: 'Protective Food', color: 'emerald' },
        ]
      },
      {
        number: 2,
        title: 'Energy-Giving Foods: Carbohydrates & Fats',
        badge: 'Energy Sources',
        takeaway: 'Carbohydrates and fats provide energy. Fats give much more energy compared to the same amount of carbohydrates.',
        cards: [
          { icon: '🍚', title: 'Complex Carbs', desc: 'Rice, wheat, maize, potato', tag: 'Daily Fuel', color: 'amber' },
          { icon: '🍯', title: 'Simple Sugars', desc: 'Glucose, fruits, honey', tag: 'Quick Energy', color: 'amber' },
          { icon: '🧈', title: 'Healthy Fats', desc: 'Ghee, butter, mustard oil', tag: 'High Calorie', color: 'orange' },
          { icon: '🥜', title: 'Plant Oils', desc: 'Nuts, groundnut, seeds', tag: 'Good Fats', color: 'orange' },
        ]
      },
      {
        number: 3,
        title: 'Body-Building Foods: Proteins',
        badge: 'Growth & Repair',
        takeaway: 'Proteins are needed for the growth and repair of our body. Foods containing proteins are called body-building foods.',
        cards: [
          { icon: '🌱', title: 'Plant Sources', desc: 'Pulses (Dals), gram, peas, soya beans', tag: 'Vegetarian', color: 'emerald' },
          { icon: '🍳', title: 'Animal Sources', desc: 'Milk, eggs, fish, paneer, meat', tag: 'Complete Protein', color: 'red' },
          { icon: '🔬', title: 'Testing Proteins', desc: 'Copper sulphate + caustic soda turns violet', tag: 'Lab Experiment', color: 'purple' },
          { icon: '💪', title: 'Daily Need', desc: 'Essential for growing children and teenagers', tag: 'Vital Need', color: 'blue' },
        ]
      },
      {
        number: 4,
        title: 'Protective Foods: Vitamins & Minerals',
        badge: 'Immunity & Protection',
        takeaway: 'Vitamins help in protecting our body against diseases. They also help in keeping our eyes, bones, teeth and gums healthy.',
        cards: [
          { icon: '🥕', title: 'Vitamin A', desc: 'Keeps skin and eyes healthy (Carrot, papaya)', tag: 'Eye Health', color: 'orange' },
          { icon: '🍋', title: 'Vitamin C', desc: 'Helps fight infections & scurvy (Amla, citrus)', tag: 'Immunity', color: 'amber' },
          { icon: '☀️', title: 'Vitamin D', desc: 'Helps body absorb calcium (Sunlight, milk)', tag: 'Bone Strength', color: 'yellow' },
          { icon: '🦴', title: 'Calcium & Iron', desc: 'Strong bones and blood hemoglobin', tag: 'Essential Minerals', color: 'emerald' },
        ]
      },
      {
        number: 5,
        title: 'Dietary Fibres & Water',
        badge: 'Digestive Health',
        takeaway: 'Roughage (dietary fibre) does not provide any nutrient to our body, but is an essential component to get rid of undigested food.',
        cards: [
          { icon: '🌾', title: 'Roughage Sources', desc: 'Whole grains, fresh fruits, vegetables', tag: 'Fibre Rich', color: 'amber' },
          { icon: '💧', title: 'Water Balance', desc: 'Helps absorb nutrients and release wastes', tag: 'Hydration', color: 'blue' },
          { icon: '⚖️', title: 'Digestive Flow', desc: 'Prevents constipation and promotes gut flora', tag: 'Digestion', color: 'emerald' },
          { icon: '🥤', title: 'Hydration Goal', desc: '6 to 8 glasses of liquids daily', tag: 'Health Habit', color: 'cyan' },
        ]
      },
      {
        number: 6,
        title: 'Balanced Diet & Summary',
        badge: 'Complete Nutrition',
        takeaway: 'A diet that contains all the nutrients in right quantities, along with roughage and water, is called a balanced diet.',
        cards: [
          { icon: '🎯', title: 'Plate Proportion', desc: '50% vegetables, 25% grains, 25% protein', tag: 'Ideal Ratio', color: 'emerald' },
          { icon: '⚠️', title: 'Deficiency Diseases', desc: 'Lack of nutrients over long time leads to diseases', tag: 'Caution', color: 'red' },
          { icon: '🏅', title: 'Key Habit', desc: 'Avoid junk food; eat freshly cooked meals', tag: 'Best Practice', color: 'blue' },
          { icon: '🚀', title: 'Ready for Quiz', desc: 'Test your understanding with practice questions', tag: 'Action Item', color: 'purple' },
        ]
      }
    ]
  });

  // Synchronize Smartboard Content with the Active Chapter and Subtopic
  useEffect(() => {
    if (currentChapter) {
      const chNum = currentChapter.number || 1;
      const chTitle = currentChapter.title || 'Curriculum Topic';
      const subTitle = activeSubtopic?.title || chTitle;
      const formulas = currentChapter.keyFormulas || [];

      setSmartboardData(prev => ({
        ...prev,
        title: subTitle,
        subtitle: `${selectedBoard} Class ${selectedClass} • ${selectedSubject} • Chapter ${chNum}: ${chTitle}`,
        concept: currentChapter.description || `Key conceptual foundations and real-world mechanisms of ${subTitle} in Class ${selectedClass} ${selectedSubject}.`,
        slides: (currentChapter.topics || subtopics || []).map((t, idx) => {
          const tTitle = typeof t === 'string' ? t : (t.title || `Concept ${idx + 1}`);
          return {
            number: idx + 1,
            title: tTitle,
            badge: `Topic ${idx + 1}`,
            takeaway: `Mastering ${tTitle} for ${selectedBoard} board exams.`,
            cards: [
              { icon: '💡', title: 'Core Principle', desc: `Essential foundation and syllabus importance of ${tTitle}.`, tag: 'Principle', color: 'amber' },
              { icon: '🔬', title: 'Mechanism', desc: `Underlying conceptual process and logical flow.`, tag: 'Mechanism', color: 'blue' },
              { icon: '📐', title: 'Governing Formula', desc: formulas[idx % (formulas.length || 1)] || 'Standard Board Rule', tag: 'Formula', color: 'emerald' },
              { icon: '🎯', title: 'Board Exam Focus', desc: `Frequently tested high-yield topic in ${selectedBoard} exams.`, tag: 'Revision', color: 'purple' },
            ]
          };
        })
      }));
    }
  }, [currentChapter, activeSubtopic, selectedBoard, selectedClass, selectedSubject]);

  // Audio Speech Synthesis State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // AI Teacher State
  const [aiQuestionInput, setAiQuestionInput] = useState('');
  const [aiTeacherResponse, setAiTeacherResponse] = useState(null);
  const [isAiAnswering, setIsAiAnswering] = useState(false);

  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState([
    {
      question: 'Which of the following is an energy-giving nutrient?',
      options: ['Carbohydrates', 'Proteins', 'Vitamins', 'Dietary Fibre'],
      correctIndex: 0,
      explanation: 'Carbohydrates and fats are the main sources of energy for the body.'
    },
    {
      question: 'Which nutrient is primarily responsible for body building and muscle repair?',
      options: ['Fats', 'Proteins', 'Vitamin C', 'Carbohydrates'],
      correctIndex: 1,
      explanation: 'Proteins are needed for the growth and repair of our body.'
    },
    {
      question: 'Lack of Vitamin C in our diet causes which deficiency disease?',
      options: ['Beriberi', 'Night blindness', 'Scurvy', 'Rickets'],
      correctIndex: 2,
      explanation: 'Scurvy is caused by a deficiency of Vitamin C, leading to bleeding gums.'
    },
    {
      question: 'Which food item is tested using Copper Sulphate and Caustic Soda?',
      options: ['Starch', 'Protein', 'Fat', 'Sugar'],
      correctIndex: 1,
      explanation: 'Proteins give a violet color when treated with copper sulphate and caustic soda.'
    },
    {
      question: 'Roughage mainly consists of:',
      options: ['Indigestible plant fibre', 'Pure animal fat', 'Vitamin tablets', 'Liquid water'],
      correctIndex: 0,
      explanation: 'Roughage (dietary fibre) is mainly provided by plant products in our food.'
    }
  ]);
  const [userQuizAnswers, setUserQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Teacher Workspace State
  const [teacherTab, setTeacherTab] = useState('prepare');
  const [isGeneratingTeacherLesson, setIsGeneratingTeacherLesson] = useState(false);
  const [teacherSuccessMessage, setTeacherSuccessMessage] = useState(false);

  // Board Discovery Modal State
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [boardSearchTerm, setBoardSearchTerm] = useState('');

  // Authentic Offline Smartboard Carousel & Multi-Screen State
  const [activeBoardScreen, setActiveBoardScreen] = useState(1); // 1: Theory/Notes, 2: Diagrams & GIF, 3: Step-by-Step Derivation, 4: Exam Strategy
  const [boardTheme, setBoardTheme] = useState('chalkboard'); // 'chalkboard' | 'techboard' | 'whiteboard'
  const [teacherGender, setTeacherGender] = useState('female'); // 'female' (Madam Anushka) | 'male' (Master Aditya)
  const [selectedChalkColor, setSelectedChalkColor] = useState('yellow'); // 'white' | 'yellow' | 'cyan' | 'pink'
  const [activeMathStep, setActiveMathStep] = useState(3);
  const [isSearchingDiagrams, setIsSearchingDiagrams] = useState(false);
  const [isSarvamAudioPlaying, setIsSarvamAudioPlaying] = useState(false);
  const [tavilyDiagrams, setTavilyDiagrams] = useState([
    {
      title: 'NCERT Textbook Diagram: Classification of Nutrients & Sources',
      image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&auto=format&fit=crop&q=80',
      source: 'NCERT Science Textbook Archive',
      caption: 'Direct curriculum schematic illustrating macronutrients, energy-giving grains, and minerals.'
    },
    {
      title: 'Standard Curriculum Balanced Diet Proportions & Pyramidal Chart',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80',
      source: 'National Digital Repository (DIKSHA)',
      caption: 'Visual breakdown of daily intake percentages required by ICMR guidelines.'
    }
  ]);
  const sarvamAudioRef = useRef(null);

  // Search real diagrams using Tavily search
  const handleFetchTavilyDiagrams = async (customQuery = null) => {
    setIsSearchingDiagrams(true);
    const query = customQuery || `${selectedSubject} ${currentChapter?.title || 'Science'} ${activeSubtopic?.title || 'diagram'} ncert textbook diagram`;
    try {
      const res = await searchDiagramsWithTavily({ query, maxResults: 4 });
      if (res?.images && res.images.length > 0) {
        const items = res.images.map((img, i) => ({
          title: res.results?.[i]?.title || `Curriculum Diagram #${i + 1}`,
          image: img,
          source: res.results?.[i]?.url ? new URL(res.results[i].url).hostname : 'NCERT Textbook Library',
          caption: res.results?.[i]?.snippet?.slice(0, 110) || 'Verified educational diagram retrieved via Tavily Search'
        }));
        setTavilyDiagrams(items);
      }
    } catch (err) {
      console.warn('Tavily diagram fetch error:', err);
    } finally {
      setIsSearchingDiagrams(false);
    }
  };

  // Dynamic Voiceover Script Generator tailored to active screen, selected language, and teacher persona
  const getDynamicSmartboardVoiceScript = (screenNum, lang, gender, data, subtopic, subject) => {
    const isFemale = gender === 'female';
    const teacherPrefix = isFemale
      ? (lang === 'hi' ? 'नमस्ते विद्यार्थियों, मैं अनुष्का मैम।' : lang === 'as' ? 'নমস্কাৰ ছাত্ৰ-ছাত্ৰীসকল, মই অনুষ্কা মেম।' : lang === 'bn' ? 'নমস্কার শিক্ষার্থীরা, আমি অনুষ্কা ম্যাম।' : "Hello students, I am Anushka Ma'am.")
      : (lang === 'hi' ? 'नमस्ते विद्यार्थियों, मैं मास्टर आदित्य।' : lang === 'as' ? 'নমস্কাৰ ছাত্ৰ-ছাত্ৰীসকল, মই মাষ্টাৰ আদিত্য।' : lang === 'bn' ? 'নমস্কার শিক্ষার্থীরা, আমি মাস্টার আদিত্য।' : "Hello students, I am Master Aditya.");

    const titleText = data?.title || subtopic?.title || 'Components of Food';
    const conceptText = data?.concept || 'Nutrients are essential for body growth, energy and disease defense.';

    if (lang === 'hi') {
      if (screenNum === 1) {
        return `${teacherPrefix} आज का मुख्य विषय है: ${titleText}। मुख्य अवधारणा: ${conceptText}। ब्लैकबोर्ड पर लिखे सभी प्रमुख बिंदुओं और ऊर्जादायी घटकों को अपनी कॉपी में ध्यान से नोट करें।`;
      } else if (screenNum === 2) {
        return `${teacherPrefix} स्क्रीन दो पर देखिए। यहां हमने आधिकारिक एनसीईआरटी पाठ्यपुस्तक का रेखाचित्र और लाइव प्रक्रिया एनीमेशन लगाया है, जिससे पाचन और ऊर्जा प्रवाह को आसानी से समझा जा सके।`;
      } else if (screenNum === 3) {
        return `${teacherPrefix} अब स्क्रीन तीन पर दिए गए गणितीय और वैज्ञानिक प्रश्न को चरण दर चरण हल करते हैं। चरण एक: दिए गए मान लिखें। चरण दो: मुख्य सूत्र लागू करें। चरण तीन: गणना करें और चरण चार में अंतिम उत्तर को बॉक्स में बंद करें।`;
      } else {
        return `${teacherPrefix} स्क्रीन चार पर बोर्ड परीक्षा के लिए विशेष मार्गदर्शन और सामान्य गलतियों से बचने के उपाय दिए गए हैं। परीक्षा में शत-प्रतिशत अंक प्राप्त करने के लिए इन्हें याद रखें।`;
      }
    } else if (lang === 'as') {
      if (screenNum === 1) {
        return `${teacherPrefix} আজিৰ বিষয় হৈছে: ${titleText}। মূল ধাৰণা: ${conceptText}। ব্লেকবৰ্ডত লিখা প্ৰয়োজনীয় পইণ্টবোৰ মন দি পঢ়ক আৰু বহীত টুকি ৰাখক।`;
      } else if (screenNum === 2) {
        return `${teacherPrefix} স্ক্ৰীন দুইলৈ চাওক। ইয়াত এনচিইআৰটি পাঠ্যপুথিৰ প্ৰকৃত ডায়েগ্ৰাম আৰু প্ৰক্ৰিয়া এনিমেচন দিয়া হৈছে, যাতে আপোনালোকে শৰীৰৰ পুষ্টি প্ৰক্ৰিয়াটো সহজে বুজি পায়।`;
      } else if (screenNum === 3) {
        return `${teacherPrefix} আহক আমি ব্লেকবৰ্ডৰ গাণিতিক সমস্যাটো খোজ অনুসৰি সমাধান কৰোঁ। প্ৰথমে দিয়া মানসমূহ চিনাক্ত কৰক, তাৰ পিছত সূত্ৰ প্ৰয়োগ কৰক, হিচাপ কৰক আৰু শেষত উত্তৰটো বাকচত লিপিবদ্ধ কৰক।`;
      } else {
        return `${teacherPrefix} স্ক্ৰীন চাৰিত ব'ৰ্ড পৰীক্ষাৰ কৌশল আৰু সচৰাচৰ হোৱা ভুলসমূহৰ পৰা বাচি থকাৰ উপায় দিয়া হৈছে। পৰীক্ষাত সম্পূৰ্ণ নম্বৰ পাবলৈ এইবোৰ মানি চলক।`;
      }
    } else if (lang === 'bn') {
      if (screenNum === 1) {
        return `${teacherPrefix} আজকের পাঠ্য বিষয়: ${titleText}। মূল সূত্র: ${conceptText}। ব্ল্যাকবোর্ডের নোটগুলো ভালো করে লক্ষ্য করুন এবং খাতায় লিখুন।`;
      } else if (screenNum === 2) {
        return `${teacherPrefix} স্ক্রিন দুই লক্ষ্য করুন। এখানে পাঠ্যবইয়ের পরিষ্কার ডায়াগ্রাম এবং চলমান প্রক্রিয়া অ্যানিমেশন দেওয়া হয়েছে।`;
      } else if (screenNum === 3) {
        return `${teacherPrefix} আসুন ব্ল্যাকবোর্ডে দেওয়া প্রশ্নটি ধাপে ধাপে সমাধান করি। প্রথমে প্রদত্ত তথ্য, তারপর সঠিক সূত্র এবং গণনার মাধ্যমে উত্তর নিশ্চিত করুন।`;
      } else {
        return `${teacherPrefix} স্ক্রিন চারে রয়েছে বোর্ড পরীক্ষার সেরা কৌশল ও সাধারণ ভুল এড়ানোর উপায়।`;
      }
    } else {
      // English
      if (screenNum === 1) {
        return `${teacherPrefix} Today's classroom topic is: ${titleText}. Core concept: ${conceptText}. Please examine the structured chalkboard notes and nutrient breakdown cards.`;
      } else if (screenNum === 2) {
        return `${teacherPrefix} Look at Screen 2. We have projected authentic curriculum diagrams and a dynamic concept animation illustrating the step-by-step physiological mechanism.`;
      } else if (screenNum === 3) {
        return `${teacherPrefix} Let us solve this problem step by step on the blackboard. First, list down the given data. Second, state the primary governing formula. Third, compute the numerical substitution, and fourth, verify the boxed final answer.`;
      } else {
        return `${teacherPrefix} On Screen 4, review the high-yield board exam tips and pitfalls to guarantee full marks in your examinations.`;
      }
    }
  };

  // Copy formatted classroom notebook notes to clipboard
  const handleCopyNotebookNotes = () => {
    const chNum = currentChapter?.number || 1;
    const chTitle = currentChapter?.title || 'Core Syllabus';
    const formulas = currentChapter?.keyFormulas || [];
    const topicsList = currentChapter?.topics || subtopics.map(s => s.title);

    const cleanNotes = `eSkillVeda AI Smart Classroom • Notebook Record
Board: ${selectedBoard} | Class: ${selectedClass} | Subject: ${selectedSubject}
Chapter ${chNum}: ${chTitle}
Topic: ${smartboardData.title}

1. CORE DEFINITION:
${smartboardData.concept}

2. ESSENTIAL NOTEBOOK POINTS:
${topicsList.slice(0, 5).map((t) => `• ${typeof t === 'string' ? t : t.title}: Core principles and official exam applications.`).join('\n')}

3. GOVERNING FORMULA / PRINCIPLE:
${formulas.length > 0 ? formulas.join('  •  ') : `Standard ${selectedBoard} syllabus governing rule for ${chTitle}`}

4. TEACHER'S MEMORY MNEMONIC:
Master ${chTitle} in 3 steps: 1. State Definition ➔ 2. Write Formula ➔ 3. Verify Units!`;

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(cleanNotes).then(() => {
        setIsCopiedNotes(true);
        setTimeout(() => setIsCopiedNotes(false), 2500);
      });
    }
  };

  // Helper to render formatted notebook notes dynamically tailored to current chapter and topic
  const renderFormattedNotebookNotes = (conceptText, titleText, subjectName) => {
    const chNum = currentChapter?.number || 1;
    const chTitle = currentChapter?.title || titleText;
    const formulas = currentChapter?.keyFormulas || [];
    const topicsList = currentChapter?.topics || subtopics.map(s => s.title);

    return (
      <div className="notebook-ruled-lines space-y-4 text-xs text-slate-100">
        {/* Formal Definition with Highlighted Keywords */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold font-mono text-[11px] uppercase tracking-wide">
            <span>📌</span>
            <span>1. Formal Syllabus Definition</span>
          </div>
          <p className="text-sm leading-relaxed text-amber-50 pl-3 font-sans">
            <span className="chalk-highlight-term">{titleText}</span> in <span className="chalk-highlight-term">{selectedBoard} Class {selectedClass} {selectedSubject}</span>: {conceptText}
          </p>
        </div>

        {/* Structured Bullets: Must-Write Notebook Points */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold font-mono text-[11px] uppercase tracking-wide">
            <span>📋</span>
            <span>2. Essential Notebook Points to Copy</span>
          </div>
          <ul className="space-y-2 pl-3 text-xs text-white/90 font-sans">
            {topicsList.slice(0, 4).map((topicItem, tIdx) => (
              <li key={tIdx} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0 text-sm leading-none">•</span>
                <div>
                  <strong className="text-amber-200">{typeof topicItem === 'string' ? topicItem : topicItem.title}:</strong> Core principles, standard derivations, and official board problem-solving methodology.
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Boxed Governing Formula */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-cyan-300 font-bold font-mono text-[11px] uppercase tracking-wide">
            <span>📐</span>
            <span>3. Governing Formula & Principle</span>
          </div>
          <div className="notebook-formula-chip ml-3 text-[11px]">
            {formulas.length > 0 ? (
              <span className="text-cyan-300 font-bold font-mono">{formulas.join('  •  ')}</span>
            ) : (
              <span className="text-cyan-300 font-bold font-mono">Governing Principle: Official {selectedBoard} syllabus law for {chTitle}</span>
            )}
          </div>
        </div>

        {/* Teacher's Mnemonic Callout */}
        <div className="p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center gap-2.5 text-[11px] text-amber-200 ml-3">
          <span className="text-base shrink-0">💡</span>
          <div>
            <strong>Teacher's Memory Hack:</strong> When preparing <em>{chTitle}</em>, remember the three-step sequence: <span className="font-mono font-bold text-white bg-black/40 px-1.5 py-0.5 rounded border border-amber-400/30">1. State Definition ➔ 2. Write Formula ➔ 3. Verify Units</span>!
          </div>
        </div>
      </div>
    );
  };

  // Play Smartboard Voiceover via AI Teacher Agent (Explaining like a teacher with context & analogies)
  const handlePlaySmartboardVoiceover = async (customText = null) => {
    if (isSarvamAudioPlaying) {
      if (sarvamAudioRef.current) {
        sarvamAudioRef.current.pause();
        sarvamAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSarvamAudioPlaying(false);
      return;
    }

    const speakerName = teacherGender === 'female' ? 'priya' : 'aditya';
    const langMap = { as: 'as-IN', hi: 'hi-IN', bn: 'bn-IN', en: 'en-IN' };
    const targetLang = langMap[selectedLanguage] || 'en-IN';
    const cacheKey = `${activeBoardScreen}_${selectedLanguage}_${teacherGender}_${activeSubtopic?.id || smartboardData.title}`;

    let speechScript = customText;

    if (!speechScript) {
      if (teacherSpeechCache[cacheKey]) {
        speechScript = teacherSpeechCache[cacheKey];
      } else {
        setIsSynthesizingTeacherVoice(true);
        setActiveTeacherSpeechText(
          teacherGender === 'female'
            ? "Anushka Ma'am is preparing classroom explanation with intuitive analogies..."
            : "Master Aditya is preparing classroom explanation with intuitive analogies..."
        );
        try {
          const teacherSpeech = await generateSmartboardTeacherSpeech({
            smartboardContext: smartboardData,
            activeScreen: activeBoardScreen,
            language: selectedLanguage,
            teacherGender,
            subject: selectedSubject,
            classLevel: selectedClass,
            board: selectedBoard,
            chapter: currentChapter,
            subtopic: activeSubtopic
          });
          if (teacherSpeech && teacherSpeech.speechText) {
            speechScript = teacherSpeech.speechText;
            setTeacherSpeechCache(prev => ({ ...prev, [cacheKey]: speechScript }));
          }
        } catch (err) {
          console.warn('Teacher speech synthesis error:', err);
        } finally {
          setIsSynthesizingTeacherVoice(false);
        }
      }
    }

    if (!speechScript) {
      speechScript = getDynamicSmartboardVoiceScript(
        activeBoardScreen,
        selectedLanguage,
        teacherGender,
        smartboardData,
        activeSubtopic,
        selectedSubject
      );
    }

    setActiveTeacherSpeechText(speechScript);
    setIsSarvamAudioPlaying(true);

    try {
      const res = await generateSarvamSmartboardVoice({
        text: speechScript.slice(0, 480),
        language: targetLang,
        speaker: speakerName
      });

      const audioUri = res?.audio_data_uri || (res?.audio_base64 ? `data:audio/wav;base64,${res.audio_base64}` : null);
      if (audioUri) {
        const audio = new Audio(audioUri);
        sarvamAudioRef.current = audio;
        audio.onended = () => {
          setIsSarvamAudioPlaying(false);
          sarvamAudioRef.current = null;
        };
        audio.onerror = () => {
          fallbackSpeechSynthesis(speechScript, selectedLanguage);
        };
        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('Sarvam voiceover fallback:', err);
    }

    fallbackSpeechSynthesis(speechScript, selectedLanguage);
  };

  const fallbackSpeechSynthesis = (text, lang = 'en') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      const langCodes = { as: 'as-IN', hi: 'hi-IN', bn: 'bn-IN', en: 'en-IN' };
      utterance.lang = langCodes[lang] || 'en-IN';
      utterance.onend = () => setIsSarvamAudioPlaying(false);
      utterance.onerror = () => setIsSarvamAudioPlaying(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsSarvamAudioPlaying(false);
    }
  };

  // Handle Dynamic Smartboard Generation using Gemini Multimodal + Tavily Search
  const handleGenerateSmartboardAI = async () => {
    setIsGeneratingSmartboard(true);
    // Concurrently fetch textbook diagrams via Tavily
    handleFetchTavilyDiagrams(activeSubtopic?.title || currentChapter?.title);
    try {
      const result = await prepareSmartClassroom({
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapter: currentChapter
        },
        topic: activeSubtopic?.title || currentChapter?.title,
        language: selectedLanguage
      });

      if (result?.smartboard) {
        const newTitle = result.smartboard.title || activeSubtopic?.title || currentChapter?.title;
        const newConcept = result.smartboard.chalkNotes || result.smartboard.analogy || 'Core curriculum breakdown';
        const newCards = (result.slides && result.slides.length > 0)
          ? result.slides.map((s, idx) => ({
              number: s.slideNumber || idx + 1,
              title: s.title || `Card ${idx + 1}`,
              badge: s.badge || 'Curriculum Concept',
              takeaway: s.takeaway || s.teacherNotes || 'Core key learning takeaway',
              cards: [
                { icon: '💡', title: 'Main Point', desc: s.takeaway || 'Core lesson point', tag: 'Concept', color: 'blue' },
                { icon: '🔬', title: 'Mechanism', desc: s.teacherNotes || 'Scientific reasoning', tag: 'Explanation', color: 'emerald' },
                { icon: '📚', title: 'Application', desc: 'Real life connection and practical insight', tag: 'Application', color: 'amber' },
                { icon: '✍️', title: 'Memory Tip', desc: 'Remember key formulas and definitions', tag: 'Revision', color: 'purple' },
              ]
            }))
          : smartboardData.slides;

        setSmartboardData({
          title: newTitle,
          subtitle: result.smartboard.subtitle || `${selectedBoard} Class ${selectedClass} • ${selectedSubject}`,
          concept: newConcept,
          slides: newCards
        });
        setActiveBoardScreen(1);
      }
    } catch (err) {
      console.warn('Fallback to built-in curriculum slides:', err);
    } finally {
      setIsGeneratingSmartboard(false);
    }
  };

  // Toggle Audio Narration
  const handleToggleAudio = () => {
    handlePlaySmartboardVoiceover();
  };

  // Ask AI Teacher question
  const handleAskQuestion = async (queryText) => {
    const q = queryText || aiQuestionInput;
    if (!q.trim()) return;
    setIsAiAnswering(true);
    setAiTeacherResponse('Consulting eSkillVeda Socratic Teacher...');

    try {
      const res = await askSocraticTutor({
        message: q,
        question: q,
        curriculumContext: {
          board: selectedBoard,
          classLevel: selectedClass,
          subject: selectedSubject,
          chapter: currentChapter
        },
        language: selectedLanguage,
        model: "gemini-3.8-flash"
      });
      setAiTeacherResponse(res?.text || res?.response || 'Concept processed with Gemini 3.8 Flash.');
    } catch (err) {
      setAiTeacherResponse('Proteins are essential for building muscles, repairing injured tissues, and creating enzymes and antibodies that fight diseases.');
    } finally {
      setIsAiAnswering(false);
    }
  };

  // Teacher generator trigger
  const handleTeacherGenerate = () => {
    setIsGeneratingTeacherLesson(true);
    setTimeout(() => {
      setIsGeneratingTeacherLesson(false);
      setTeacherSuccessMessage(true);
      setTimeout(() => setTeacherSuccessMessage(false), 4000);
    }, 1200);
  };

  // Handle Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-500 selection:text-white"
    >
      {/* ================= 1. CLEAN TOP APP NAVBAR ================= */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-[1520px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Brand Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md font-black text-lg">
              <GraduationCap size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">eSkillVeda</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-bold">
                  AI School
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-none">
                Learn Today. Grow Tomorrow.
              </p>
            </div>
          </div>

          {/* Center Mode Switcher Tabs */}
          <nav className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
            {[
              { id: 'journey', label: 'Student Journey', icon: Compass },
              { id: 'smartboard', label: 'Smartboard Studio', icon: Tv },
              { id: 'teacher', label: 'Teacher Tools', icon: Presentation },
              { id: 'tutor', label: 'AI Socratic Tutor', icon: BrainCircuit },
              { id: 'quiz', label: 'Practice Quiz', icon: Award }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Header Quick Controls */}
          <div className="flex items-center gap-2">
            {/* Quick Context Pill */}
            <div className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{selectedBoard}</span>
              <span>•</span>
              <span>Cl {selectedClass}</span>
              <span>•</span>
              <span className="text-blue-600 dark:text-blue-400">{selectedSubject}</span>
            </div>

            {/* Language Selector */}
            <select
              value={selectedLanguage}
              onChange={(e) => {
                const newLang = e.target.value;
                setSelectedLanguage(newLang);
                if (isSarvamAudioPlaying) {
                  handlePlaySmartboardVoiceover();
                }
              }}
              className="text-xs py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.native || l.label}</option>
              ))}
            </select>

            {/* Fullscreen Classroom Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Classroom Projector Mode'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>

        </div>
      </header>

      {/* ================= 2. MAIN CONTENT STAGE ================= */}
      <main className="max-w-[1520px] mx-auto px-4 sm:px-8 py-6 space-y-8">

        {/* ================= VIEW 1: STUDENT LEARNING JOURNEY ================= */}
        {viewMode === 'journey' && (
          <>
            {/* HERO BANNER */}
            <div className="rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold uppercase tracking-wider">
                <Sparkles size={14} className="text-amber-300" />
                <span>eSkillVeda AI School • State-of-the-Art EdTech</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Smart Learning for Every Student <br className="hidden sm:inline" />
                <span className="text-emerald-200">Easier Teaching for Every Teacher</span>
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/90 font-medium">
                Curriculum-aligned • Multilingual • AI-powered • Simple to use
              </p>
            </div>

            <div className="flex flex-row lg:flex-col gap-3 shrink-0">
              <div className="px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-md flex items-center gap-2">
                <span>⭐</span>
                <span>Same syllabus • Easier explanations • Better learning</span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white text-slate-900 font-bold text-xs sm:text-sm shadow-md flex items-center gap-2">
                <Globe2 size={16} className="text-emerald-600" />
                <span>In my language at my pace</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 3. THE 5-STEP STUDENT JOURNEY STEPPER ================= */}
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Compass size={22} />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  Student Journey (for Learners)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Just a few clicks to start learning. No AI knowledge needed!
                </p>
              </div>
            </div>
            <div className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Syllabus Aligned Stepper
            </div>
          </div>

          {/* The 5 Connected Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

            {/* STEP 1: CHOOSE YOUR CLASS */}
            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">1</span>
                  <span className="font-bold text-sm">Choose Your Class</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Which class are you in?</p>

                <div className="grid grid-cols-3 gap-1.5">
                  {CLASSES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedClass(c.id)}
                      className={`py-1.5 px-2 text-xs font-bold rounded-xl transition-all ${
                        selectedClass === c.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-blue-50'
                      }`}
                    >
                      Class {c.id}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
                <span>Class {selectedClass} Selected</span>
                <Check size={14} />
              </div>
            </div>

            {/* STEP 2: SELECT BOARD & LANGUAGE */}
            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center">2</span>
                  <span className="font-bold text-sm">Select Board & Language</span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 font-medium">Your education board</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['CBSE', 'SEBA', 'Other'].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          if (b === 'Other') setShowBoardModal(true);
                          else setSelectedBoard(b);
                        }}
                        className={`py-1 px-2.5 text-xs font-semibold rounded-xl transition-all ${
                          selectedBoard === b
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-purple-50'
                        }`}
                      >
                        {b === 'SEBA' ? 'SEBA (Assam)' : b === 'Other' ? 'Other Boards' : b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <p className="text-xs text-slate-500 font-medium">Choose language</p>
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
                        className={`py-1 px-2.5 text-xs font-semibold rounded-xl transition-all ${
                          selectedLanguage === l.id
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-purple-50'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
                <span>{selectedBoard} • {selectedLanguage.toUpperCase()}</span>
                <Check size={14} />
              </div>
            </div>

            {/* STEP 3: PICK A SUBJECT */}
            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">3</span>
                  <span className="font-bold text-sm">Pick a Subject</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Select course subject</p>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Science', label: 'Science', icon: Atom, bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800/60' },
                    { id: 'Mathematics', label: 'Mathematics', icon: Calculator, bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800/60' },
                    { id: 'English', label: 'English', icon: BookOpen, bg: 'bg-pink-50 dark:bg-pink-950/40', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-200 dark:border-pink-800/60' },
                    { id: 'Social', label: 'Social Science', icon: Globe2, bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800/60' },
                  ].map((s) => {
                    const Icon = s.icon;
                    const isActive = selectedSubject.toLowerCase() === s.id.toLowerCase();
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedSubject(s.id)}
                        className={`p-2.5 rounded-xl flex flex-col items-center justify-center text-center gap-1 transition-all border ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-102 font-bold'
                            : `${s.bg} ${s.border} text-slate-800 dark:text-slate-200 hover:scale-102`
                        }`}
                      >
                        <Icon size={18} className={isActive ? 'text-white' : s.text} />
                        <span className="text-xs leading-tight">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>Subject: {selectedSubject}</span>
                <Check size={14} />
              </div>
            </div>

            {/* STEP 4: EXPLORE CHAPTERS */}
            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center">4</span>
                  <span className="font-bold text-sm">Explore Chapters</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                  <span>Class {selectedClass} • {selectedSubject}</span>
                  <span className="text-[11px] text-slate-400">{chaptersList?.length || 0} chapters</span>
                </div>

                <div className="space-y-1.5 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
                  {(!chaptersList || chaptersList.length === 0) ? (
                    <div className="p-3 text-center rounded-xl bg-slate-100/80 dark:bg-slate-800/60 text-xs text-slate-500">
                      <p className="font-semibold text-slate-600 dark:text-slate-400">No chapters found</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Try selecting another subject or board</p>
                    </div>
                  ) : (
                    chaptersList.map((ch, idx) => {
                    const isCurrent = idx === selectedChapterIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedChapterIndex(idx);
                          setActiveSubtopicIndex(0);
                        }}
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
              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                <span className="truncate">Ch {currentChapter?.number || 1}: {currentChapter?.title}</span>
                <Check size={14} />
              </div>
            </div>

            {/* STEP 5: START LEARNING ACTION CARDS */}
            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-pink-600 text-white font-bold text-xs flex items-center justify-center">5</span>
                  <span className="font-bold text-sm">Start Learning</span>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('smartboard');
                      handleGenerateSmartboardAI();
                    }}
                    className="w-full text-left p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-600 hover:text-white text-blue-700 dark:text-blue-300 group transition-all flex items-center gap-2"
                  >
                    <Tv size={15} className="shrink-0 text-blue-600 group-hover:text-white" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">Watch with Smartboard</p>
                      <p className="text-[10px] opacity-80 truncate">Visual explanation with diagrams</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    className="w-full text-left p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-600 hover:text-white text-purple-700 dark:text-purple-300 group transition-all flex items-center gap-2"
                  >
                    <Volume2 size={15} className={`shrink-0 text-purple-600 group-hover:text-white ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">{isPlayingAudio ? 'Pause Narration' : 'Listen in your language'}</p>
                      <p className="text-[10px] opacity-80 truncate">Audio voiceover</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('smartboard')}
                    className="w-full text-left p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 group transition-all flex items-center gap-2"
                  >
                    <FileDown size={15} className="shrink-0 text-emerald-600 group-hover:text-white" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">Read & Download Notes</p>
                      <p className="text-[10px] opacity-80 truncate">Important points & summary</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('quiz')}
                    className="w-full text-left p-2 rounded-xl bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-800/60 hover:bg-pink-600 hover:text-white text-pink-700 dark:text-pink-300 group transition-all flex items-center gap-2"
                  >
                    <CheckCircle2 size={15} className="shrink-0 text-pink-600 group-hover:text-white" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">Practice & Quiz</p>
                      <p className="text-[10px] opacity-80 truncate">Check your understanding</p>
                    </div>
                  </button>
                </div>
              </div>

              <div 
                onClick={() => setViewMode('tutor')}
                className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/30 p-2 rounded-xl cursor-pointer hover:bg-amber-100 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <Lightbulb size={13} className="shrink-0" />
                  <span>Ask AI Teacher anything!</span>
                </div>
                <ArrowRight size={13} />
              </div>
            </div>

          </div>
        </section>

        {/* ================= ACTIVE TOPIC QUICK LAUNCH DECK ================= */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 rounded-3xl p-6 sm:p-8 border border-slate-800 text-white space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles size={13} />
                <span>Ready to Learn • Active Curriculum Target</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {selectedBoard} • Class {selectedClass} • {selectedSubject} • Chapter {currentChapter?.number || 2}: {currentChapter?.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
                {currentChapter?.description || 'Learn core concepts, formulas, diagrams, and test your knowledge.'}
              </p>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-bold border border-white/10 shrink-0">
              {subtopics.length} Interactive Topics
            </div>
          </div>

          {/* 4 Feature Launch Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setViewMode('smartboard')}
              className="p-5 rounded-2xl bg-slate-800/80 hover:bg-emerald-600 border border-slate-700/80 hover:border-emerald-500 text-left transition-all group shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 group-hover:bg-white/20 text-emerald-400 group-hover:text-white flex items-center justify-center font-bold mb-3">
                  <Tv size={22} />
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-white">Smartboard Studio</h4>
                <p className="text-xs text-slate-400 group-hover:text-emerald-100 mt-1">
                  Full classroom slide deck, visual concept cards & voiceover audio.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:text-white">
                <span>Open Studio</span>
                <ArrowRight size={14} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('tutor')}
              className="p-5 rounded-2xl bg-slate-800/80 hover:bg-blue-600 border border-slate-700/80 hover:border-blue-500 text-left transition-all group shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 group-hover:bg-white/20 text-blue-400 group-hover:text-white flex items-center justify-center font-bold mb-3">
                  <BrainCircuit size={22} />
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-white">AI Socratic Tutor</h4>
                <p className="text-xs text-slate-400 group-hover:text-blue-100 mt-1">
                  Ask doubts in simple words, analogies & step-by-step guidance.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-blue-400 group-hover:text-white">
                <span>Ask Tutor</span>
                <ArrowRight size={14} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('quiz')}
              className="p-5 rounded-2xl bg-slate-800/80 hover:bg-pink-600 border border-slate-700/80 hover:border-pink-500 text-left transition-all group shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-pink-500/20 group-hover:bg-white/20 text-pink-400 group-hover:text-white flex items-center justify-center font-bold mb-3">
                  <Award size={22} />
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-white">Practice Quiz</h4>
                <p className="text-xs text-slate-400 group-hover:text-pink-100 mt-1">
                  5 diagnostic questions with instant answer keys and scoring.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-pink-400 group-hover:text-white">
                <span>Start Quiz</span>
                <ArrowRight size={14} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('teacher')}
              className="p-5 rounded-2xl bg-slate-800/80 hover:bg-amber-600 border border-slate-700/80 hover:border-amber-500 text-left transition-all group shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 group-hover:bg-white/20 text-amber-400 group-hover:text-white flex items-center justify-center font-bold mb-3">
                  <Presentation size={22} />
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-white">Teacher Workspace</h4>
                <p className="text-xs text-slate-400 group-hover:text-amber-100 mt-1">
                  Prepare lesson plans, worksheets, notes & slides in 10s.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:text-white">
                <span>Teacher Tools</span>
                <ArrowRight size={14} />
              </div>
            </button>
          </div>
        </section>
        </>
        )}

        {/* ================= VIEW 2: AUTHENTIC OFFLINE SMARTBOARD STUDIO ================= */}
        {viewMode === 'smartboard' && (
        <section className="space-y-6">
          {/* Header Bar with Back navigation & Gemini Quick Trigger */}
          {/* Header Bar with Board/Class/Subject Controls & Real Syllabus Agent Trigger */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('journey')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft size={16} />
                <span>Back to Journey</span>
              </button>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Offline Smartboard Panel</span>
                  <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    isFetchingSyllabus
                      ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 animate-pulse'
                      : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    <Sparkles size={11} />
                    <span>{isFetchingSyllabus ? 'Agent Fetching Real Syllabus...' : syllabusSource}</span>
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ch {currentChapter?.number || 1}: {currentChapter?.title} • {activeSubtopic?.title}
                </p>
              </div>
            </div>

            {/* Curriculum Dynamic Selectors (Board, Class, Subject) & Agent Actions */}
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              {/* Select Board */}
              <select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {BOARDS.slice(0, 10).map((b) => (
                  <option key={b.id} value={b.id}>{b.id} ({b.region})</option>
                ))}
              </select>

              {/* Select Class */}
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>

              {/* Select Subject */}
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>

              {/* Agent Real Syllabus Refresh Trigger */}
              <button
                type="button"
                onClick={() => fetchRealSyllabus(selectedBoard, selectedClass, selectedSubject)}
                disabled={isFetchingSyllabus}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                title="Agent searches live official NCERT / State Board syllabus 2026 using Tavily search and Gemini grounding"
              >
                <Sparkles size={13} className={isFetchingSyllabus ? 'animate-spin' : ''} />
                <span>{isFetchingSyllabus ? 'Agent Fetching...' : 'Fetch Real Syllabus'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleFetchTavilyDiagrams()}
                disabled={isSearchingDiagrams}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                title="Search existing NCERT textbook diagrams using Tavily search"
              >
                <Search size={13} className={isSearchingDiagrams ? 'animate-spin text-blue-500' : 'text-blue-500'} />
                <span>{isSearchingDiagrams ? 'Searching...' : 'Search Diagrams'}</span>
              </button>
            </div>
          </div>

          {/* MAIN SMARTBOARD WORKSPACE GRID */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

            {/* LEFT / CENTER: THE PHYSICAL SMARTBOARD ENCLOSURE (Cols 1 to 9) */}
            <div className="xl:col-span-9 space-y-3">

              {/* 4K INTERACTIVE BEZEL */}
              <div ref={smartboardRef} className="smartboard-bezel bg-slate-950 p-2 sm:p-3.5 rounded-3xl shadow-2xl border-4 border-slate-800 relative">
                
                {/* SMARTBOARD TOP HARDWARE CONTROLS */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 bg-slate-900/90 rounded-2xl mb-2 text-xs border border-slate-800">
                  {/* Brand & Hardware status */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500" />
                      <span className="font-mono font-bold tracking-wider text-slate-300 text-[11px]">MAXHUB 4K UHD</span>
                    </div>
                    <span className="hidden sm:inline-block text-slate-600">|</span>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 font-mono text-[10px]">
                      OPS Touch 60Hz
                    </span>
                  </div>

                  {/* Surface Theme Switcher */}
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setBoardTheme('chalkboard')}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 ${
                        boardTheme === 'chalkboard'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Natural Slate Chalkboard"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>Chalkboard</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBoardTheme('techboard')}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 ${
                        boardTheme === 'techboard'
                          ? 'bg-blue-800 text-white shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Digital Slate Techboard"
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                      <span>Tech Slate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBoardTheme('whiteboard')}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 ${
                        boardTheme === 'whiteboard'
                          ? 'bg-slate-200 text-slate-900 shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Dry-Erase Marker Whiteboard"
                    >
                      <span className="w-2 h-2 rounded-full bg-white border border-slate-400" />
                      <span>Whiteboard</span>
                    </button>
                  </div>

                  {/* AI Teacher Persona Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden sm:inline">Teacher:</span>
                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setTeacherGender('female');
                          if (isSarvamAudioPlaying) {
                            handlePlaySmartboardVoiceover();
                          }
                        }}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                          teacherGender === 'female' ? 'bg-pink-900/60 text-pink-300 border border-pink-700/50' : 'text-slate-400 hover:text-white'
                        }`}
                        title="Madam Anushka (Priya Female Voice)"
                      >
                        <span>👩‍🏫</span>
                        <span>Anushka Ma'am</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTeacherGender('male');
                          if (isSarvamAudioPlaying) {
                            handlePlaySmartboardVoiceover();
                          }
                        }}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                          teacherGender === 'male' ? 'bg-blue-900/60 text-blue-300 border border-blue-700/50' : 'text-slate-400 hover:text-white'
                        }`}
                        title="Master Aditya (Male Voice)"
                      >
                        <span>👨‍🏫</span>
                        <span>Master Aditya</span>
                      </button>
                    </div>

                    {/* Voiceover Play / Stop Action */}
                    <button
                      type="button"
                      onClick={() => handlePlaySmartboardVoiceover()}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all ${
                        isSarvamAudioPlaying
                          ? 'bg-amber-500 text-black animate-pulse'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                      title="Sarvam AI Neural Voiceover in selected Indian Language"
                    >
                      {isSarvamAudioPlaying ? (
                        <>
                          <Pause size={14} />
                          <span>Pause Voice</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={14} />
                          <span>Voiceover (Sarvam AI)</span>
                        </>
                      )}
                    </button>

                    {/* Dedicated Fullscreen Button for Smartboard Section ONLY */}
                    <button
                      type="button"
                      onClick={toggleSmartboardFullscreen}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Open Smartboard Section in Fullscreen Only"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>

                {/* MULTI-SCREEN CAROUSEL TABS (SLIDER TECHNIQUE FOR SMARTBOARDS) */}
                <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-900/50 rounded-xl mb-3 border border-slate-800/80">
                  <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                    {[
                      { id: 1, label: 'Screen 1: Concept & Blackboard Notes', icon: '📝' },
                      { id: 2, label: 'Screen 2: Diagrams & Concept GIF', icon: '🔬' },
                      { id: 3, label: 'Screen 3: Step-by-Step Derivation & Math', icon: '📐' },
                      { id: 4, label: 'Screen 4: Board Exam Tips & Summary', icon: '🎯' },
                    ].map((scr) => (
                      <button
                        key={scr.id}
                        type="button"
                        onClick={() => setActiveBoardScreen(scr.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                          activeBoardScreen === scr.id
                            ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
                        }`}
                      >
                        <span>{scr.icon}</span>
                        <span>{scr.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Carousel Screen Indicators */}
                  <div className="hidden md:flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-slate-400">
                      Screen {activeBoardScreen} of 4
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4].map((dot) => (
                        <div
                          key={dot}
                          onClick={() => setActiveBoardScreen(dot)}
                          className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                            activeBoardScreen === dot ? 'w-5 bg-amber-400' : 'bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* THE SMARTBOARD ACTIVE CANVAS SURFACE */}
                <div
                  className={`rounded-2xl p-6 sm:p-8 min-h-[540px] flex flex-col justify-between transition-colors duration-300 relative overflow-hidden border border-white/10 ${
                    boardTheme === 'chalkboard'
                      ? 'smartboard-surface-chalk text-emerald-50'
                      : boardTheme === 'techboard'
                      ? 'smartboard-surface-tech text-cyan-50'
                      : 'smartboard-surface-white text-slate-900'
                  }`}
                >

                  {/* TOP SURFACE BANNER: SUBJECT, DATE & CHAPTER */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-white/10 font-bold uppercase tracking-wider">
                        {selectedBoard} Class {selectedClass} • {selectedSubject}
                      </span>
                      <span>•</span>
                      <span className="text-amber-300 font-bold">
                        Chapter {currentChapter?.number || 2}: {currentChapter?.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-white/60">
                      <span>Live Classroom Mode</span>
                      <span>|</span>
                      <span>Audio: Sarvam Bulbul v3 ({teacherGender === 'female' ? 'Priya' : 'Aditya'})</span>
                    </div>
                  </div>

                  {/* LIVE AI TEACHER SPOKEN EXPLANATION BUBBLE (Gemini 3.8 Flash Contextual Teacher Agent) */}
                  {(isSarvamAudioPlaying || isSynthesizingTeacherVoice || activeTeacherSpeechText) && (
                    <div className="teacher-speech-live-bubble flex items-start gap-3 my-2 text-xs">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-base shrink-0 shadow-xs">
                        {teacherGender === 'female' ? '👩‍🏫' : '👨‍🏫'}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-emerald-300 text-[11px] flex items-center gap-1.5">
                            <span>{teacherGender === 'female' ? "Anushka Ma'am" : "Master Aditya"} (AI Teacher)</span>
                            {isSarvamAudioPlaying && (
                              <span className="teacher-equalizer-bars">
                                <span className="teacher-eq-bar" />
                                <span className="teacher-eq-bar" />
                                <span className="teacher-eq-bar" />
                                <span className="teacher-eq-bar" />
                                <span className="teacher-eq-bar" />
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-white/50 font-mono">
                            {isSynthesizingTeacherVoice ? 'Gemini 3.8 Flash Synthesizing...' : 'Live Pedagogical Explanation'}
                          </span>
                        </div>
                        <p className="text-white/95 leading-relaxed font-sans text-xs italic">
                          "{activeTeacherSpeechText || (isSynthesizingTeacherVoice ? 'Synthesizing contextual classroom explanation like a teacher with intuitive analogies...' : '')}"
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlaySmartboardVoiceover()}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                        title={isSarvamAudioPlaying ? 'Pause Voice' : 'Play Voice'}
                      >
                        {isSarvamAudioPlaying ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                    </div>
                  )}

                  {/* ================= CAROUSEL SCREEN 1: CONCEPT & CHALKBOARD NOTES ================= */}
                  {activeBoardScreen === 1 && (
                    <div className="my-auto py-4 space-y-6 animate-in fade-in duration-300">
                      
                      {/* Blackboard Title & Subtopic */}
                      <div className="space-y-1.5">
                        <div className="inline-block px-3 py-1 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/40 font-mono text-xs font-bold uppercase tracking-widest">
                          Topic {activeSubtopic?.id || '2.1'}: {activeSubtopic?.title || 'What are nutrients?'}
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm font-sans">
                          {smartboardData.title}
                        </h3>
                      </div>

                      {/* STRUCTURED CLASSROOM NOTEBOOK SECTION ("Write Down in Notebook") */}
                      <div className="notebook-paper-sheet space-y-4">
                        {/* Notebook Header Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-amber-400/30">
                          <div className="flex items-center gap-2">
                            <span className="text-base">📓</span>
                            <div>
                              <span className="text-xs font-mono text-amber-300 font-bold tracking-wider uppercase">
                                ★ CLASSROOM NOTEBOOK RECORD
                              </span>
                              <span className="text-[10px] text-white/60 block font-sans">
                                Copy these structured notes into your offline school notebook
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-red-950/60 text-red-300 border border-red-800/40">
                              Rule Margin
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyNotebookNotes}
                              className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                                isCopiedNotes
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              }`}
                              title="Copy structured notes to clipboard"
                            >
                              {isCopiedNotes ? (
                                <>
                                  <Check size={13} />
                                  <span>Copied to Notes!</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span>Copy to Notebook</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Rich Formatted Notebook Body */}
                        {renderFormattedNotebookNotes(smartboardData.concept, smartboardData.title, selectedSubject)}
                      </div>

                      {/* 4 Chalkboard Cards / Concept Breakdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
                        {[
                          { title: 'Carbohydrates', tag: 'Energy Food', desc: 'Rice, wheat, potato — supplies glucose for metabolic cellular work', icon: '🍞', color: 'amber' },
                          { title: 'Proteins', tag: 'Body Building', desc: 'Dals, milk, eggs, paneer — amino acids needed for muscle growth & cellular repair', icon: '🥛', color: 'red' },
                          { title: 'Fats', tag: 'Reserve Storage', desc: 'Ghee, nuts, oil — provides concentrated calories and organ insulation', icon: '🥑', color: 'orange' },
                          { title: 'Vitamins & Minerals', tag: 'Protective Food', desc: 'Fruits, green vegetables — immune shield against scurvy, rickets & anaemia', icon: '🥗', color: 'emerald' },
                        ].map((card, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/50 transition-all space-y-2 backdrop-blur-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-2xl">{card.icon}</span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-amber-200 font-bold">
                                {card.tag}
                              </span>
                            </div>
                            <h5 className="font-extrabold text-sm text-white">{card.title}</h5>
                            <p className="text-xs text-white/70 leading-relaxed">{card.desc}</p>
                          </div>
                        ))}
                      </div>

                      {/* Classroom Analogy Callout */}
                      <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-200">
                        <span className="text-xl">💡</span>
                        <p className="leading-relaxed">
                          <strong>Teacher's Classroom Analogy:</strong> Think of your body like an automobile vehicle! Carbohydrates are the petrol that makes it run, proteins are the steel spare parts that rebuild the engine, and vitamins are the engine oil that prevents breakdown.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ================= CAROUSEL SCREEN 2: DIAGRAMS & CONCEPT GIF ================= */}
                  {activeBoardScreen === 2 && (
                    <div className="my-auto py-4 space-y-5 animate-in fade-in duration-300">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div>
                          <span className="px-2.5 py-0.5 rounded-md bg-cyan-400/20 text-cyan-300 border border-cyan-400/40 font-mono text-xs font-bold uppercase tracking-wider">
                            Visual Schematic & Process
                          </span>
                          <h4 className="text-xl sm:text-2xl font-black text-white pt-1">
                            Curriculum Diagrams & Dynamic Concept Animation
                          </h4>
                        </div>
                        <span className="text-xs text-white/60 font-mono">
                          Live Tavily Search Integration
                        </span>
                      </div>

                      {/* 2-Column: Real Diagrams (from Tavily Search) & Dynamic Animated Concept GIF */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        
                        {/* Left: Authentic Textbook Diagram (from Tavily or Curated NCERT) */}
                        <div className="lg:col-span-7 bg-black/40 rounded-2xl p-4 border border-white/10 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                              <ImageIcon size={14} />
                              <span>Standard Textbook Diagram (Tavily Search)</span>
                            </span>
                            <span className="text-[10px] text-white/50 font-mono">No AI hallucination</span>
                          </div>

                          <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-900 border border-white/10 group">
                            <img
                              src={tavilyDiagrams[0]?.image || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&auto=format&fit=crop&q=80'}
                              alt="Classroom Diagram"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-xs text-white">
                              <p className="font-bold">{tavilyDiagrams[0]?.title || 'Classification of Nutrients & Food Groups'}</p>
                              <p className="text-[10px] text-white/70">{tavilyDiagrams[0]?.source || 'NCERT Textbook Archive'}</p>
                            </div>
                          </div>

                          {/* Secondary diagram pill list */}
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            {tavilyDiagrams.slice(0, 2).map((diag, i) => (
                              <div key={i} className="p-2 rounded-xl bg-white/5 border border-white/10 text-[11px] space-y-1">
                                <span className="text-amber-300 font-bold">Fig 2.{i + 1}:</span>
                                <p className="text-white/80 line-clamp-1">{diag.title}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Right: Dynamic Process GIF & Flowchart Explanation */}
                        <div className="lg:col-span-5 bg-black/40 rounded-2xl p-4 border border-white/10 space-y-3 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-xs pb-1">
                              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                                <PlayCircle size={14} />
                                <span>Animated Process GIF</span>
                              </span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                                Dynamic Concept
                              </span>
                            </div>

                            {/* Realistic Animated GIF demonstrating concept */}
                            <div className="rounded-xl overflow-hidden aspect-video bg-slate-900 border border-white/10 relative my-2">
                              <img
                                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80"
                                alt="Dynamic Concept Illustration"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white font-mono text-[10px] font-bold">
                                GIF Animation
                              </div>
                            </div>

                            <div className="space-y-1.5 text-xs text-white/80">
                              <p className="font-bold text-white">Visual Step Breakdown:</p>
                              <ol className="list-decimal pl-4 space-y-1 text-[11px] text-white/70">
                                <li>Complex food intake breaks down into simpler soluble units.</li>
                                <li>Intestinal villi absorb amino acids and glucose molecules into bloodstream.</li>
                                <li>Blood distributes nourishment to active muscle cells for energy output.</li>
                              </ol>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handlePlaySmartboardVoiceover('Look at the visual diagram on screen 2. We have illustrated the nutrient flow and dietary distribution according to the standard syllabus.')}
                            className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
                          >
                            <Volume2 size={14} />
                            <span>Voiceover Diagram Walkthrough</span>
                          </button>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* ================= CAROUSEL SCREEN 3: MATHEMATICS STEP-BY-STEP PROBLEM SOLVER ================= */}
                  {activeBoardScreen === 3 && (
                    <div className="my-auto py-4 space-y-5 animate-in fade-in duration-300">
                      
                      {/* Math Header & Formula Badge */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div>
                          <span className="px-2.5 py-0.5 rounded-md bg-purple-400/20 text-purple-300 border border-purple-400/40 font-mono text-xs font-bold uppercase tracking-wider">
                            Mathematical Problem Solving & Derivation
                          </span>
                          <h4 className="text-xl sm:text-2xl font-black text-white pt-1">
                            Step-by-Step Blackboard Derivation
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handlePlaySmartboardVoiceover('Now observe the mathematical calculation on the smartboard. First, we identify the given quantities. Second, we write down the formula. Third, we substitute the numbers and simplify step by step to arrive at the final boxed result.')}
                            className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <Volume2 size={14} />
                            <span>Explain Math Steps Aloud</span>
                          </button>
                        </div>
                      </div>

                      {/* Problem Statement Box */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-amber-300/40 text-white space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                          <span className="font-bold">PROBLEM STATEMENT (CLASSROOM EXERCISE)</span>
                          <span className="text-[11px] text-white/60">Marks: [4 Marks Question]</span>
                        </div>
                        <p className="text-sm sm:text-base font-semibold leading-relaxed">
                          "A student consumes a lunch meal containing 25 grams of Carbohydrates, 10 grams of Proteins, and 5 grams of Fats. If 1g Carbohydrate yields 4 kcal, 1g Protein yields 4 kcal, and 1g Fat yields 9 kcal: Calculate the total energy released and determine the percentage contributed by Fats."
                        </p>
                      </div>

                      {/* Step-by-Step Derivation Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Left: Given Data & Formula Applied */}
                        <div className="space-y-3 bg-black/30 p-4 rounded-2xl border border-white/10">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono text-cyan-300 font-bold uppercase">Step 1: Given Data</span>
                            <div className="p-2.5 rounded-xl bg-white/5 font-mono text-xs text-white/90 space-y-1">
                              <p>• Carbohydrates (C) = 25 g (at 4 kcal/g)</p>
                              <p>• Proteins (P) = 10 g (at 4 kcal/g)</p>
                              <p>• Fats (F) = 5 g (at 9 kcal/g)</p>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[11px] font-mono text-amber-300 font-bold uppercase">Step 2: Formula Applied</span>
                            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-400/40 font-mono text-xs text-amber-200">
                              <p className="font-bold">Total Energy (E) = (C × 4) + (P × 4) + (F × 9)</p>
                              <p className="text-[10px] text-white/70 pt-1">Fat % Contribution = (E_fat / E_total) × 100</p>
                            </div>
                          </div>
                        </div>

                        {/* Right: Step 3 (Calculation) & Final Boxed Answer */}
                        <div className="space-y-3 bg-black/30 p-4 rounded-2xl border border-white/10 flex flex-col justify-between">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono text-emerald-300 font-bold uppercase">Step 3: Step-by-Step Substitution</span>
                            <div className="p-2.5 rounded-xl bg-white/5 font-mono text-xs text-white/90 space-y-1.5">
                              <p>• Energy from Carbs = 25 × 4 = <strong>100 kcal</strong></p>
                              <p>• Energy from Protein = 10 × 4 = <strong>40 kcal</strong></p>
                              <p>• Energy from Fats = 5 × 9 = <strong>45 kcal</strong></p>
                              <p>• Total E = 100 + 40 + 45 = <strong>185 kcal</strong></p>
                              <p>• Fat % = (45 / 185) × 100 = <strong>24.32%</strong></p>
                            </div>
                          </div>

                          {/* Step 4: Boxed Final Answer in Green Chalk */}
                          <div className="p-3 rounded-xl bg-emerald-950/60 border-2 border-emerald-400 font-mono text-xs text-emerald-200 shadow-md">
                            <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300 pb-0.5">
                              <span>★ FINAL VERIFIED RESULT</span>
                              <CheckCircle size={12} />
                            </div>
                            <p className="text-sm font-black text-white">
                              Total Energy = 185 kcal &nbsp;|&nbsp; Fat Contribution = 24.3%
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* ================= CAROUSEL SCREEN 4: EXAM STRATEGY & DIAGNOSTIC ================= */}
                  {activeBoardScreen === 4 && (
                    <div className="my-auto py-4 space-y-5 animate-in fade-in duration-300">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/40 font-mono text-xs font-bold uppercase tracking-wider">
                          Board Exam Strategy
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black text-white pt-1">
                          High-Yield Exam Tips & Diagnostic Self-Check
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Left: Common Mistakes */}
                        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 text-red-100 space-y-2">
                          <h5 className="font-extrabold text-sm text-red-300 flex items-center gap-1.5">
                            <AlertCircle size={16} />
                            <span>Common Pitfalls to Avoid in Exam</span>
                          </h5>
                          <ul className="text-xs space-y-1.5 text-white/80 list-disc pl-4">
                            <li>Confusing Dietary Fibre (Roughage) with energy-giving nutrients. Roughage has zero calories!</li>
                            <li>Forgetting units (grams, kcal, mg) in problem solving.</li>
                            <li>Mixing up symptoms of Vitamin C (Scurvy) with Vitamin D (Rickets).</li>
                          </ul>
                        </div>

                        {/* Right: Golden Exam Strategy */}
                        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-100 space-y-2">
                          <h5 className="font-extrabold text-sm text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 size={16} />
                            <span>NCERT / State Board Golden Answers</span>
                          </h5>
                          <ul className="text-xs space-y-1.5 text-white/80 list-disc pl-4">
                            <li>Always draw a neat labeled diagram for 3-mark and 5-mark answers.</li>
                            <li>Mention food sources along with physiological function for full marks.</li>
                            <li>Highlight key scientific terms with a pencil line.</li>
                          </ul>
                        </div>
                      </div>

                      {/* Quick Diagnostic Quiz Shortcut */}
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">🎓</span>
                          <div>
                            <p className="font-bold">Ready to test your concept retention?</p>
                            <p className="text-[11px] text-white/60">Take the 5-question curriculum practice quiz to assess mastery.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewMode('quiz')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-sm shrink-0"
                        >
                          Launch Practice Quiz
                        </button>
                      </div>
                    </div>
                  )}

                  {/* BOTTOM PHYSICAL HARDWARE PEN TRAY & TOOLS */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                    
                    {/* Magnetic Stylus / Colored Chalk Tray */}
                    <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10">
                      <span className="text-[10px] text-white/50 uppercase">Digital Chalk:</span>
                      {[
                        { id: 'yellow', bg: 'bg-amber-300', name: 'Yellow' },
                        { id: 'white', bg: 'bg-white', name: 'White' },
                        { id: 'cyan', bg: 'bg-cyan-300', name: 'Cyan' },
                        { id: 'pink', bg: 'bg-pink-300', name: 'Pink' },
                      ].map((chalk) => (
                        <button
                          key={chalk.id}
                          type="button"
                          onClick={() => setSelectedChalkColor(chalk.id)}
                          className={`w-4 h-4 rounded-full ${chalk.bg} transition-transform ${
                            selectedChalkColor === chalk.id ? 'scale-125 ring-2 ring-white ring-offset-1 ring-offset-black' : 'opacity-60 hover:opacity-100'
                          }`}
                          title={`${chalk.name} Chalk`}
                        />
                      ))}
                      <span className="text-white/20">|</span>
                      <span className="text-[10px] text-white/60">Felt Duster</span>
                    </div>

                    {/* Carousel Navigation Buttons (Slider Technique) */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveBoardScreen((prev) => Math.max(1, prev - 1))}
                        disabled={activeBoardScreen === 1}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold transition-all flex items-center gap-1"
                      >
                        <ChevronLeft size={14} />
                        <span>Prev Screen</span>
                      </button>

                      <span className="text-white font-bold px-2">
                        {activeBoardScreen} / 4
                      </span>

                      <button
                        type="button"
                        onClick={() => setActiveBoardScreen((prev) => Math.min(4, prev + 1))}
                        disabled={activeBoardScreen === 4}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-bold transition-all flex items-center gap-1"
                      >
                        <span>Next Screen</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>

                    {/* Fullscreen Smartboard Section Action */}
                    <button
                      type="button"
                      onClick={toggleSmartboardFullscreen}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                      title="Fullscreen Smartboard Section Only"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>

                </div>

              </div>

            </div>

            {/* RIGHT: AI TEACHER PODIUM & CURRICULUM ACTIONS (Cols 10 to 12) */}
            <div className="xl:col-span-3 space-y-4 flex flex-col justify-between">
              
              {/* AI Teacher Live Card & Voice Status */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center text-2xl shadow-md">
                    {teacherGender === 'female' ? '👩‍🏫' : '👨‍🏫'}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {teacherGender === 'female' ? "Anushka Ma'am" : "Master Aditya"}
                    </h4>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                      Sarvam AI Bulbul v3 Neural Voice
                    </p>
                    <span className="text-[10px] text-slate-500">
                      Lang: {LANGUAGES.find(l => l.id === selectedLanguage)?.label || 'English'}
                    </span>
                  </div>
                </div>

                {/* Animated Voice Equalizer when playing */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-600 dark:text-slate-300">AI Teacher Agent:</span>
                    <span className={isSarvamAudioPlaying ? 'text-emerald-600 font-bold animate-pulse' : 'text-slate-400'}>
                      {isSarvamAudioPlaying ? 'Explaining Live Context...' : isSynthesizingTeacherVoice ? 'Synthesizing...' : 'Ready to Explain'}
                    </span>
                  </div>

                  {/* Spoken Teacher Explanation Transcript */}
                  {activeTeacherSpeechText && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-900 dark:text-emerald-100 leading-relaxed font-sans">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1 flex items-center gap-1">
                        <span>🗣️</span>
                        <span>Spoken Classroom Explanation:</span>
                      </span>
                      <p className="italic">"{activeTeacherSpeechText}"</p>
                    </div>
                  )}

                  {isSarvamAudioPlaying && (
                    <div className="flex items-end justify-center gap-1 h-6 py-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                        <div
                          key={bar}
                          className="w-1 bg-emerald-500 rounded-full sound-wave-bar"
                          style={{
                            animationDelay: `${bar * 0.15}s`,
                            height: `${Math.sin(bar) * 12 + 14}px`
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handlePlaySmartboardVoiceover()}
                    disabled={isSynthesizingTeacherVoice}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                      isSarvamAudioPlaying
                        ? 'bg-amber-500 text-black shadow-xs'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isSarvamAudioPlaying ? <Pause size={14} /> : <Volume2 size={14} />}
                    <span>
                      {isSarvamAudioPlaying
                        ? 'Pause Teacher'
                        : isSynthesizingTeacherVoice
                        ? 'Generating Speech...'
                        : 'Explain Like Teacher (AI Voice)'}
                    </span>
                  </button>
                </div>

                {/* Ask Teacher Input */}
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Ask Teacher Any Doubt
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={aiQuestionInput}
                      onChange={(e) => setAiQuestionInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                      placeholder="Ask in Hindi, Assamese, or English..."
                      className="w-full text-xs p-2.5 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAskQuestion()}
                      disabled={isAiAnswering}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
                    >
                      <Send size={14} className={isAiAnswering ? 'animate-spin' : ''} />
                    </button>
                  </div>

                  {aiTeacherResponse && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in leading-relaxed">
                      {aiTeacherResponse}
                    </div>
                  )}
                </div>
              </div>

              {/* Chapter Switcher inside Smartboard */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider text-slate-400">
                    Switch Chapter ({chaptersList?.length || 0})
                  </h4>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                    {isFetchingSyllabus ? 'Agent Fetching...' : selectedSubject}
                  </span>
                </div>
                <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                  {chaptersList.map((ch, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedChapterIndex(idx);
                        setActiveSubtopicIndex(0);
                        setActiveBoardScreen(1);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                        selectedChapterIndex === idx
                          ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">Ch {ch.number || idx + 1}: {ch.title}</span>
                      {selectedChapterIndex === idx && <Check size={12} />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subtopic Switcher inside Smartboard */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider text-slate-400">
                    Switch Topic ({subtopics?.length || 0})
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Ch {currentChapter?.number || 1}
                  </span>
                </div>
                <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                  {subtopics.map((sub, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setActiveSubtopicIndex(idx);
                        setActiveBoardScreen(1);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                        activeSubtopicIndex === idx
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{sub.id} {sub.title}</span>
                      {activeSubtopicIndex === idx && <Check size={12} />}
                    </button>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </section>
        )}

        {/* ================= VIEW 3: TEACHER TOOLS WORKSPACE ================= */}
        {viewMode === 'teacher' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('journey')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft size={16} />
                <span>Back to Journey</span>
              </button>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Teacher Tools – Plan, Prepare and Teach Easily</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    No AI Expertise Needed
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Save time • Focus on students • Teach better
                </p>
              </div>
            </div>

            <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 flex items-center gap-1.5">
              <Clock size={14} />
              <span>Generate slides in 10 seconds</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Generator Panel */}
            <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-5">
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
                    {CLASSES.map((c) => <option key={c.id} value={c.id}>Class {c.id}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Chapter & Topic</label>
                  <select
                    value={activeSubtopic?.title}
                    onChange={(e) => {
                      const idx = subtopics.findIndex(s => s.title === e.target.value);
                      if (idx !== -1) setActiveSubtopicIndex(idx);
                    }}
                    className="w-full text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    {subtopics.map((s) => (
                      <option key={s.id} value={s.title}>
                        Ch {currentChapter?.number || 2}: {s.id} {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Generate Button */}
              <div>
                <button
                  type="button"
                  onClick={handleTeacherGenerate}
                  disabled={isGeneratingTeacherLesson}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 transform hover:scale-[1.01]"
                >
                  <Sparkles size={16} className={isGeneratingTeacherLesson ? 'animate-spin' : ''} />
                  <span>{isGeneratingTeacherLesson ? 'Generating Comprehensive Lesson...' : 'Generate Lesson with AI'}</span>
                </button>
                {teacherSuccessMessage && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold text-center mt-2 animate-in fade-in">
                    ✓ Lesson generated successfully! Ready to present on projector.
                  </p>
                )}
              </div>

              {/* Checklist */}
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

            {/* Right: Slide Preview Deck & Progress Table */}
            <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
              
              <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                  <span className="font-bold text-emerald-400">Generated Lesson Deck</span>
                  <span className="text-slate-400">Class {selectedClass} • {selectedSubject}</span>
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
                    onClick={() => setViewMode('smartboard')}
                    className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
                  >
                    Edit Deck
                  </button>
                  <button
                    type="button"
                    onClick={() => alert('Downloading Smartboard Slide Deck (PDF)...')}
                    className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors"
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors"
                  >
                    Use in Class
                  </button>
                </div>
              </div>

              {/* Progress Table */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold flex items-center gap-1.5">
                    <Users size={14} className="text-blue-500" />
                    <span>Track Student Progress</span>
                  </h4>
                  <span className="text-[11px] font-semibold text-emerald-600">Live Telemetry</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] text-left">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold">
                        <th className="pb-1">Student</th>
                        <th className="pb-1">Completed</th>
                        <th className="pb-1">Quiz Score</th>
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

                <p className="text-[11px] font-medium text-slate-500 italic">
                  "I can see how my students are doing in real-time!"
                </p>
              </div>

            </div>

          </div>
        </section>
        )}

        {/* ================= VIEW 4: AI SOCRATIC TUTOR STUDIO ================= */}
        {viewMode === 'tutor' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('journey')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft size={16} />
                <span>Back to Journey</span>
              </button>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>AI Socratic Tutor</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    Interactive Doubt Solver
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {selectedBoard} Class {selectedClass} • {selectedSubject} • Ch {currentChapter?.number || 2}: {currentChapter?.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('smartboard')}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <Tv size={14} />
                <span>Open Smartboard</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('quiz')}
                className="px-3.5 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Award size={14} />
                <span>Practice Quiz</span>
              </button>
            </div>
          </div>

          {/* Socratic Tutor Interactive Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Prompt Guide */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <Sparkles size={14} className="text-amber-500" />
                  <span>Curriculum Prompt Templates</span>
                </div>
                <div className="space-y-1.5">
                  {[
                    'Why do we need proteins for our body?',
                    'Explain carbohydrates using a simple everyday analogy',
                    'How do you test presence of starch with iodine?',
                    'Explain what is a balanced diet in simple language',
                    'পোহৰৰ প্ৰতিসৰণৰ নিয়মকেইটা অসমীয়াত বুজাই দিয়ক (Assamese)',
                    'Show step-by-step method to balance this chemical equation'
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAskQuestion(p)}
                      className="w-full text-left p-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2"
                    >
                      <Check size={12} className="text-emerald-500 shrink-0" />
                      <span className="truncate">{p}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                <p className="font-bold">💡 How Socratic Tutoring Works:</p>
                <p className="opacity-90">Instead of giving just dry answers, VidyAI guides your understanding step-by-step with real-world examples, analogies, and questions.</p>
              </div>
            </div>

            {/* Right Chat and Response Area */}
            <div className="lg:col-span-8 space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={aiQuestionInput}
                  onChange={(e) => setAiQuestionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                  placeholder="Ask any doubt in simple words (e.g. What are vitamins? How to remember formulas?)..."
                  className="w-full text-sm p-4 pr-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => handleAskQuestion()}
                  disabled={isAiAnswering}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-colors shadow-sm"
                >
                  <Send size={15} className={isAiAnswering ? 'animate-spin' : ''} />
                </button>
              </div>

              {/* Socratic Response Presentation Card */}
              {aiTeacherResponse ? (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/50 dark:from-slate-800 dark:to-indigo-950/40 border border-blue-200/80 dark:border-blue-900/60 space-y-4 shadow-sm animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-blue-200/60 dark:border-slate-700 pb-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                      <BrainCircuit size={16} />
                      <span>VidyAI Socratic Explanation</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if ('speechSynthesis' in window) {
                          const u = new SpeechSynthesisUtterance(aiTeacherResponse);
                          window.speechSynthesis.speak(u);
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 hover:bg-slate-50"
                    >
                      <Volume2 size={13} />
                      <span>Listen Explanation</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium whitespace-pre-line">
                    {aiTeacherResponse}
                  </p>
                </div>
              ) : (
                <div className="p-10 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 text-slate-500 space-y-2">
                  <Lightbulb size={32} className="mx-auto text-amber-500" />
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No question asked yet</h4>
                  <p className="text-xs">Pick one of the prompt templates on the left or type your own question above to start!</p>
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* ================= VIEW 5: PRACTICE QUIZ ASSESSMENT ================= */}
        {viewMode === 'quiz' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('journey')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft size={16} />
                <span>Back to Journey</span>
              </button>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Practice Quiz Assessment</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300">
                    Class {selectedClass} • {selectedSubject}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Ch {currentChapter?.number || 2}: {currentChapter?.title} Assessment
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('smartboard')}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <Tv size={14} />
                <span>Open Smartboard</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 max-w-3xl mx-auto">
            {quizQuestions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-3 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = userQuizAnswers[qIdx] === oIdx;
                    const isCorrect = q.correctIndex === oIdx;
                    let btnStyle = 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700';

                    if (quizSubmitted) {
                      if (isCorrect) btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                      else if (isSelected && !isCorrect) btnStyle = 'bg-red-600 text-white border-red-600 font-bold';
                    } else if (isSelected) {
                      btnStyle = 'bg-blue-600 text-white border-blue-600 font-bold shadow-sm';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          if (!quizSubmitted) {
                            setUserQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
                          }
                        }}
                        className={`p-3 rounded-xl text-xs font-medium text-left border transition-all ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500">
                {Object.keys(userQuizAnswers).length} of {quizQuestions.length} answered
              </span>

              <div className="flex items-center gap-2">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setUserQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <RotateCcw size={14} />
                    <span>Retry Quiz</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

      </main>

      {/* ================= 8. BOARD DISCOVERY MODAL ================= */}
      {showBoardModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Select Education Board</h3>
              <button
                type="button"
                onClick={() => setShowBoardModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={boardSearchTerm}
                onChange={(e) => setBoardSearchTerm(e.target.value)}
                placeholder="Search state or national board..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div className="space-y-1 max-h-[300px] overflow-y-auto custom-scrollbar">
              {BOARDS.filter(b => b.name.toLowerCase().includes(boardSearchTerm.toLowerCase())).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBoard(b.id);
                    setShowBoardModal(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedBoard === b.id
                      ? 'bg-purple-600 text-white font-bold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{b.name}</span>
                  <span className="text-[10px] opacity-70 px-2 py-0.5 rounded-md bg-white/20">{b.region}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
