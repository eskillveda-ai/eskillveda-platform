import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  BookOpen, 
  Search, 
  ChevronRight, 
  ChevronLeft, 
  Copy, 
  Check, 
  RotateCcw, 
  Compass, 
  Cpu, 
  ArrowLeft, 
  Trash2,
  Lightbulb,
  Workflow,
  HelpCircle,
  ArrowUp,
  Plus,
  Code2,
  CheckCircle2,
  Circle,
  X,
  Maximize2,
  Minimize2,
  ArrowDown,
  Layers,
  Map,
  Tv,
  MessageSquare,
  ShieldCheck,
  Zap,
  CheckSquare
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import VisualFlowDiagram from './VisualFlowDiagram';
import { useAuth } from '../../../contexts/AuthContext';
import toast from 'react-hot-toast';

const GEMINI_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) ||
  "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";

const CALLABLE_MODELS = [
  "gemini-3.8-flash",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash"
];

// Call Google Gemini API with fallback across flash models
async function callGemini(prompt, systemInstruction = "") {
  let lastError = null;

  for (const model of CALLABLE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const fullText = systemInstruction 
        ? `${systemInstruction}\n\nStudent Inquiry: ${prompt}` 
        : prompt;

      const payload = {
        contents: [
          {
            role: "user",
            parts: [{ text: fullText }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2800
        }
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('')?.trim();
      if (text) {
        return { text, modelUsed: model };
      }
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError || new Error("Failed to connect to Google Gemini AI Tutor.");
}

// Pedagogical tutoring modes
const TUTOR_MODES = [
  {
    id: 'socratic',
    label: 'Socratic Tutor',
    icon: MessageSquare,
    badge: 'Concept Mastery',
    desc: 'Deep conceptual explanations with analogies and guided questioning'
  },
  {
    id: 'diagrams',
    label: 'Architecture & Flows',
    icon: Workflow,
    badge: 'Interactive Canvas',
    desc: 'Interactive node-and-edge architecture diagrams, dataflows, and system graphs'
  },
  {
    id: 'code',
    label: 'Hands-on Code Lab',
    icon: Code2,
    badge: 'Implementation',
    desc: 'Production-ready code snippets, unit tests, and engineering patterns'
  },
  {
    id: 'interview',
    label: 'Interview & Quiz',
    icon: HelpCircle,
    badge: 'Assessment',
    desc: 'MNC technical interview questions, trade-offs, and interactive quizzes'
  }
];

const AITutorStudio = ({ 
  course, 
  onBack, 
  onViewMindmap, 
  onViewPlayer, 
  onAllCourses, 
  initialTopic = null 
}) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTopicQuery, setSearchTopicQuery] = useState('');
  const [activeMode, setActiveMode] = useState('socratic');
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      const stored = localStorage.getItem(`completed_topics_${course?.id || 'gen'}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Flatten syllabus topics from course modules
  const allTopics = useMemo(() => {
    if (!course?.modules) return [];
    const list = [];
    course.modules.forEach((mod, modIdx) => {
      const modTitle = mod.title || `Module ${modIdx + 1}`;
      if (mod.topics && Array.isArray(mod.topics)) {
        mod.topics.forEach((top, topIdx) => {
          const tTitle = typeof top === 'string' ? top : (top.title || `Topic ${topIdx + 1}`);
          const tDesc = typeof top === 'object' ? (top.description || '') : '';
          list.push({
            id: `mod-${modIdx}-top-${topIdx}`,
            title: tTitle,
            description: tDesc,
            moduleTitle: modTitle,
            moduleIndex: modIdx + 1,
            subtopics: typeof top === 'object' ? top.subtopics : []
          });
        });
      } else {
        list.push({
          id: `mod-${modIdx}`,
          title: modTitle,
          description: mod.description || '',
          moduleTitle: modTitle,
          moduleIndex: modIdx + 1
        });
      }
    });
    return list;
  }, [course]);

  // Active topic focus (changes pedagogical context without clearing conversation)
  const [selectedTopic, setSelectedTopic] = useState(() => {
    if (initialTopic) {
      const match = allTopics.find(t => t.title.toLowerCase() === (initialTopic.title || '').toLowerCase());
      return match || initialTopic;
    }
    return allTopics[0] || {
      title: course?.title || "Foundations & Architecture",
      moduleTitle: "Module 1",
      description: course?.subtitle || ""
    };
  });

  // Persistent conversation feed
  const [messages, setMessages] = useState(() => {
    const defaultTopic = initialTopic?.title || allTopics[0]?.title || course?.title || "Core Foundations";
    return [
      {
        id: 'welcome-init',
        sender: 'bot',
        content: `👋 Hello${user?.name ? ' ' + user.name.split(' ')[0] : ''}! I am your **eSkillVeda AI Tutor Studio** powered by **Google Gemini 3.8 Flash**.\n\nI am currently focused on **${defaultTopic}**.\n\n### How I can guide your learning:\n- **Conceptual Clarity:** Ask me why algorithms, formulas, or system architectures work.\n- **Interactive Visual Diagrams:** Request detailed **architectural diagrams** with zoom, pan, and real component topology.\n- **Industrial Code:** Ask for production-grade code examples with best practices.\n- **Interview Prep:** Practice challenging mock interview questions and interactive quizzes.\n\nWhat would you like to master first?`,
        model: 'gemini-3.8-flash',
        topicFocus: defaultTopic,
        mode: 'socratic',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [inputMessage, setInputMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);

  // Dedicated container scroll refs (prevents window scrolling)
  const chatScrollContainerRef = useRef(null);
  const isAutoScrollEnabledRef = useRef(true);
  const textareaRef = useRef(null);

  // Monitor scroll position of internal chat container
  const handleChatScroll = () => {
    if (!chatScrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatScrollContainerRef.current;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    
    // If student scrolls up > 120px, pause automatic scrolling to let them read comfortably
    const isAtBottom = distanceFromBottom < 120;
    isAutoScrollEnabledRef.current = isAtBottom;
    setShowScrollBottomBtn(!isAtBottom);
  };

  // Internal smooth scroll to bottom (never touches document/window scroll!)
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    if (!chatScrollContainerRef.current) return;
    chatScrollContainerRef.current.scrollTo({
      top: chatScrollContainerRef.current.scrollHeight,
      behavior
    });
  }, []);

  // Scroll to bottom when a message is added IF auto-scroll is enabled
  useEffect(() => {
    if (isAutoScrollEnabledRef.current) {
      scrollToBottom('smooth');
    }
  }, [messages, scrollToBottom]);

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [inputMessage]);

  // Toggle topic completion checkmark
  const toggleTopicCompletion = (topicId) => {
    setCompletedTopics(prev => {
      const next = prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId];
      try {
        localStorage.setItem(`completed_topics_${course?.id || 'gen'}`, JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
      return next;
    });
  };

  // Build System Prompt according to active learning mode
  const buildSystemPrompt = (topic, mode) => {
    const modeInstructions = {
      socratic: `MODE: SOCRATIC TUTOR & CONCEPTUAL MASTERY.
- Break down concepts using intuitive analogies, first principles, and step-by-step logic.
- Use clear Markdown headings (## and ###), bold terms, and bullet points.
- Conclude with a quick thought-provoking reflection question for the student.`,

      diagrams: `MODE: ARCHITECTURE & VISUAL WORKFLOWS.
- Prioritize architectural clarity, component interaction, and visual system design.
- ALWAYS generate an architectural flowchart diagram in a \`\`\`mermaid code block using clean node and edge connections:
\`\`\`mermaid
flowchart LR
    A[Client Interface] -->|Requests| B[API Gateway]
    B --> C[Processing Engine]
    B --> D[Auth Service]
    C --> E[(Primary Database)]
    C --> F[Output Service]
\`\`\`
- Follow the visual diagram with a concise breakdown explaining each component, data inputs, outputs, and system trade-offs.`,

      code: `MODE: HANDS-ON CODE LAB & IMPLEMENTATION.
- Provide clean, robust, commented code examples with industry best practices.
- Highlight common edge cases, performance trade-offs, and configuration instructions.
- Use fenced code blocks with proper language tags (e.g. \`\`\`python, \`\`\`javascript).`,

      interview: `MODE: TECHNICAL INTERVIEW & EXAM PREPARATION.
- Format responses as high-impact MNC technical interview questions.
- Provide structured answers using the STAR method / engineering trade-off analysis.
- Include a 3-question multiple-choice quiz with explanations for each option.`
    };

    return `You are eSkillVeda's premier AI Tutor powered by Google Gemini 3.8 Flash.
The student is learning in the AI Tutor Studio console:
Course: "${course?.title || 'Advanced Masterclass'}"
Category: "${course?.category || 'Engineering'}"
Active Topic Focus: "${topic?.title || 'General'}" (Module: "${topic?.moduleTitle || 'Curriculum'}")
Topic Description: "${topic?.description || ''}"

${modeInstructions[mode] || modeInstructions.socratic}

GENERAL STANDARDS:
1. Deliver crisp, executive, professional, and visually engaging explanations.
2. Structure information with neat headings and bullet points. Avoid monolithic paragraphs.
3. If providing a Mermaid diagram, verify valid Mermaid syntax.
4. When writing code, provide production-ready solutions.`;
  };

  // Send message
  const handleSendMessage = async (textToSend) => {
    const prompt = (textToSend || inputMessage).trim();
    if (!prompt || isGenerating) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      content: prompt,
      topicFocus: selectedTopic?.title,
      mode: activeMode,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    // Always scroll down on explicit user message
    isAutoScrollEnabledRef.current = true;
    setTimeout(() => scrollToBottom('smooth'), 50);

    setIsGenerating(true);

    try {
      const systemPrompt = buildSystemPrompt(selectedTopic, activeMode);
      const { text, modelUsed } = await callGemini(prompt, systemPrompt);

      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        content: text,
        model: modelUsed,
        topicFocus: selectedTopic?.title,
        mode: activeMode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      toast.error('AI Tutor connection error. Please try again.');
      setMessages(prev => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          content: "⚠️ We encountered a temporary delay connecting to Google Gemini 3.8 Flash. Please retry your question or select one of the suggested prompts below.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Start fresh chat
  const handleNewChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        content: `✨ Started a fresh session for **${course?.title || 'Your Course'}**.\n\nActive Topic Focus: **${selectedTopic?.title}** (${TUTOR_MODES.find(m => m.id === activeMode)?.label}).\nHow can I help you master this subject?`,
        model: 'gemini-3.8-flash',
        topicFocus: selectedTopic?.title,
        mode: activeMode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    toast.success('Started fresh session', { icon: '✨' });
  };

  // Clear conversation
  const handleClearChat = () => {
    setMessages([]);
    toast('Conversation cleared', { icon: '🧹' });
  };

  // Select topic
  const handleSelectTopic = (topic) => {
    setSelectedTopic(topic);
    toast(`Focus shifted to: "${topic.title}"`, {
      icon: '🎯',
      duration: 2500,
      style: { background: '#0c53a0', color: '#fff' }
    });
  };

  // Copy text to clipboard
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter topics
  const filteredTopics = useMemo(() => {
    if (!searchTopicQuery.trim()) return allTopics;
    const q = searchTopicQuery.toLowerCase();
    return allTopics.filter(t => 
      t.title.toLowerCase().includes(q) || 
      t.moduleTitle.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q)
    );
  }, [allTopics, searchTopicQuery]);

  // Contextual quick prompt chips based on topic and active mode
  const quickPrompts = useMemo(() => {
    const t = selectedTopic?.title || 'this topic';
    if (activeMode === 'diagrams') {
      return [
        { label: '📊 System Architecture Diagram', prompt: `Generate a comprehensive Mermaid architecture diagram illustrating the end-to-end workflow of "${t}". Explain each component in detail.` },
        { label: '🔄 Sequence Dataflow', prompt: `Draw a Mermaid sequence diagram showing the step-by-step communication between components in "${t}".` },
        { label: '🧩 Component Hierarchy', prompt: `Create a Mermaid class/component diagram showing the modular breakdown of "${t}".` }
      ];
    }
    if (activeMode === 'code') {
      return [
        { label: '💻 Production Code Example', prompt: `Provide a complete, production-ready implementation of "${t}" with clean comments and error handling.` },
        { label: '⚡ Performance Optimizations', prompt: `What are the critical performance bottlenecks and memory/speed optimizations for "${t}"? Include before & after code.` },
        { label: '🧪 Unit Tests & Edge Cases', prompt: `Write comprehensive unit tests and identify top edge cases for "${t}".` }
      ];
    }
    if (activeMode === 'interview') {
      return [
        { label: '🎯 Top 3 MNC Interview Questions', prompt: `What are the top 3 challenging interview questions asked by Tier-1 tech companies on "${t}"? Provide model STAR answers.` },
        { label: '📝 3-Question Knowledge Quiz', prompt: `Quiz me on "${t}" with 3 challenging multiple-choice questions (A, B, C, D). Include detailed answer explanations.` },
        { label: '⚖️ Engineering Trade-offs', prompt: `What are the crucial trade-offs (e.g. latency vs consistency, cost vs reliability) when implementing "${t}"?` }
      ];
    }
    // Default: Socratic mode
    return [
      { label: '💡 Explain Step-by-Step', prompt: `Explain the fundamental concept of "${t}" using an intuitive real-world analogy and step-by-step breakdown.` },
      { label: '📊 Visual Architecture Flow', prompt: `Draw a clear Mermaid flowchart diagram for "${t}" and break down how data moves through the system.` },
      { label: '🏭 Industry Use Cases', prompt: `How is "${t}" implemented in production by industry leaders? Give 2 realistic industrial case studies.` },
      { label: '❓ Check My Understanding', prompt: `Ask me 2 diagnostic questions about "${t}" to evaluate my conceptual mastery.` }
    ];
  }, [selectedTopic, activeMode]);

  // Message content renderer with Markdown, Code Blocks, and Mermaid
  const renderMessageContent = (msg) => {
    if (msg.sender === 'user') {
      return (
        <div className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
          {msg.content}
        </div>
      );
    }

    return (
      <div className="prose dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed space-y-4">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] mt-5 mb-3 pb-1 border-b border-[var(--color-border-subtle)]">
                {children}
              </h2>
            ),
            h2: ({ children }) => (
              <h3 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)] mt-4 mb-2">
                {children}
              </h3>
            ),
            h3: ({ children }) => (
              <h4 className="text-base sm:text-lg font-semibold text-[var(--color-text-primary)] mt-3 mb-1.5 text-[#0c53a0] dark:text-[#38bdf8]">
                {children}
              </h4>
            ),
            p: ({ children }) => (
              <p className="text-[var(--color-text-primary)] leading-relaxed my-2 text-sm sm:text-base">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc pl-5 my-2 space-y-1.5 text-sm sm:text-base text-[var(--color-text-primary)]">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal pl-5 my-2 space-y-1.5 text-sm sm:text-base text-[var(--color-text-primary)]">
                {children}
              </ol>
            ),
            li: ({ children }) => (
              <li className="leading-relaxed">
                {children}
              </li>
            ),
            blockquote: ({ children }) => (
              <div className="my-3 p-3.5 sm:p-4 rounded-xl border-l-4 border-[#0c53a0] bg-[rgba(12,83,160,0.06)] dark:bg-[rgba(12,83,160,0.15)] text-sm sm:text-base">
                {children}
              </div>
            ),
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              const isDiagram = match && (match[1] === 'mermaid' || match[1] === 'flow' || match[1] === 'diagram');
              const codeString = String(children).replace(/\n$/, '');

              if (isDiagram) {
                return (
                  <VisualFlowDiagram chart={codeString} title="Visual Architecture & System Flow" />
                );
              }

              if (inline) {
                return (
                  <code
                    className="px-1.5 py-0.5 rounded-md text-xs sm:text-sm font-mono bg-[rgba(12,83,160,0.1)] text-[#0c53a0] dark:text-[#38bdf8] font-semibold"
                    {...props}
                  >
                    {children}
                  </code>
                );
              }

              return (
                <div className="my-3 rounded-xl overflow-hidden border border-[#1f2937] bg-[#090d16] text-white shadow-sm">
                  <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#111827] border-b border-[#1f2937] text-xs font-mono text-gray-400">
                    <span className="uppercase tracking-wider font-bold">{match?.[1] || 'code'}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(codeString, `c-${Math.random()}`)}
                      className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <Copy size={12} />
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="p-3.5 overflow-x-auto text-xs sm:text-sm font-mono text-gray-200 leading-relaxed m-0">
                    <code>{children}</code>
                  </pre>
                </div>
              );
            }
          }}
        >
          {msg.content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] overflow-hidden font-sans">
      
      {/* ── 1. Unified Clean Studio Header ────────────────────────────────────────── */}
      <header className="h-14 sm:h-16 px-3 sm:px-5 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-3 shrink-0 select-none z-10 shadow-xs">
        
        {/* Left: Back & Course Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack || onViewMindmap}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[#0c53a0] hover:text-[#0c53a0] transition-colors cursor-pointer shrink-0"
            title="Return to Course Roadmap"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Roadmap</span>
          </button>

          <div className="h-4 w-px bg-[var(--color-border-subtle)] hidden sm:block" />

          {/* Course & Topic Identity */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="truncate">
              <span className="text-xs sm:text-sm font-extrabold text-[var(--color-text-primary)] block truncate">
                {course?.title || "eSkillVeda Masterclass"}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)] truncate">
                <span className="truncate">{selectedTopic?.moduleTitle || "Curriculum"}</span>
                <span>•</span>
                <span className="font-semibold text-[#0c53a0] dark:text-[#38bdf8] truncate">
                  {selectedTopic?.title}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Learning Mode Switcher Tabs */}
        <div className="hidden lg:flex items-center p-1 rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">
          {TUTOR_MODES.map((mode) => {
            const Icon = mode.icon;
            const isActive = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setActiveMode(mode.id);
                  toast(`Activated ${mode.label} mode`, { icon: '🎯' });
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0c53a0] text-white shadow-xs'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-surface)]'
                }`}
                title={mode.desc}
              >
                <Icon size={14} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Engine Badge, View Switchers, & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Gemini AI Engine status indicator */}
          <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Gemini 3.8 Flash</span>
          </div>

          {/* View Mode Switchers */}
          {onViewMindmap && (
            <button
              type="button"
              onClick={onViewMindmap}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:text-[#0c53a0] transition-colors cursor-pointer"
              title="Switch to Interactive Mindmap"
            >
              <Map size={13} />
              <span>Mindmap</span>
            </button>
          )}

          {onViewPlayer && (
            <button
              type="button"
              onClick={onViewPlayer}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:text-[#0c53a0] transition-colors cursor-pointer"
              title="Switch to Video Player"
            >
              <Tv size={13} />
              <span>Videos</span>
            </button>
          )}

          {/* New Chat Button */}
          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#0c53a0] text-white hover:bg-[#0a4484] shadow-xs transition-colors cursor-pointer"
            title="Start fresh session"
          >
            <Plus size={14} />
            <span className="hidden sm:inline">New Chat</span>
          </button>

          {/* Clear Button */}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-red-500 border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] transition-colors cursor-pointer"
              title="Clear Conversation"
            >
              <Trash2 size={15} />
            </button>
          )}

          {/* Toggle Sidebar Button */}
          <button
            type="button"
            onClick={() => setSidebarOpen(prev => !prev)}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              sidebarOpen 
                ? 'bg-[#0c53a0]/10 border-[#0c53a0] text-[#0c53a0]' 
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)]'
            }`}
            title={sidebarOpen ? "Hide Syllabus Sidebar" : "Show Syllabus Sidebar"}
          >
            <Layers size={16} />
          </button>
        </div>
      </header>

      {/* ── 2. Studio Body (Sidebar + Conversation Window) ────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        
        {/* ── Left Sidebar: Syllabus & Topic Explorer ─────────────────────────── */}
        <aside 
          className={`shrink-0 flex flex-col bg-[var(--color-bg-surface)] border-r border-[var(--color-border-subtle)] transition-all duration-300 ease-in-out overflow-hidden z-20 ${
            sidebarOpen ? 'w-80 sm:w-88' : 'w-0 border-none'
          }`}
        >
          {/* Sidebar Top: Search & Overview */}
          <div className="p-3 sm:p-4 border-b border-[var(--color-border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0c53a0] dark:text-[#38bdf8]">
                <Compass size={14} />
                <span>Course Curriculum</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[var(--color-text-muted)]">
                {allTopics.length} Topics
              </span>
            </div>

            {/* Topic Search Bar */}
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                type="text"
                placeholder="Search topics or concepts..."
                value={searchTopicQuery}
                onChange={(e) => setSearchTopicQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[#0c53a0]"
              />
              {searchTopicQuery && (
                <button
                  type="button"
                  onClick={() => setSearchTopicQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Mobile Mode Switcher (Visible on smaller screens) */}
            <div className="grid grid-cols-2 gap-1 lg:hidden pt-1">
              {TUTOR_MODES.map((mode) => {
                const Icon = mode.icon;
                const isActive = activeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveMode(mode.id)}
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-bold text-left transition-all ${
                      isActive ? 'bg-[#0c53a0] text-white' : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]'
                    }`}
                  >
                    <Icon size={12} />
                    <span className="truncate">{mode.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllabus Topic List (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-2 sm:p-2.5 space-y-1.5">
            {filteredTopics.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--color-text-muted)]">
                No syllabus topics matching "{searchTopicQuery}"
              </div>
            ) : (
              filteredTopics.map((topic, idx) => {
                const isSelected = selectedTopic?.title === topic.title;
                const isCompleted = completedTopics.includes(topic.id);

                return (
                  <div
                    key={topic.id || idx}
                    onClick={() => handleSelectTopic(topic)}
                    className={`group relative p-2.5 rounded-xl border transition-all cursor-pointer select-none flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-[rgba(12,83,160,0.08)] dark:bg-[rgba(12,83,160,0.2)] border-[#0c53a0] shadow-xs'
                        : 'border-transparent hover:bg-[var(--color-bg-canvas)] hover:border-[var(--color-border-subtle)]'
                    }`}
                  >
                    {/* Completion Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTopicCompletion(topic.id);
                      }}
                      className="mt-0.5 text-[var(--color-text-muted)] hover:text-[#0c53a0] transition-colors shrink-0"
                      title={isCompleted ? "Mark as unmastered" : "Mark as mastered"}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={16} className="text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Circle size={16} />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-bold leading-snug truncate ${
                          isSelected ? 'text-[#0c53a0] dark:text-[#38bdf8]' : 'text-[var(--color-text-primary)]'
                        }`}>
                          {topic.title}
                        </span>
                        {isSelected && (
                          <Sparkles size={12} className="text-[#0c53a0] dark:text-[#38bdf8] shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-[var(--color-text-muted)] block truncate mt-0.5">
                        {topic.moduleTitle}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Sidebar Footer: Mastery Progress */}
          <div className="p-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]">
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="text-[var(--color-text-secondary)]">Mastery Progress</span>
              <span className="text-[#0c53a0] dark:text-[#38bdf8]">
                {completedTopics.length} / {allTopics.length}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--color-border-subtle)] overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#0c53a0] to-emerald-500 transition-all duration-300"
                style={{ width: `${allTopics.length ? (completedTopics.length / allTopics.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        </aside>

        {/* ── Center: Conversation Canvas & Input Dock ───────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[var(--color-bg-canvas)]">
          
          {/* Scrollable Conversation Stream (Zero document-scroll!) */}
          <div 
            ref={chatScrollContainerRef}
            onScroll={handleChatScroll}
            className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
            style={{ overscrollBehavior: 'contain' }}
          >
            <div className="max-w-3xl xl:max-w-4xl mx-auto w-full space-y-6">
              
              {/* Empty state / Welcome Hero */}
              {messages.length === 0 && (
                <div className="text-center py-12 sm:py-16 space-y-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#0c53a0] to-[#0284c7] text-white flex items-center justify-center shadow-lg">
                    <Sparkles size={32} />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-[var(--color-text-primary)] tracking-tight">
                    Welcome to AI Tutor Studio
                  </h1>
                  <p className="max-w-md mx-auto text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
                    Focused on <strong>{selectedTopic?.title}</strong>. Ask conceptual questions, generate Mermaid flowcharts, or inspect code implementations.
                  </p>
                </div>
              )}

              {/* Messages Feed */}
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end w-full">
                      <div className="max-w-[85%] sm:max-w-[80%] rounded-2xl rounded-tr-xs bg-[#0c53a0] text-white p-3.5 sm:p-4 shadow-sm space-y-1.5">
                        {renderMessageContent(msg)}
                        <div className="flex items-center justify-end gap-2 text-[10px] text-white/70 pt-0.5">
                          {msg.topicFocus && (
                            <span className="bg-white/15 px-1.5 py-0.5 rounded text-[10px]">
                              {msg.topicFocus}
                            </span>
                          )}
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                // AI Tutor Message
                return (
                  <div key={msg.id} className="flex items-start gap-3 sm:gap-4 w-full">
                    {/* Tutor Avatar */}
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#0c53a0] to-[#38bdf8] text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <Bot size={18} />
                    </div>

                    {/* Tutor Content Bubble */}
                    <div className="flex-1 min-w-0 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] p-4 sm:p-5 shadow-xs space-y-3">
                      {/* Header bar on each bot turn */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-[var(--color-border-subtle)] gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-extrabold text-[var(--color-text-primary)]">
                            eSkillVeda AI Tutor
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0c53a0]/10 text-[#0c53a0] dark:text-[#38bdf8]">
                            Gemini 3.8 Flash
                          </span>
                          {msg.topicFocus && (
                            <span className="text-[10px] text-[var(--color-text-muted)] hidden sm:inline">
                              • {msg.topicFocus}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                          <span>{msg.timestamp}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="p-1 rounded hover:bg-[var(--color-bg-canvas)] hover:text-[#0c53a0] transition-colors cursor-pointer"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <Check size={14} className="text-emerald-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Rendered Markdown Body */}
                      <div className="text-[var(--color-text-primary)]">
                        {renderMessageContent(msg)}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Generating indicator */}
              {isGenerating && (
                <div className="flex items-start gap-3 sm:gap-4 w-full">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#0c53a0] to-[#38bdf8] text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                    <Bot size={18} />
                  </div>
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs sm:text-sm text-[var(--color-text-secondary)] shadow-xs">
                    <div className="flex gap-1.5 items-center">
                      <span className="w-2 h-2 rounded-full bg-[#0c53a0] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#0284c7] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:0.4s]" />
                    </div>
                    <span className="font-semibold">
                      Gemini 3.8 Flash is analyzing syllabus & synthesizing response...
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Jump to Bottom Button */}
          {showScrollBottomBtn && (
            <button
              type="button"
              onClick={() => scrollToBottom('smooth')}
              className="absolute bottom-28 right-6 z-30 p-2.5 rounded-full bg-[#0c53a0] text-white shadow-lg hover:bg-[#0a4484] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ArrowDown size={14} />
              <span className="hidden sm:inline">Latest</span>
            </button>
          )}

          {/* ── 3. Bottom Pinned Input Console ──────────────────────────────── */}
          <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 sm:px-6 py-3 shrink-0">
            <div className="max-w-3xl xl:max-w-4xl mx-auto w-full space-y-2">
              
              {/* Contextual Quick Prompt Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none">
                {quickPrompts.map((qp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(qp.prompt)}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[#0c53a0] hover:text-[#0c53a0] transition-colors cursor-pointer shrink-0"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>

              {/* Main Input Card */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex flex-col rounded-2xl border-1.5 border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] p-2.5 sm:p-3 shadow-xs focus-within:border-[#0c53a0] transition-colors"
              >
                <textarea
                  ref={textareaRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={1}
                  placeholder={`Ask anything about "${selectedTopic?.title}"... (Press Enter to send)`}
                  className="w-full bg-transparent border-none outline-none resize-none text-xs sm:text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] leading-relaxed max-h-40"
                />

                <div className="flex items-center justify-between pt-2 mt-1 border-t border-[var(--color-border-subtle)]/50">
                  {/* Topic Tag */}
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0c53a0] dark:text-[#38bdf8] bg-[#0c53a0]/8 px-2 py-0.5 rounded-full truncate max-w-[70%]">
                    <Compass size={11} className="shrink-0" />
                    <span className="truncate">Topic: {selectedTopic?.title}</span>
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isGenerating}
                    className="w-8 h-8 rounded-full bg-[#0c53a0] disabled:bg-[var(--color-border-subtle)] text-white flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
                    title="Send message"
                  >
                    <ArrowUp size={16} strokeWidth={2.5} />
                  </button>
                </div>
              </form>

              {/* Subtitle attribution */}
              <p className="text-[10px] sm:text-[11px] text-center text-[var(--color-text-muted)] m-0">
                eSkillVeda AI Tutor Studio • Powered by Google Gemini 3.8 Flash • Socratic Learning Companion
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AITutorStudio;
