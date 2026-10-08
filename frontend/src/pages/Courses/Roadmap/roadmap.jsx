import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  X,
  Send,
  BookOpen,
  Bot,
  ChevronDown,
  ExternalLink,
  Check,
  Loader,
  Search,
  Heart,
  Star,
  Tv,
  Map,
  Sparkles,
  Maximize2,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";

import "./roadmap.css";
import { roadmapData, getCourseRoadmap } from "./data";
import { ottCoursesData } from "../../HomePage/components/OTT/ottCoursesData";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import UdemyCoursePlayer from "../components/UdemyCoursePlayer";
import AITutorStudio from "../components/AITutorStudio";

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "#94a3b8", dot: "#94a3b8" },
  { value: "done", label: "Done", color: "#22c55e", dot: "#22c55e" },
  {
    value: "in_progress",
    label: "In Progress",
    color: "#f59e0b",
    dot: "#f59e0b",
  },
  { value: "skip", label: "Skip", color: "#1e293b", dot: "#334155" },
];

// ─── Explain options ──────────────────────────────────────────────────────────
const EXPLAIN_OPTIONS = [
  {
    label: "Explain the topic",
    prompt: "Please explain this topic clearly and concisely.",
  },
  {
    label: "List the key points",
    prompt:
      "List the most important key points about this topic as bullet points.",
  },
  {
    label: "Summarize the topic",
    prompt: "Give me a brief summary of this topic in 3–4 sentences.",
  },
  {
    label: "Explain like I am five",
    prompt:
      "Explain this topic to me like I'm five years old, using simple analogies.",
  },
  {
    label: "Why is it important?",
    prompt: "Why is this topic important? What happens if I skip it?",
  },
];

// ─── Badge component ──────────────────────────────────────────────────────────
const getResourceItems = (item) => {
  const free = item?.resources?.free || [];
  const paid = item?.resources?.paid || [];
  return [
    ...free.map((resource) => ({ ...resource, tier: "Free" })),
    ...paid.map((resource) => ({ ...resource, tier: "Premium" })),
  ];
};

const resourceMatchesQuery = (resource, query) => {
  const normalized = query.trim().toLowerCase();
  return (
    resource.title.toLowerCase().includes(normalized) ||
    resource.type.toLowerCase().includes(normalized) ||
    resource.tier.toLowerCase().includes(normalized) ||
    (resource.description || "").toLowerCase().includes(normalized)
  );
};

const searchResources = (item, query) => {
  const resources = getResourceItems(item);
  if (!query.trim()) return resources;
  return resources.filter((resource) => resourceMatchesQuery(resource, query));
};

const isResourceQuery = (text) => {
  return /resource|resources|blog|blogs|video|videos|article|articles|link|links|tutorial|guide|course/i.test(
    text || "",
  );
};

const extractTextContent = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(extractTextContent).join(" ");
  if (typeof value === "object") {
    return Object.values(value).map(extractTextContent).join(" ");
  }
  return "";
};

const parseSearchTextResources = (text) => {
  if (!text) return [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const urlRegex = /(https?:\/\/[^\s)]+)/i;
  const results = [];

  lines.forEach((line) => {
    const urlMatch = line.match(urlRegex);
    const url = urlMatch?.[1] || "";
    const title = line
      .replace(urlRegex, "")
      .replace(/^[-•\d.\s]+/, "")
      .trim();
    if (url && title) {
      const lower = line.toLowerCase();
      const type = lower.includes("video")
        ? "Video"
        : lower.includes("blog") || lower.includes("article")
        ? "Article"
        : lower.includes("course")
        ? "Course"
        : "Article";

      results.push({ title, url, type });
    }
  });

  return results;
};

const normalizeTavilyResource = (item) => {
  if (!item) return null;
  const url = item.url || item.link || item.href || item.uri || "";
  const title =
    item.title || item.name || item.headline || item.text || item.description ||
    "Top resource";
  const type = item.type || item.category || item.source || "Article";

  return {
    title: typeof title === "string" ? title : JSON.stringify(title),
    url: typeof url === "string" ? url : "",
    type:
      typeof type === "string"
        ? `${type.charAt(0).toUpperCase()}${type.slice(1)}`
        : "Article",
  };
};

const parseTavilyResponseToResources = (data) => {
  if (!data) return [];
  const list = data?.results || data?.items || data?.hits || data?.documents || [];
  if (Array.isArray(list) && list.length > 0) {
    return list
      .map(normalizeTavilyResource)
      .filter((resource) => resource && resource.url)
      .slice(0, 8);
  }

  const outputText = extractTextContent(
    data?.output || data?.choices?.[0]?.text || data?.answer || data,
  );
  return parseSearchTextResources(outputText).slice(0, 8);
};

const fetchTavilySearchResources = async (query) => {
  const tavilyApiKey = import.meta.env.VITE_TAVILY_API_KEY;
  const tavilyEndpoint = import.meta.env.VITE_TAVILY_ENDPOINT;
  if (!query?.trim() || !tavilyApiKey || !tavilyEndpoint) return [];

  const searchPrompt = `Search for the top resources to learn about: "${query}". Return up to 6 results including blogs, articles, videos, tutorials, and guides. Each result should include a title and a direct URL.`;
  try {
    const response = await fetch(tavilyEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tavilyApiKey}`,
      },
      body: JSON.stringify({
        model: "gemini",
        prompt: searchPrompt,
        max_tokens: 600,
      }),
    });
    const data = await response.json();
    return parseTavilyResponseToResources(data);
  } catch (err) {
    console.error("Tavily search error:", err);
    return [];
  }
};

const formatTavilyResourcesForChat = (resources) => {
  if (!resources || resources.length === 0) return "";
  return [
    "Here are some top resources I found:",
    ...resources.map(
      (resource) =>
        `• ${resource.title} (${resource.type}) — ${resource.url}`,
    ),
  ].join("\n");
};

const formatTavilyResourcesForPrompt = (resources) => {
  if (!resources || resources.length === 0) return "";
  return [
    "Retrieved resources:",
    ...resources.map(
      (resource, index) =>
        `${index + 1}. ${resource.title} (${resource.type}) — ${resource.url}`,
    ),
    "Use these resource links to ground your answer where helpful.",
  ].join("\n");
};

const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";

const callGemini38Flash = async (prompt, systemInstruction = "") => {
  const models = ["gemini-3.8-flash", "gemini-2.5-flash"];
  let lastError = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const fullText = systemInstruction 
        ? `${systemInstruction}\n\nStudent Query: ${prompt}` 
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
          maxOutputTokens: 1200
        }
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errBody = await res.text();
        console.warn(`[Gemini API] ${model} returned HTTP ${res.status}:`, errBody);
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('')?.trim();
      if (text) {
        return text;
      }
    } catch (e) {
      console.warn(`[Gemini API] Request error on ${model}:`, e);
      lastError = e;
    }
  }

  throw lastError || new Error("Failed to generate response from Gemini 3.8 model.");
};

const ResourceBadge = ({ type }) => {
  const colors = {
    Article: { bg: "#fef9c3", text: "#854d0e", border: "#fde047" },
    Video: { bg: "#f0fdf4", text: "#166534", border: "#86efac" },
    Paper: { bg: "#eff6ff", text: "#1e40af", border: "#93c5fd" },
    Course: { bg: "#fef9c3", text: "#854d0e", border: "#fde047" },
  };
  const c = colors[type] || colors.Article;
  return (
    <span
      className="resource-badge"
      style={{
        background: c.bg,
        color: c.text,
        border: `1px solid ${c.border}`,
      }}
    >
      {type}
    </span>
  );
};

// ─── Resources tab content ────────────────────────────────────────────────────
const ResourcesTab = ({ item, statusMap, onStatusChange }) => {
  const [statusOpen, setStatusOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [remoteResources, setRemoteResources] = useState([]);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [topicRemoteResources, setTopicRemoteResources] = useState([]);
  const [topicRemoteLoading, setTopicRemoteLoading] = useState(false);
  const statusKey = `${item?.id || item?.title || "resource"}`;
  const currentStatus = statusMap[statusKey] || STATUS_OPTIONS[0];
  const resources = item?.resources || {};
  const searchResults = useMemo(
    () => searchResources(item, searchQuery),
    [item, searchQuery],
  );
  const hasSearch = searchQuery.trim().length > 0;

  useEffect(() => {
    let active = true;
    if (!hasSearch) {
      setRemoteResources([]);
      setRemoteLoading(false);
      return;
    }

    const tavilyApiKey = import.meta.env.VITE_TAVILY_API_KEY;
    const tavilyEndpoint = import.meta.env.VITE_TAVILY_ENDPOINT;
    if (!tavilyApiKey || !tavilyEndpoint) {
      setRemoteResources([]);
      setRemoteLoading(false);
      return;
    }

    setRemoteLoading(true);
    const timer = window.setTimeout(async () => {
      const results = await fetchTavilySearchResources(searchQuery);
      if (active) {
        setRemoteResources(results);
        setRemoteLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [hasSearch, searchQuery]);

  useEffect(() => {
    let active = true;
    const tavilyApiKey = import.meta.env.VITE_TAVILY_API_KEY;
    const tavilyEndpoint = import.meta.env.VITE_TAVILY_ENDPOINT;
    const topicQuery = item?.title || item?.description || "";

    if (!topicQuery.trim() || !tavilyApiKey || !tavilyEndpoint) {
      setTopicRemoteResources([]);
      setTopicRemoteLoading(false);
      return;
    }

    setTopicRemoteLoading(true);
    fetchTavilySearchResources(topicQuery).then((results) => {
      if (active) {
        setTopicRemoteResources(results);
        setTopicRemoteLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [item?.title, item?.description]);

  const handleStatusSelect = (opt) => {
    onStatusChange(statusKey, opt);
    setStatusOpen(false);
  };

  return (
    <div className="tab-content resources-tab">
      <div className="resource-search-bar">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search resources, topics, or types..."
          aria-label="Search resources"
        />
      </div>

      <div className="rt-title-row">
        <h3 className="rt-title">{item?.title || "Resources"}</h3>
        <div className="status-dropdown-wrap">
          <button
            className="status-btn"
            onClick={() => setStatusOpen((v) => !v)}
            style={{ color: currentStatus.color }}
          >
            <span
              className="status-dot"
              style={{ background: currentStatus.dot }}
            />
            {currentStatus.label}
            <ChevronDown size={12} />
          </button>
          <AnimatePresence>
            {statusOpen && (
              <motion.div
                className="status-menu"
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.15 }}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    className={`status-menu-item ${currentStatus.value === opt.value ? "active" : ""}`}
                    onClick={() => handleStatusSelect(opt)}
                  >
                    <span
                      className="status-dot"
                      style={{ background: opt.dot }}
                    />
                    {opt.label}
                    {currentStatus.value === opt.value && (
                      <Check size={12} style={{ marginLeft: "auto" }} />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {item?.description && <p className="rt-description">{item.description}</p>}

      {hasSearch ? (
        <div className="resource-search-results">
          <p className="resource-search-summary">
            Showing {searchResults.length} result(s) for “{searchQuery}”.
          </p>
          {searchResults.length > 0 ? (
            <div className="resource-list">
              {searchResults.map((resource, index) => (
                <a
                  key={`${resource.title}-${index}`}
                  href={resource.url}
                  className="resource-item"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ResourceBadge type={resource.type} />
                  <span className="resource-title">{resource.title}</span>
                  <span className="resource-tier">{resource.tier}</span>
                  <ExternalLink size={11} className="resource-ext-icon" />
                </a>
              ))}
            </div>
          ) : (
            <p className="no-resources">
              No search results found for “{searchQuery}”.
            </p>
          )}

          {remoteLoading && (
            <p className="resource-loading">Searching Tavily for top resources...</p>
          )}

          {!hasSearch && topicRemoteLoading && (
            <p className="resource-loading">Loading topic resources from Tavily...</p>
          )}

          {!hasSearch && !topicRemoteLoading && topicRemoteResources.length > 0 && (
            <div className="resource-section tavily-section">
              <div className="resource-section-header tavily-header">
                <Search size={14} className="resource-section-icon shrink-0" />
                <span>Topic Resources from Tavily</span>
              </div>
              <div className="resource-list">
                {topicRemoteResources.map((resource, index) => (
                  <a
                    key={`${resource.title}-${index}-topic`}
                    href={resource.url}
                    className="resource-item"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ResourceBadge type={resource.type} />
                    <span className="resource-title">{resource.title}</span>
                    <ExternalLink size={11} className="resource-ext-icon" />
                  </a>
                ))}
              </div>
              <p className="resource-note">
                These are topic-specific resources collected from Tavily search.
              </p>
            </div>
          )}

          {!hasSearch && !topicRemoteLoading && topicRemoteResources.length === 0 && (
            <p className="resource-note">
              No topic resources were found via Tavily for this lesson.
            </p>
          )}

          {!hasSearch && remoteResources.length > 0 && (
            <div className="resource-section tavily-section">
              <div className="resource-section-header tavily-header">
                <Search size={14} className="resource-section-icon shrink-0" />
                <span>More Resources from Tavily</span>
              </div>
              <div className="resource-list">
                {remoteResources.map((resource, index) => (
                  <a
                    key={`${resource.title}-${index}-remote`}
                    href={resource.url}
                    className="resource-item"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ResourceBadge type={resource.type} />
                    <span className="resource-title">{resource.title}</span>
                    <ExternalLink size={11} className="resource-ext-icon" />
                  </a>
                ))}
              </div>
              <p className="resource-note">
                These suggestions come from Tavily search, including blogs, videos, and tutorials.
              </p>
            </div>
          )}
        </div>
      ) : (
        <>
          {resources.free && resources.free.length > 0 && (
            <div className="resource-section">
              <div className="resource-section-header free-header">
                <Heart size={14} className="resource-section-icon shrink-0" />
                <span>Free Resources</span>
              </div>
              <div className="resource-list">
                {resources.free.map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    className="resource-item"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ResourceBadge type={r.type} />
                    <span className="resource-title">{r.title}</span>
                    <ExternalLink size={11} className="resource-ext-icon" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {resources.paid && resources.paid.length > 0 && (
            <div className="resource-section">
              <div className="resource-section-header premium-header">
                <Star size={14} className="resource-section-icon shrink-0" />
                <span>Premium Resources</span>
              </div>
              <div className="resource-list">
                {resources.paid.map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    className="resource-item"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ResourceBadge type={r.type} />
                    <span className="resource-title">{r.title}</span>
                    <ExternalLink size={11} className="resource-ext-icon" />
                  </a>
                ))}
              </div>
              <div className="premium-note">
                <strong>Note on Premium Resources</strong>
                <p>These are optional paid resources vetted by the roadmap team.</p>
              </div>
            </div>
          )}

          {(!resources.free || resources.free.length === 0) &&
            (!resources.paid || resources.paid.length === 0) && (
              <p className="no-resources">
                No resources available yet for this item.
              </p>
            )}
        </>
      )}
    </div>
  );
};

// ─── AI Tutor tab content ─────────────────────────────────────────────────────
const AITutorTab = ({ item, onOpenStudio }) => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      content: "Hey, I am your AI instructor. How can I help you today?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [explainOpen, setExplainOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Reset chat when item changes
  useEffect(() => {
    setMessages([
      {
        sender: "bot",
        content: "Hey, I am your AI instructor. How can I help you today?",
      },
    ]);
    setInputValue("");
    setIsLoading(false);
    setExplainOpen(false);
  }, [item?.title]);

  const buildSystemPrompt = () => {
    const topicName = item?.title || "Current Learning Node";
    const topicDesc = item?.description || "";
    const subtopics = item?.subtopics ? item.subtopics.join(", ") : "";
    return `You are eSkillVeda's expert AI Tutor powered by Google Gemini 3.8 Flash.
The student is studying the mindmap topic:
- Topic Title: "${topicName}"
- Topic Overview: "${topicDesc}"
- Key Subtopics / Syllabus: "${subtopics}"

Your tutoring instructions:
1. Explain the concepts clearly, accurately, and with industry-relevant context.
2. Format your response cleanly using Markdown (bold terms, neat bullet points, brief practical code or real-world examples).
3. If asked for a quiz or test, provide 3 multiple-choice questions with answer keys.
4. Keep the response educational, practical, and inspiring.`;
  };

  const sendToAPI = async (userMsg) => {
    setIsLoading(true);
    try {
      const systemPrompt = buildSystemPrompt();
      const text = await callGemini38Flash(userMsg, systemPrompt);
      setMessages((prev) => [...prev, { sender: "bot", content: text }]);
    } catch (err) {
      console.error("Gemini 3.8 Flash API error:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          content:
            "⚠️ Gemini 3.8 Flash is currently busy or experiencing high traffic. Please retry your question in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = (e) => {
    e?.preventDefault();
    const msg = inputValue.trim();
    if (!msg || isLoading) return;
    setMessages((prev) => [...prev, { sender: "user", content: msg }]);
    setInputValue("");
    sendToAPI(msg);
  };

  const handleExplainOption = (opt) => {
    setExplainOpen(false);
    const prompt = `[Regarding "${item?.title}"] ${opt.prompt}`;
    setMessages((prev) => [...prev, { sender: "user", content: opt.label }]);
    sendToAPI(prompt);
  };

  const handleTestKnowledge = () => {
    const prompt = `Quiz me on "${item?.title}" with 3 multiple-choice questions. Show one at a time and wait for my answer.`;
    setMessages((prev) => [
      ...prev,
      { sender: "user", content: "Test my Knowledge" },
    ]);
    sendToAPI(prompt);
  };

  // Simple markdown-ish renderer
  const renderBotContent = (text) => {
    if (typeof text !== "string") return text;
    const lines = text.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**")) {
        return (
          <strong key={i} style={{ display: "block" }}>
            {line.slice(2, -2)}
          </strong>
        );
      }
      if (line.startsWith("• ") || line.startsWith("- ")) {
        return (
          <li key={i} style={{ marginLeft: "1rem", marginBottom: "2px" }}>
            {line.slice(2)}
          </li>
        );
      }
      if (line.trim() === "") return <br key={i} />;
      // inline bold
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i} style={{ display: "block" }}>
          {parts.map((p, j) =>
            j % 2 === 1 ? <strong key={j}>{p}</strong> : p,
          )}
        </span>
      );
    });
  };

  return (
    <div className="tab-content ai-tutor-tab">
      {/* Breadcrumb + Gemini 3.8 Model Status */}
      <div className="tutor-topic-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <p className="tutor-complete-label">Current topic</p>
          <div className="tutor-breadcrumb">
            <span className="breadcrumb-chip">
              {item?.title || "Select a topic"}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(12, 83, 160, 0.12)', border: '1px solid rgba(12, 83, 160, 0.3)', borderRadius: '9999px', padding: '0.25rem 0.65rem', fontSize: '0.72rem', fontWeight: '700', color: '#0c53a0' }}>
          <Sparkles size={12} className="text-amber-500 animate-pulse" />
          <span>Gemini 3.8 Flash Active</span>
        </div>
      </div>

      {onOpenStudio && (
        <button
          type="button"
          onClick={onOpenStudio}
          style={{
            width: '100%',
            margin: '0.5rem 0',
            padding: '0.5rem 0.8rem',
            borderRadius: '8px',
            border: '1px solid rgba(12, 83, 160, 0.3)',
            background: 'rgba(12, 83, 160, 0.08)',
            color: '#0c53a0',
            fontSize: '0.78rem',
            fontWeight: '800',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
            transition: 'all 0.15s ease'
          }}
        >
          <Sparkles size={13} />
          <span>✨ Switch to Big AI Studio (ChatGPT UI & Visual Diagrams)</span>
        </button>
      )}

      {/* Action buttons */}
      <div className="tutor-actions">
        <div className="tutor-actions-row">
          <div className="explain-wrap">
            <button
              className="tutor-btn explain-btn"
              onClick={() => setExplainOpen((v) => !v)}
            >
              <BookOpen size={14} />
              Explain
              <ChevronDown size={12} />
            </button>
            <AnimatePresence>
              {explainOpen && (
                <motion.div
                  className="explain-menu"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  {EXPLAIN_OPTIONS.map((opt, i) => (
                    <button
                      key={i}
                      className="explain-menu-item"
                      onClick={() => handleExplainOption(opt)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            className="tutor-btn test-btn"
            onClick={handleTestKnowledge}
            disabled={isLoading}
          >
            <Bot size={14} />
            Test my Knowledge
          </button>
        </div>
      </div>

      {/* Chat area */}
      <div className="tutor-chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`tutor-bubble ${msg.sender}`}>
            {msg.sender === "bot" && (
              <div className="bot-avatar flex items-center justify-center">
                <Bot size={14} className="text-brand-blue-600" />
              </div>
            )}
            <div className={`tutor-bubble-content ${msg.sender}`}>
              {msg.sender === "bot"
                ? renderBotContent(msg.content)
                : msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="tutor-bubble bot">
            <div className="bot-avatar flex items-center justify-center">
              <Bot size={14} className="text-brand-blue-600" />
            </div>
            <div className="tutor-bubble-content bot loading-indicator">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="tutor-footer">
        <input
          type="text"
          className="tutor-input"
          placeholder="Ask AI anything about the lesson..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={isLoading}
        />
        <button
          className="tutor-send-btn"
          onClick={handleSend}
          disabled={!inputValue.trim() || isLoading}
          aria-label="Send"
        >
          {isLoading ? (
            <Loader size={16} className="spinning" />
          ) : (
            <Send size={16} />
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Main Roadmap Component ───────────────────────────────────────────────────
const Roadmap = () => {
  const { courseId = "rag-for-beginners" } = useParams();
  const navigate = useNavigate();

  const [windowState, setWindowState] = useState({
    isOpen: false,
    activeItem: null,
    itemType: null,
    parentModule: null,
  });
  const [activeTab, setActiveTab] = useState("resources");
  const [statusMap, setStatusMap] = useState({});
  const [svgPaths, setSvgPaths] = useState([]);
  const treeRef = useRef(null);

  const [roadmaps] = useState(() => {
    const saved = localStorage.getItem('eskillveda_roadmaps');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...roadmapData, ...parsed };
      } catch (e) {
        console.error("Error loading roadmaps:", e);
      }
    }
    return roadmapData;
  });

  const course = roadmaps[courseId] || getCourseRoadmap(courseId, ottCoursesData.find(c => c.id === courseId));
  const coursePrice = course?.price || 0;
  const isPaidCourse = coursePrice > 0;
  const { user } = useAuth() || { user: null };
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [paymentInfo, setPaymentInfo] = useState({
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    upiId: '',
  });
  const [paymentError, setPaymentError] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [viewMode, setViewMode] = useState('player');

  useEffect(() => {
    if (!course) return;
    const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    const alreadyEnrolled = enrolled.some(c => c.id === courseId || c.title?.toLowerCase() === course.title?.toLowerCase());
    setIsEnrolled(alreadyEnrolled);
  }, [courseId, course]);

  const validatePaymentInputs = () => {
    if (!isPaidCourse) return true;
    if (paymentMethod === 'upi') {
      return paymentInfo.upiId.trim().length > 0;
    }

    return (
      paymentInfo.cardName.trim().length > 0 &&
      paymentInfo.cardNumber.replace(/\s+/g, '').length >= 12 &&
      paymentInfo.expiry.trim().length > 0 &&
      paymentInfo.cvv.replace(/\s+/g, '').length >= 3
    );
  };

  const handleEnroll = () => {
    if (!course) return;
    const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    if (enrolled.some(c => c.id === courseId || c.title?.toLowerCase() === course.title?.toLowerCase())) return;

    if (isPaidCourse) {
      if (!validatePaymentInputs()) {
        setPaymentError('Please enter valid payment details before enrolling.');
        return;
      }

      setPaymentError('');
      setPaymentProcessing(true);
      window.setTimeout(() => {
        const payments = JSON.parse(localStorage.getItem('coursePayments') || '[]');
        payments.push({
          courseId,
          title: course.title,
          method:
            paymentMethod === 'upi'
              ? 'UPI'
              : paymentMethod === 'debit_card'
              ? 'Debit Card'
              : 'Credit Card',
          amount: coursePrice,
          date: new Date().toISOString(),
        });
        localStorage.setItem('coursePayments', JSON.stringify(payments));
        setPaymentProcessing(false);

        const updated = [...enrolled, {
          id: courseId,
          title: course.title,
          instructor: user?.name || 'AI Expert Mentor',
          progress: 0,
          duration: course.duration || '8 weeks',
          skills: course.modules?.reduce((acc, module) => {
            if (module.skills) return [...acc, ...module.skills];
            return acc;
          }, []),
          price: coursePrice,
        }];
        localStorage.setItem('enrolledCourses', JSON.stringify(updated));
        setIsEnrolled(true);
        alert(`Successfully enrolled in "${course.title}"! Payment completed via ${paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'debit_card' ? 'Debit Card' : 'Credit Card'}.`);
      }, 1000);
      return;
    }

    let skills = ["Self-Paced", "AI Mentored"];
    try {
      const savedCourses = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
      const target = savedCourses.find(c => c.id === courseId);
      if (target && target.skills) {
        skills = target.skills;
      } else if (courseId === 'rag-for-beginners') {
        skills = ["Vector Databases", "Embeddings", "Python", "LLMs", "Data Chunking"];
      }
    } catch (e) {
      console.error(e);
    }

    const newEnrollment = {
      id: courseId,
      title: course.title,
      instructor: user?.name || "AI Expert Mentor",
      progress: 0,
      duration: course.duration || "8 weeks",
      skills: skills,
      price: coursePrice,
    };

    const updated = [...enrolled, newEnrollment];
    localStorage.setItem('enrolledCourses', JSON.stringify(updated));
    setIsEnrolled(true);
    alert(`Successfully enrolled in "${course.title}"! You can now track your progress on your Dashboard.`);
  };

  const calculateConnections = useCallback(() => {
    if (!treeRef.current || !course) return;
    const containerRect = treeRef.current.getBoundingClientRect();
    const newPaths = [];

    course.modules.forEach((mod) => {
      if (!mod.topics || mod.topics.length === 0) return;
      const parentEl = document.getElementById(`node-${mod.id}`);
      if (!parentEl) return;

      const parentRect = parentEl.getBoundingClientRect();
      const isLeft = mod.branchDirection === "left";
      const parentY =
        parentRect.top - containerRect.top + parentRect.height / 2;
      const parentX = isLeft
        ? parentRect.left - containerRect.left
        : parentRect.right - containerRect.left;

      mod.topics.forEach((topic, i) => {
        const childEl = document.getElementById(`topic-${mod.id}-${i}`);
        if (!childEl) return;
        const childRect = childEl.getBoundingClientRect();
        const childY = childRect.top - containerRect.top + childRect.height / 2;
        const childX = isLeft
          ? childRect.right - containerRect.left
          : childRect.left - containerRect.left;

        const offset = 40;
        const cp1X = isLeft ? parentX - offset : parentX + offset;
        const cp2X = isLeft ? childX + offset : childX - offset;
        newPaths.push(
          `M ${parentX} ${parentY} C ${cp1X} ${parentY}, ${cp2X} ${childY}, ${childX} ${childY}`,
        );
      });
    });
    setSvgPaths(newPaths);
  }, [course]);

  useEffect(() => {
    if (!treeRef.current) return;
    const observer = new ResizeObserver(() => calculateConnections());
    observer.observe(treeRef.current);
    const timeout = setTimeout(calculateConnections, 100);
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [calculateConnections]);

  if (!course) {
    return (
      <div className="roadmap-error" role="alert">
        <h2>Course Roadmap Not Found</h2>
        <button onClick={() => navigate("/courses")} className="back-btn">
          Return to Courses
        </button>
      </div>
    );
  }

  const handleItemClick = (item, type, parentModule = null) => {
    setWindowState({
      isOpen: true,
      activeItem: item,
      itemType: type,
      parentModule,
    });
    setActiveTab("resources");
  };

  const toggleChatWindow = () => {
    setWindowState((prev) => ({ ...prev, isOpen: !prev.isOpen }));
  };

  const closeWindow = () => {
    setWindowState({
      isOpen: false,
      activeItem: null,
      itemType: null,
      parentModule: null,
    });
  };

  const handleStatusChange = (key, opt) => {
    setStatusMap((prev) => ({ ...prev, [key]: opt }));
  };

  // Default item when nothing is selected (show course-level info)
  const activeItem = windowState.activeItem || {
    title: course.title,
    description: course.subtitle,
    resources: { free: [], paid: [] },
  };

  if (viewMode === 'studio') {
    return (
      <AITutorStudio 
        course={course} 
        onBack={() => setViewMode('mindmap')} 
        onViewMindmap={() => setViewMode('mindmap')}
        onViewPlayer={() => setViewMode('player')}
        onAllCourses={() => navigate("/courses")}
        initialTopic={windowState.activeItem} 
      />
    );
  }

  if (viewMode === 'player') {
    return (
      <div style={{ background: 'var(--color-bg-canvas)', minHeight: '100vh', color: 'var(--color-text-primary)', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
        <div style={{ padding: '0.75rem 2rem', background: 'var(--color-bg-surface)', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button onClick={() => navigate("/courses")} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> All Courses
          </button>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => setViewMode('mindmap')}
              style={{ padding: '0.45rem 1rem', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Map size={14} className="shrink-0" />
                <span>Mindmap View</span>
              </span>
            </button>
            <button 
              onClick={() => setViewMode('player')}
              style={{ padding: '0.45rem 1rem', background: '#0c53a0', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Tv size={14} className="shrink-0" />
                <span>Udemy Video Player</span>
              </span>
            </button>
            <button 
              onClick={() => setViewMode('studio')}
              style={{ padding: '0.45rem 1rem', background: 'linear-gradient(135deg, #0c53a0 0%, #0284c7 100%)', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={14} className="shrink-0" />
                <span>AI Tutor Studio</span>
              </span>
            </button>
          </div>
        </div>
        <UdemyCoursePlayer course={course} onBack={() => navigate('/courses')} />
      </div>
    );
  }

  return (
    <div className="roadmap-container">
      <nav className="roadmap-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button className="back-btn" onClick={() => navigate("/courses")}>
          <ArrowLeft size={18} aria-hidden="true" /> All Roadmaps
        </button>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setViewMode('player')}
            style={{ padding: '0.45rem 1rem', background: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Tv size={14} className="shrink-0" />
              <span>Video Player</span>
            </span>
          </button>
          <button 
            onClick={() => setViewMode('studio')}
            style={{ padding: '0.45rem 1.1rem', background: 'linear-gradient(135deg, #0c53a0 0%, #0284c7 100%)', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem', boxShadow: '0 2px 8px rgba(12, 83, 160, 0.25)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={14} className="shrink-0" />
              <span>✨ AI Tutor Studio (ChatGPT UI)</span>
            </span>
          </button>
        </div>
      </nav>

      <header className="roadmap-header">
        <h1 className="roadmap-title">{course.title}</h1>
        <p className="roadmap-subtitle">{course.subtitle}</p>
        <div className="roadmap-header-meta" style={{ marginTop: '0.8rem', display: 'flex', justifyContent: 'center', gap:'0.8rem', flexWrap:'wrap' }}>
          <span className={`roadmap-price-chip ${isPaidCourse ? 'paid' : 'free'}`} style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.55rem 1rem',
            borderRadius: '999px',
            border: '1px solid rgba(59, 130, 246, 0.18)',
            background: isPaidCourse ? 'rgba(59, 130, 246, 0.08)' : 'rgba(16, 185, 129, 0.12)',
            color: isPaidCourse ? 'var(--roadmap-primary-blue)' : '#047857',
            fontWeight: '600',
            fontSize: '0.9rem'
          }}>
            {isPaidCourse ? `Paid course • ₹${coursePrice}` : 'Free course'}
          </span>
          {isEnrolled ? (
            <button className="enrolled-status-badge" disabled style={{
              background: 'rgba(34, 197, 94, 0.15)',
              color: '#22c55e',
              border: '1px solid rgba(34, 197, 94, 0.4)',
              padding: '0.6rem 1.8rem',
              borderRadius: '24px',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: 'default',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Check size={16} /> Enrolled & Active in Journey
            </button>
          ) : isPaidCourse ? (
            <div className="roadmap-payment-wrapper">
              <div className="roadmap-payment-card">
                <div className="payment-widget-header">
                  <div>
                    <p className="payment-widget-label">Secure Payment Checkout</p>
                    <p className="payment-widget-copy">
                      Choose your preferred payment method to unlock this roadmap.
                    </p>
                  </div>
                </div>

                <div className="payment-method-options roadmap-payment-methods">
                  {[
                    { value: 'credit_card', label: 'Credit Card' },
                    { value: 'debit_card', label: 'Debit Card' },
                    { value: 'upi', label: 'UPI' },
                  ].map((method) => (
                    <button
                      key={method.value}
                      type="button"
                      className={`payment-method-pill ${paymentMethod === method.value ? 'selected' : ''}`}
                      onClick={() => {
                        setPaymentMethod(method.value);
                        setPaymentError('');
                      }}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>

                <div className="roadmap-payment-fields">
                  {paymentMethod === 'upi' ? (
                    <label className="payment-field-label">
                      <span>UPI ID</span>
                      <input
                        type="text"
                        placeholder="example@bank"
                        value={paymentInfo.upiId}
                        onChange={(e) => setPaymentInfo((prev) => ({ ...prev, upiId: e.target.value }))}
                      />
                    </label>
                  ) : (
                    <>
                      <label className="payment-field-label">
                        <span>Cardholder name</span>
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={paymentInfo.cardName}
                          onChange={(e) => setPaymentInfo((prev) => ({ ...prev, cardName: e.target.value }))}
                        />
                      </label>
                      <label className="payment-field-label">
                        <span>Card number</span>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={paymentInfo.cardNumber}
                          onChange={(e) => setPaymentInfo((prev) => ({ ...prev, cardNumber: e.target.value }))}
                        />
                      </label>
                      <div className="payment-field-grid">
                        <label className="payment-field-label">
                          <span>Expiry</span>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            value={paymentInfo.expiry}
                            onChange={(e) => setPaymentInfo((prev) => ({ ...prev, expiry: e.target.value }))}
                          />
                        </label>
                        <label className="payment-field-label">
                          <span>CVV</span>
                          <input
                            type="password"
                            placeholder="123"
                            value={paymentInfo.cvv}
                            onChange={(e) => setPaymentInfo((prev) => ({ ...prev, cvv: e.target.value }))}
                          />
                        </label>
                      </div>
                    </>
                  )}
                  {paymentError && <p className="payment-error-text">{paymentError}</p>}
                </div>
              </div>

              <button 
                className="enroll-course-btn" 
                onClick={handleEnroll} 
                disabled={paymentProcessing}
              >
                {paymentProcessing ? `Processing Payment...` : `Pay ₹${coursePrice} & Enroll`}
              </button>
            </div>
          ) : (
            <button
              className="enroll-course-btn free-enroll-btn"
              onClick={handleEnroll}
              disabled={paymentProcessing}
            >
              <Sparkles size={16} />
              <span>{paymentProcessing ? 'Enrolling...' : 'Enroll for Free & Start Learning'}</span>
            </button>
          )}
        </div>
      </header>

      <div className="tree-wrapper" ref={treeRef}>
        <div className="tree-spine-line" aria-hidden="true" />
        <svg className="connections-overlay">
          {svgPaths.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="var(--roadmap-primary-blue)"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          ))}
        </svg>

        {course.modules.map((mod) => {
          if (mod.isLabelOnly) {
            return (
              <div key={mod.id} className="tree-row label-row">
                <div className="spine-label-card">
                  <span className="spine-label">{mod.title}</span>
                </div>
              </div>
            );
          }

          const isLeft = mod.branchDirection === "left";
          const isRight = mod.branchDirection === "right";

          return (
            <motion.div
              key={mod.id}
              className={`tree-row ${mod.status}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="tree-branch left-branch">
                {isLeft && (
                  <div className="topics-container left-container">
                    {mod.topics.map((topic, i) => (
                      <div
                        key={i}
                        id={`topic-${mod.id}-${i}`}
                        className="topic-box clickable-topic"
                        onClick={() => handleItemClick(topic, "topic", mod)}
                      >
                        <span className="topic-title">{topic.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="connector-spacer" />

              <div className="tree-center">
                <div
                  id={`node-${mod.id}`}
                  className={`main-node clickable-topic ${mod.status}`}
                  onClick={() => handleItemClick(mod, "module")}
                >
                  {mod.title}
                </div>
              </div>

              <div className="connector-spacer" />

              <div className="tree-branch right-branch">
                {isRight && (
                  <div className="topics-container right-container">
                    {mod.topics.map((topic, i) => (
                      <div
                        key={i}
                        id={`topic-${mod.id}-${i}`}
                        className="topic-box clickable-topic"
                        onClick={() => handleItemClick(topic, "topic", mod)}
                      >
                        <span className="topic-title">{topic.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* FAB */}
      <button
        className="chat-fab"
        onClick={toggleChatWindow}
        aria-label={windowState.isOpen ? "Close panel" : "Open panel"}
      >
        <img
          src="/eskillveda-chatbot-logo.webp"
          alt="Eskillveda Chatbot"
          className="chat-fab-icon"
        />
      </button>

      {/* Floating Window */}
      <AnimatePresence>
        {windowState.isOpen && (
          <motion.div
            className="floating-window"
            initial={{ opacity: 0, scale: 0.2, x: 20, y: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.2, x: 20, y: 20 }}
            style={{ transformOrigin: "bottom right" }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
          >
            {/* Header */}
            <div className="fw-header">
              {/* Tabs */}
              <div className="fw-tabs">
                <button
                  className={`fw-tab ${activeTab === "resources" ? "active" : ""}`}
                  onClick={() => setActiveTab("resources")}
                >
                  <BookOpen size={13} />
                  Resources
                </button>
                <button
                  className={`fw-tab ${activeTab === "ai_tutor" ? "active" : ""}`}
                  onClick={() => setActiveTab("ai_tutor")}
                >
                  <Bot size={13} />
                  AI Tutor
                </button>
              </div>
              {/* Controls */}
              <div className="fw-controls" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  className="fw-btn"
                  onClick={() => {
                    closeWindow();
                    setViewMode('studio');
                  }}
                  title="Open in AI Tutor Studio (ChatGPT UI)"
                  style={{ color: '#0c53a0', background: 'rgba(12, 83, 160, 0.1)', border: 'none', borderRadius: '4px', padding: '3px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                  <Maximize2 size={11} />
                </button>
                <button
                  className="fw-btn close"
                  onClick={closeWindow}
                  title="Close"
                >
                  <X size={10} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="fw-body">
              <AnimatePresence mode="wait">
                {activeTab === "resources" ? (
                  <motion.div
                    key="resources"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.18 }}
                    style={{ height: "100%", overflow: "hidden" }}
                  >
                    <ResourcesTab
                      item={activeItem}
                      itemType={windowState.itemType}
                      statusMap={statusMap}
                      onStatusChange={handleStatusChange}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="ai_tutor"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.18 }}
                    style={{ height: "100%", overflow: "hidden" }}
                  >
                    <AITutorTab
                      item={activeItem}
                      itemType={windowState.itemType}
                      parentModule={windowState.parentModule}
                      onOpenStudio={() => {
                        closeWindow();
                        setViewMode('studio');
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Roadmap;
