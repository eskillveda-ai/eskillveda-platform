import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Presentation,
  Tv,
  FileDown,
  Printer,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Sparkles,
  Volume2,
  Lightbulb,
  Zap,
  Bookmark,
  Layers,
  GraduationCap,
  Eye,
  Workflow,
  Download,
  Share2,
  Eraser,
  PenTool,
  Pointer,
  RotateCcw
} from 'lucide-react';
import GeminiMarkdownRenderer from '../GeminiRenderer/GeminiMarkdownRenderer';
import './InteractiveCanvasStudio.css';

/**
 * Intelligent Slide Parser for LLM Responses
 * Automatically decomposes any AI response into a polished presentation deck
 */
function parseResponseIntoSlides(text, chapterTitle, subject, classLevel) {
  if (!text) {
    return [
      {
        id: 1,
        title: 'Concept Overview',
        badge: 'Introduction',
        content: 'Select an AI response or ask VidyAI a question to load interactive slides.'
      }
    ];
  }

  // Split by main section headers (### or ## or major bullet categories)
  const sections = text.split(/(?=###\s|##\s)/g).filter(s => s.trim().length > 0);

  if (sections.length <= 1) {
    // If no explicit markdown headers, split by double newlines or numbered steps
    const stepSections = text.split(/(?=\d+\.\s|\*\*Step\s)/g).filter(s => s.trim().length > 0);
    if (stepSections.length > 1) {
      return stepSections.map((sec, idx) => {
        const firstLine = sec.trim().split('\n')[0].replace(/[*#`]/g, '').slice(0, 45);
        return {
          id: idx + 1,
          title: `Step ${idx + 1}: ${firstLine || 'Core Explanation'}`,
          badge: `Part ${idx + 1}`,
          content: sec.trim()
        };
      });
    }
  }

  if (sections.length > 0) {
    const slides = sections.map((sec, idx) => {
      const lines = sec.trim().split('\n');
      const headerLine = lines[0].replace(/^#+\s*/, '').replace(/[*`]/g, '');
      const body = lines.slice(1).join('\n').trim() || lines[0];

      let badge = 'Key Concept';
      if (/formula|derivation|equation|math/i.test(headerLine)) badge = '⚡ Formula & Math';
      else if (/example|real-world|analogy/i.test(headerLine)) badge = '🔍 Visual Analogy';
      else if (/step|process|method/i.test(headerLine)) badge = '📋 Step Breakdown';
      else if (/takeaway|summary|quiz|check/i.test(headerLine)) badge = '💡 Exam Takeaway';

      return {
        id: idx + 1,
        title: headerLine || `Concept Part ${idx + 1}`,
        badge,
        content: body.length > 0 ? body : sec
      };
    });

    // Add intro overview slide if there are multiple slides
    const introSlide = {
      id: 0,
      title: `${chapterTitle || subject} — Concept Deck`,
      badge: `Class ${classLevel || '10'} • ${subject || 'Science'}`,
      content: `Welcome to the **Interactive Concept Deck**!\n\nThis presentation breaks down the topic into **${slides.length} structured visual slides** with LaTeX mathematical formulas, visual diagrams, and syllabus takeaways.\n\n*Use the arrow keys or controls below to navigate.*`,
      isIntro: true
    };

    return [introSlide, ...slides];
  }

  return [
    {
      id: 1,
      title: chapterTitle || 'Concept Breakdown',
      badge: 'Visual Summary',
      content: text
    }
  ];
}

export default function InteractiveCanvasStudio({
  responseContent,
  chapter,
  subject = 'Science',
  classLevel = '10',
  board = 'CBSE',
  onClose,
  initialMode = 'smartboard'
}) {
  const [activeTab, setActiveTab] = useState(initialMode); // 'smartboard' | 'slides' | 'pdf'
  const [slideIndex, setSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [chalkColor, setChalkColor] = useState('#38bdf8'); // '#38bdf8' | '#fde047' | '#4ade80' | '#f43f5e' | '#ffffff'
  const [isLaserPointerActive, setIsLaserPointerActive] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const studioRef = useRef(null);

  const rawText = responseContent || `### 🎓 VidyAI Concept Blueprint\n\nAsk any question, formula derivation, or upload a textbook photo to generate interactive visual slides, smartboard notes, and printable worksheets!`;

  // Parse slides
  const slides = useMemo(() => {
    return parseResponseIntoSlides(rawText, chapter?.title, subject, classLevel);
  }, [rawText, chapter, subject, classLevel]);

  // Ensure current slide index is valid
  const currentSlide = slides[slideIndex] || slides[0];

  const handleNextSlide = () => {
    if (slideIndex < slides.length - 1) {
      setSlideIndex(prev => prev + 1);
    }
  };

  const handlePrevSlide = () => {
    if (slideIndex > 0) {
      setSlideIndex(prev => prev - 1);
    }
  };

  // Keyboard navigation for presentation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeTab === 'slides') {
        if (e.key === 'ArrowRight' || e.key === 'Space') {
          handleNextSlide();
        } else if (e.key === 'ArrowLeft') {
          handlePrevSlide();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, slideIndex, slides.length]);

  const handleCopyNote = () => {
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleTextToSpeech = (text) => {
    if (!window.speechSynthesis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const clean = text.replace(/[*#>`$]/g, '').slice(0, 400);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleMouseMoveBoard = (e) => {
    if (!isLaserPointerActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <div
      ref={studioRef}
      className={`interactive-canvas-studio ${isFullscreen ? 'fullscreen-studio' : ''} theme-smartboard`}
    >
      {/* 1. TOP DOCK / MODE SELECTOR */}
      <div className="studio-top-bar">
        <div className="studio-mode-pills">
          <button
            type="button"
            onClick={() => setActiveTab('smartboard')}
            className={`studio-pill-btn ${activeTab === 'smartboard' ? 'active' : ''}`}
          >
            <Tv size={14} />
            <span>SmartBoard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('slides')}
            className={`studio-pill-btn ${activeTab === 'slides' ? 'active' : ''}`}
          >
            <Presentation size={14} />
            <span>Slides ({slides.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pdf')}
            className={`studio-pill-btn ${activeTab === 'pdf' ? 'active' : ''}`}
          >
            <FileDown size={14} />
            <span>PDF Worksheet</span>
          </button>
        </div>

        <div className="studio-header-actions">
          <button
            type="button"
            onClick={() => handleTextToSpeech(activeTab === 'slides' ? currentSlide.content : rawText)}
            className={`studio-icon-btn ${isSpeaking ? 'speaking' : ''}`}
            title="Read Aloud"
          >
            <Volume2 size={14} />
          </button>

          <button
            type="button"
            onClick={handleCopyNote}
            className="studio-icon-btn"
            title="Copy Note Content"
          >
            {copied ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="studio-icon-btn"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* 2. MAIN CANVAS VIEWPORT */}
      <div className="studio-viewport">

        {/* ---------------- A. SMARTBOARD / CHALKBOARD VIEW ---------------- */}
        {activeTab === 'smartboard' && (
          <div
            className="smartboard-container"
            onMouseMove={handleMouseMoveBoard}
          >
            {/* Board Frame & Tools Header */}
            <div className="smartboard-tool-shelf">
              <div className="smartboard-brand">
                <GraduationCap size={15} style={{ color: chalkColor }} />
                <span>eSkillVeda Digital SmartBoard</span>
                <span className="smartboard-board-tag">{board} Class {classLevel}</span>
              </div>

              <div className="smartboard-chalk-colors">
                <span className="chalk-label">Chalk Accent:</span>
                {[
                  { color: '#38bdf8', label: 'Cyan' },
                  { color: '#fde047', label: 'Yellow' },
                  { color: '#4ade80', label: 'Green' },
                  { color: '#f43f5e', label: 'Coral' },
                  { color: '#ffffff', label: 'White' }
                ].map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setChalkColor(c.color)}
                    className={`chalk-dot ${chalkColor === c.color ? 'active' : ''}`}
                    style={{ backgroundColor: c.color }}
                    title={`${c.label} Chalk`}
                  />
                ))}

                <button
                  type="button"
                  onClick={() => setIsLaserPointerActive(!isLaserPointerActive)}
                  className={`smartboard-tool-toggle ${isLaserPointerActive ? 'active' : ''}`}
                  title="Toggle Laser Pointer"
                >
                  <Pointer size={13} />
                  <span>Laser</span>
                </button>
              </div>
            </div>

            {/* Blackboard Slate Surface */}
            <div className="smartboard-slate">
              {isLaserPointerActive && (
                <div
                  className="laser-glow-dot"
                  style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
                />
              )}

              <div className="smartboard-heading-block" style={{ borderLeftColor: chalkColor }}>
                <h3 className="smartboard-chapter-title">
                  {chapter?.title || `${subject} Core Concepts`}
                </h3>
                <span className="smartboard-topic-subtitle">
                  Interactive Lesson Grounding • Class {classLevel} {subject}
                </span>
              </div>

              {/* Slate Markdown with KaTeX & Visual Diagrams */}
              <div className="smartboard-content-area" style={{ '--chalk-active': chalkColor }}>
                <GeminiMarkdownRenderer text={rawText} />
              </div>

              {/* Wooden Chalk Shelf Bottom */}
              <div className="smartboard-bottom-trough">
                <div className="chalk-stick" style={{ background: '#fde047' }} />
                <div className="chalk-stick" style={{ background: '#38bdf8' }} />
                <div className="chalk-stick" style={{ background: '#ffffff' }} />
                <div className="board-duster" />
                <span className="smartboard-instruction">
                  💡 Tip: Click on any formula or diagram to inspect variable definitions and SI units.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- B. INTERACTIVE PRESENTATION SLIDES ---------------- */}
        {activeTab === 'slides' && (
          <div className="slides-container">
            <div className="slide-card">
              <div className="slide-header">
                <div className="slide-badge-row">
                  <span className="slide-counter-badge">Slide {slideIndex + 1} of {slides.length}</span>
                  <span className="slide-topic-badge">{currentSlide.badge}</span>
                </div>
                <h2 className="slide-title">{currentSlide.title}</h2>
              </div>

              <div className="slide-body">
                <GeminiMarkdownRenderer text={currentSlide.content} />
              </div>

              <div className="slide-footer">
                <div className="slide-nav-controls">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    disabled={slideIndex === 0}
                    className="slide-btn secondary"
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  <div className="slide-dots-stepper">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        className={`slide-step-dot ${slideIndex === idx ? 'active' : ''}`}
                        title={`Jump to Slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextSlide}
                    disabled={slideIndex === slides.length - 1}
                    className="slide-btn primary"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- C. PDF WORKSHEET & PRINTABLE STUDY SHEET ---------------- */}
        {activeTab === 'pdf' && (
          <div className="pdf-view-container">
            <div className="pdf-toolbar">
              <div className="pdf-info-text">
                <FileDown size={15} style={{ color: '#0284c7' }} />
                <span>Classroom Study Handout & Homework Worksheet</span>
              </div>
              <button
                type="button"
                onClick={handlePrintPDF}
                className="pdf-print-action-btn"
              >
                <Printer size={15} />
                <span>Print / Save as PDF</span>
              </button>
            </div>

            {/* Printable Paper Sheet */}
            <div className="pdf-page-sheet printable-area">
              {/* Institution & Classroom Header */}
              <div className="pdf-sheet-header">
                <div className="pdf-brand-row">
                  <div>
                    <h2 className="pdf-school-name">eSkillVeda AI Smart Classroom</h2>
                    <p className="pdf-curriculum-meta">{board} • Class {classLevel} • {subject}</p>
                  </div>
                  <div className="pdf-verified-badge">
                    <Check size={13} />
                    <span>Curriculum Verified</span>
                  </div>
                </div>

                <div className="pdf-student-details-grid">
                  <div className="pdf-field-row">
                    <span className="pdf-label">Topic:</span>
                    <span className="pdf-value">{chapter?.title || subject}</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Student Name:</span>
                    <span className="pdf-line-fill">_______________________</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Date:</span>
                    <span className="pdf-value">{new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Score / Remarks:</span>
                    <span className="pdf-line-fill">______ / 100</span>
                  </div>
                </div>
              </div>

              {/* Handout Body */}
              <div className="pdf-sheet-body">
                <GeminiMarkdownRenderer text={rawText} />
              </div>

              {/* Handout Footer */}
              <div className="pdf-sheet-footer">
                <span>eSkillVeda AI Learning Platform • Empowering Northeast Schools through AI Skill Development</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
