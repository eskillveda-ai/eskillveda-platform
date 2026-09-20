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
  Sparkles,
  Play,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  Share2
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";

import "./roadmap.css";
import { roadmapData, getCourseRoadmap } from "./data";
import { ottCoursesData } from "../../HomePage/components/OTT/ottCoursesData";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import UdemyCoursePlayer from "../components/UdemyCoursePlayer";

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "#94a3b8", dot: "#94a3b8", badge: "📌 Pending" },
  { value: "done", label: "Done", color: "#22c55e", dot: "#22c55e", badge: "✓ Done" },
  {
    value: "in_progress",
    label: "In Progress",
    color: "#f59e0b",
    dot: "#f59e0b",
    badge: "⏳ In Progress"
  },
  { value: "skip", label: "Skip", color: "#64748b", dot: "#475569", badge: "⏭ Skip" },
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
      .replace(/^[-•\d\.\s]+/, "")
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

const buildGeminiResponse = (item, userMessage) => {
  const normalized = userMessage.toLowerCase();
  const resources = getResourceItems(item);
  const matchingResources = resources.filter((resource) =>
    resourceMatchesQuery(resource, userMessage),
  );

  if (matchingResources.length > 0 && normalized.includes("resource")) {
    return `Gemini search found ${matchingResources.length} resource(s):\n${matchingResources
      .map((resource) => `• ${resource.title} (${resource.type})`)
      .join("\n")}`;
  }

  if (normalized.includes("quiz") || normalized.includes("test")) {
    return `Gemini says: Here is a quick quiz on "${item?.title || "this topic"}":\n1. What is the fundamental concept behind this module?\n2. What is a key design trade-off discussed here?\n3. Name one practical engineering pitfall to avoid.`;
  }

  const summary = item?.description ||
    "This topic is part of the roadmap and contains guided study content.";
  const subtopics = item?.subtopics?.length
    ? `Key subtopics include: ${item.subtopics.join(", ")}.`
    : "";

  return `Gemini search says: ${summary} ${subtopics}`;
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
    toast.success(`Marked as ${opt.label}`, {
      icon: opt.value === "done" ? "✅" : "📌"
    });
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

      {item?.subtopics && item.subtopics.length > 0 && (
        <div className="rt-subtopics-card">
          <span className="rt-subtopics-title">Key Core Concepts:</span>
          <ul className="rt-subtopics-list">
            {item.subtopics.map((st, idx) => (
              <li key={idx}>✓ {st}</li>
            ))}
          </ul>
        </div>
      )}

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
                <span className="resource-section-icon">🔎</span>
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
            </div>
          )}
        </div>
      ) : (
        <>
          {resources.free && resources.free.length > 0 && (
            <div className="resource-section">
              <div className="resource-section-header free-header">
                <span className="resource-section-icon">♥</span>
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
                <span className="resource-section-icon">★</span>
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
            </div>
          )}

          {(!resources.free || resources.free.length === 0) &&
            (!resources.paid || resources.paid.length === 0) && (
              <p className="no-resources">
                Curated documentation & links will appear here. Ask the AI Tutor for instant explanations!
              </p>
            )}
        </>
      )}
    </div>
  );
};

// ─── AI Tutor tab content ─────────────────────────────────────────────────────
const AITutorTab = ({ item }) => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      content: "Hey, I am your AI instructor. How can I help you master this topic today? 🤖",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [explainOpen, setExplainOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    setMessages([
      {
        sender: "bot",
        content: `Hey! I am your AI Instructor for "${item?.title || "this course"}". Ask me anything or click one of the quick prompts below! 🤖`,
      },
    ]);
    setInputValue("");
    setIsLoading(false);
    setExplainOpen(false);
  }, [item?.title]);

  const buildSystemPrompt = () => {
    const topicName = item?.title || "this topic";
    const topicDesc = item?.description || "";
    const subtopics = item?.subtopics ? item.subtopics.join(", ") : "";
    return `You are an expert tech educator and AI instructor for eSkillVeda.
The student is currently studying the lesson: "${topicName}".
Topic description: ${topicDesc}
Key subtopics: ${subtopics}
Be concise, practical, and encouraging. Use markdown formatting (bold, bullet points, brief code snippets). Keep responses under 200 words unless asked for more details.`;
  };

  const sendToAPI = async (userMsg) => {
    setIsLoading(true);
    try {
      const tavilyApiKey = import.meta.env.VITE_TAVILY_API_KEY;
      const tavilyEndpoint = import.meta.env.VITE_TAVILY_ENDPOINT;
      const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const geminiEndpoint =
        import.meta.env.VITE_GEMINI_ENDPOINT ||
        "https://api.generativeai.google/v1beta2/models/gemini-3.5-pro:generate";

      const promptText = buildSystemPrompt() + "\nUser: " + userMsg;
      let text = "";

      const isResourceSearch = isResourceQuery(userMsg);
      const retrievalQuery = `${item?.title || ""} ${userMsg}`.trim();
      const retrievedResources =
        tavilyApiKey && tavilyEndpoint
          ? await fetchTavilySearchResources(retrievalQuery)
          : [];
      const retrievalContext = formatTavilyResourcesForPrompt(retrievedResources);
      const augmentedPrompt =
        buildSystemPrompt() +
        (retrievalContext ? `\n\n${retrievalContext}` : "") +
        `\n\nUser: ${userMsg}`;

      if (tavilyApiKey && tavilyEndpoint) {
        const response = await fetch(tavilyEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tavilyApiKey}`,
          },
          body: JSON.stringify({
            model: "gemini",
            prompt: augmentedPrompt,
            max_tokens: 1000,
          }),
        });
        const data = await response.json();
        text =
          extractTextContent(data?.output) ||
          data?.choices?.[0]?.text ||
          data?.answer ||
          "Here is what you need to know about this concept.";
        if (isResourceSearch && retrievedResources.length > 0) {
          text += `\n\n${formatTavilyResourcesForChat(retrievedResources)}`;
        }
      } else if (geminiApiKey) {
        const response = await fetch(geminiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${geminiApiKey}`,
          },
          body: JSON.stringify({
            prompt: { text: promptText },
            maxOutputTokens: 512,
            temperature: 0.45,
          }),
        });
        const data = await response.json();
        text =
          data?.candidates?.[0]?.output?.reduce(
            (acc, block) =>
              acc +
              (block?.content
                ?.map((item) => item?.text || "")
                .join("") || ""),
            "",
          ) ||
          data?.output?.[0]?.content?.[0]?.text ||
          data?.candidates?.[0]?.content?.[0]?.text ||
          "Sorry, I couldn't generate a response.";
      } else {
        text = buildGeminiResponse(item, userMsg);
      }

      setMessages((prev) => [...prev, { sender: "bot", content: text }]);
    } catch (err) {
      console.error("Gemini API error:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          content:
            "⚠️ Gemini is temporarily offline. Falling back to local course syllabus notes.",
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
      <div className="tutor-topic-box">
        <p className="tutor-complete-label">Current lesson node</p>
        <div className="tutor-breadcrumb">
          <span className="breadcrumb-chip">
            {item?.title || "Select a topic"}
          </span>
        </div>
      </div>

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
            Test Knowledge
          </button>
        </div>
      </div>

      <div className="tutor-chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`tutor-bubble ${msg.sender}`}>
            {msg.sender === "bot" && <div className="bot-avatar">🤖</div>}
            <div className={`tutor-bubble-content ${msg.sender}`}>
              {msg.sender === "bot"
                ? renderBotContent(msg.content)
                : msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="tutor-bubble bot">
            <div className="bot-avatar">🤖</div>
            <div className="tutor-bubble-content bot loading-indicator">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="tutor-footer">
        <input
          type="text"
          className="tutor-input"
          placeholder="Ask AI anything about this lesson..."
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
  const [statusMap, setStatusMap] = useState(() => {
    const saved = localStorage.getItem(`course_status_${courseId}`);
    return saved ? JSON.parse(saved) : {};
  });
  const [svgPaths, setSvgPaths] = useState([]);
  const treeRef = useRef(null);

  // Default to visual mindmap mode (roadmap.sh style)
  const [viewMode, setViewMode] = useState("mindmap");

  // Load course details
  const fallbackOttCourse = useMemo(
    () => ottCoursesData.find((c) => c.id === courseId),
    [courseId]
  );

  const course = useMemo(() => {
    const customSaved = localStorage.getItem("eskillveda_roadmaps");
    let allData = roadmapData;
    if (customSaved) {
      try {
        allData = { ...roadmapData, ...JSON.parse(customSaved) };
      } catch (e) {
        console.error("Error loading roadmaps:", e);
      }
    }
    return allData[courseId] || getCourseRoadmap(courseId, fallbackOttCourse);
  }, [courseId, fallbackOttCourse]);

  const coursePrice = fallbackOttCourse?.price ?? course?.price ?? 0;
  const isPaidCourse = coursePrice > 0;
  const { user } = useAuth() || { user: null };
  const [isEnrolled, setIsEnrolled] = useState(false);

  // Check enrollment
  useEffect(() => {
    if (!course) return;
    const enrolled = JSON.parse(localStorage.getItem("enrolledCourses") || "[]");
    const alreadyEnrolled = enrolled.some(
      (c) =>
        c.id === courseId ||
        c.title?.toLowerCase() === course.title?.toLowerCase()
    );
    setIsEnrolled(alreadyEnrolled);
  }, [courseId, course]);

  // Calculate Roadmap Progress
  const allTopicKeys = useMemo(() => {
    if (!course || !course.modules) return [];
    const keys = [];
    course.modules.forEach((mod) => {
      if (mod.isLabelOnly) return;
      keys.push(mod.id);
      if (mod.topics) {
        mod.topics.forEach((t) => keys.push(t.title));
      }
    });
    return keys;
  }, [course]);

  const completedCount = useMemo(() => {
    return allTopicKeys.filter(
      (k) => statusMap[k]?.value === "done"
    ).length;
  }, [allTopicKeys, statusMap]);

  const progressPercent = useMemo(() => {
    if (allTopicKeys.length === 0) return 0;
    return Math.round((completedCount / allTopicKeys.length) * 100);
  }, [completedCount, allTopicKeys.length]);

  const calculateConnections = useCallback(() => {
    if (!treeRef.current || !course || !course.modules) return;
    const containerRect = treeRef.current.getBoundingClientRect();
    const newPaths = [];

    course.modules.forEach((mod) => {
      if (mod.isLabelOnly || !mod.topics || mod.topics.length === 0) return;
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
          `M ${parentX} ${parentY} C ${cp1X} ${parentY}, ${cp2X} ${childY}, ${childX} ${childY}`
        );
      });
    });
    setSvgPaths(newPaths);
  }, [course]);

  useEffect(() => {
    if (viewMode !== "mindmap" || !treeRef.current) return;
    const observer = new ResizeObserver(() => calculateConnections());
    observer.observe(treeRef.current);
    const timeout = setTimeout(calculateConnections, 120);
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [calculateConnections, viewMode]);

  const handleItemClick = (item, type, parentModule = null) => {
    setWindowState({
      isOpen: true,
      activeItem: item,
      itemType: type,
      parentModule,
    });
    setActiveTab("resources");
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
    const updated = { ...statusMap, [key]: opt };
    setStatusMap(updated);
    localStorage.setItem(`course_status_${courseId}`, JSON.stringify(updated));
  };

  const handleEnrollDirect = () => {
    const enrolled = JSON.parse(localStorage.getItem("enrolledCourses") || "[]");
    if (!enrolled.some((c) => c.id === courseId)) {
      const newEnrollment = {
        id: courseId,
        title: course.title,
        instructor: fallbackOttCourse?.instructor?.name || "eSkillVeda Mentor",
        progress: progressPercent,
        duration: course.duration,
        price: coursePrice,
      };
      enrolled.push(newEnrollment);
      localStorage.setItem("enrolledCourses", JSON.stringify(enrolled));
      setIsEnrolled(true);
      toast.success(`Enrolled in ${course.title}!`);
    }
  };

  const activeItem = windowState.activeItem || {
    title: course?.title || "Masterclass",
    description: course?.subtitle || "",
    resources: { free: [], paid: [] },
  };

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

  return (
    <div className="roadmap-container">
      {/* Top Header & View Switcher Bar */}
      <nav className="roadmap-nav">
        <div className="roadmap-nav-left">
          <button className="back-btn" onClick={() => navigate("/courses")}>
            <ArrowLeft size={16} aria-hidden="true" /> All Courses
          </button>
          <div className="roadmap-nav-title-group">
            <h2 className="roadmap-nav-title">{course.title}</h2>
            <span className="roadmap-nav-badge">{course.duration || "8 Weeks"}</span>
          </div>
        </div>

        <div className="roadmap-nav-controls">
          <div className="roadmap-mode-toggle">
            <button
              className={`mode-toggle-btn ${viewMode === "mindmap" ? "active" : ""}`}
              onClick={() => setViewMode("mindmap")}
              title="Interactive week-wise visual tree (roadmap.sh format)"
            >
              🗺️ Visual Mindmap
            </button>
            <button
              className={`mode-toggle-btn ${viewMode === "player" ? "active" : ""}`}
              onClick={() => setViewMode("player")}
              title="Watch full video lessons and lectures"
            >
              📺 Video Player
            </button>
          </div>

          <button
            className="roadmap-share-btn"
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Roadmap link copied!");
              }
            }}
            title="Share roadmap"
          >
            <Share2 size={16} />
          </button>
        </div>
      </nav>

      {viewMode === "player" ? (
        <div className="roadmap-player-wrapper">
          <UdemyCoursePlayer
            course={fallbackOttCourse || course}
            onBack={() => setViewMode("mindmap")}
          />
        </div>
      ) : (
        <>
          {/* Hero Banner with Progress Tracker */}
          <header className="roadmap-header">
            <div className="roadmap-hero-badge">
              <Sparkles size={14} color="#fbb03b" />
              <span>Interactive Learning Roadmap • roadmap.sh Visual Structure</span>
            </div>

            <h1 className="roadmap-title">{course.title}</h1>
            <p className="roadmap-subtitle">{course.subtitle}</p>

            {/* Progress & Milestone Bar */}
            <div className="roadmap-progress-panel">
              <div className="progress-info-row">
                <div className="progress-label-group">
                  <CheckCircle2 size={18} color="#22c55e" />
                  <span>
                    Your Learning Progress: <strong>{progressPercent}%</strong> ({completedCount} of {allTopicKeys.length} items completed)
                  </span>
                </div>
                <div className="roadmap-status-legend">
                  <span className="legend-pill done">✓ Done</span>
                  <span className="legend-pill in_progress">⏳ In Progress</span>
                  <span className="legend-pill pending">📌 Up Next</span>
                </div>
              </div>

              <div className="roadmap-progress-bar-bg">
                <div
                  className="roadmap-progress-bar-fill"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            <div className="roadmap-header-meta">
              <span className={`roadmap-price-chip ${isPaidCourse ? "paid" : "free"}`}>
                {isPaidCourse ? `Premium Masterclass • ₹${coursePrice}` : "100% Free Masterclass"}
              </span>

              {isEnrolled ? (
                <span className="enrolled-status-badge">
                  <Check size={14} /> Active Course Enrollment
                </span>
              ) : (
                <button className="enroll-course-btn" onClick={handleEnrollDirect}>
                  {isPaidCourse ? `Enroll for ₹${coursePrice}` : "Start Free Learning"}
                </button>
              )}
            </div>
          </header>

          {/* roadmap.sh Visual Mindmap Tree Structure */}
          <main className="tree-wrapper" ref={treeRef}>
            <div className="tree-spine-line" aria-hidden="true" />
            <svg className="connections-overlay">
              {svgPaths.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                />
              ))}
            </svg>

            {course.modules &&
              course.modules.map((mod) => {
                if (mod.isLabelOnly) {
                  return (
                    <div key={mod.id} className="tree-row label-row">
                      <div className="spine-label-card">
                        <Layers size={14} color="#fbb03b" />
                        <span className="spine-label">{mod.title}</span>
                      </div>
                    </div>
                  );
                }

                const isLeft = mod.branchDirection === "left";
                const isRight = mod.branchDirection === "right";
                const modStatus = statusMap[mod.id] || { value: mod.status || "pending" };

                return (
                  <motion.div
                    key={mod.id}
                    className={`tree-row ${modStatus.value}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {/* Left Branch */}
                    <div className="tree-branch left-branch">
                      {isLeft && mod.topics && (
                        <div className="topics-container left-container">
                          {mod.topics.map((topic, i) => {
                            const topicStatus = statusMap[topic.title] || { value: "pending" };
                            return (
                              <div
                                key={i}
                                id={`topic-${mod.id}-${i}`}
                                className={`topic-box clickable-topic ${topicStatus.value}`}
                                onClick={() => handleItemClick(topic, "topic", mod)}
                                role="button"
                                tabIndex={0}
                              >
                                <span className={`topic-status-dot ${topicStatus.value}`}></span>
                                <span className="topic-title">{topic.title}</span>
                                {topicStatus.value === "done" && (
                                  <Check size={12} className="topic-done-icon" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="connector-spacer" />

                    {/* Central Spine Main Module Node */}
                    <div className="tree-center">
                      <div
                        id={`node-${mod.id}`}
                        className={`main-node clickable-topic ${modStatus.value}`}
                        onClick={() => handleItemClick(mod, "module")}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="main-node-header">
                          {mod.week && <span className="main-node-week">{mod.week}</span>}
                          <span className={`main-node-status-pill ${modStatus.value}`}>
                            {modStatus.value === "done"
                              ? "Completed"
                              : modStatus.value === "in_progress"
                              ? "In Progress"
                              : "Explore"}
                          </span>
                        </div>
                        <h4 className="main-node-title">{mod.title}</h4>
                      </div>
                    </div>

                    <div className="connector-spacer" />

                    {/* Right Branch */}
                    <div className="tree-branch right-branch">
                      {isRight && mod.topics && (
                        <div className="topics-container right-container">
                          {mod.topics.map((topic, i) => {
                            const topicStatus = statusMap[topic.title] || { value: "pending" };
                            return (
                              <div
                                key={i}
                                id={`topic-${mod.id}-${i}`}
                                className={`topic-box clickable-topic ${topicStatus.value}`}
                                onClick={() => handleItemClick(topic, "topic", mod)}
                                role="button"
                                tabIndex={0}
                              >
                                <span className={`topic-status-dot ${topicStatus.value}`}></span>
                                <span className="topic-title">{topic.title}</span>
                                {topicStatus.value === "done" && (
                                  <Check size={12} className="topic-done-icon" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
          </main>

          {/* Floating AI Helper FAB */}
          <button
            className="chat-fab"
            onClick={() =>
              setWindowState((prev) => ({
                isOpen: !prev.isOpen,
                activeItem: prev.activeItem || course,
                itemType: "course",
                parentModule: null,
              }))
            }
            aria-label={windowState.isOpen ? "Close AI tutor" : "Open AI tutor"}
            title="Open AI Tutor & Lesson Notes"
          >
            <Bot size={24} color="#080b12" />
          </button>

          {/* Slide-out / Floating Topic Details Drawer */}
          <AnimatePresence>
            {windowState.isOpen && (
              <motion.div
                className="floating-window"
                initial={{ opacity: 0, scale: 0.9, x: 20, y: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 20, y: 20 }}
                style={{ transformOrigin: "bottom right" }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                {/* Header */}
                <div className="fw-header">
                  <div className="fw-tabs">
                    <button
                      className={`fw-tab ${activeTab === "resources" ? "active" : ""}`}
                      onClick={() => setActiveTab("resources")}
                    >
                      <BookOpen size={13} />
                      Curated Syllabus & Notes
                    </button>
                    <button
                      className={`fw-tab ${activeTab === "ai_tutor" ? "active" : ""}`}
                      onClick={() => setActiveTab("ai_tutor")}
                    >
                      <Bot size={13} />
                      Gemini AI Tutor
                    </button>
                  </div>
                  <div className="fw-controls">
                    <button
                      className="fw-btn close"
                      onClick={closeWindow}
                      title="Close"
                    >
                      <X size={14} />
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
                        <AITutorTab item={activeItem} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

export default Roadmap;
