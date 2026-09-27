import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles, Bot, Palette, BarChart3, Send, CheckCircle2,
  Wand2, Cpu, ArrowRight, RefreshCw, Layers, ShieldCheck,
  AlertCircle, ChevronRight, Check,
  Star, FileText, Target, Search, User, Rocket, TreePine, Gem
} from "lucide-react";
import toast from "react-hot-toast";
import {
  chatWithResumeAgent,
  analyzeResumeAts,
  generateAiCustomTemplate,
  generateSummaryWithAI
} from "../../../../../services/resumeAiService";
import { RESUME_TEMPLATE_CATEGORIES } from "../../data/templateCategories";
import "./AIStudioDrawer.css";

const AIStudioDrawer = ({
  isOpen,
  onClose,
  resumeData,
  setResumeData,
  currentTemplate,
  onSelectTemplate,
  onApplyCustomCss
}) => {
  const [activeTab, setActiveTab] = useState("copilot"); // copilot | templates | genai | ats
  const [activeCategory, setActiveCategory] = useState("all");
  
  // Chat state
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your **eSkillVeda Resume Agent Studio Co-pilot**, powered by **Gemini 3.6 Flash** with **Cohere fallback**.\n\nI can help you:\n- Rewrite your bullet points using the **STAR formula**\n- Tailor your resume for specific target roles & companies\n- Generate punchy executive summaries\n- Audit and boost your ATS score to 90%+\n\nHow can I help elevate your resume today?"
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // ATS audit state
  const [jobDescription, setJobDescription] = useState("");
  const [atsResult, setAtsResult] = useState(null);
  const [isAtsLoading, setIsAtsLoading] = useState(false);

  // GenAI Template state
  const [stylePrompt, setStylePrompt] = useState("");
  const [isGenAiLoading, setIsGenAiLoading] = useState(false);
  const [generatedTheme, setGeneratedTheme] = useState(null);

  useEffect(() => {
    if (activeTab === "copilot") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || isChatLoading) return;

    const newMessages = [...messages, { role: "user", content: textToSend }];
    setMessages(newMessages);
    if (!customText) setInputMessage("");
    setIsChatLoading(true);

    try {
      const response = await chatWithResumeAgent(newMessages, resumeData, textToSend);
      setMessages([
        ...newMessages,
        { role: "assistant", content: response.reply, model: response.model }
      ]);
    } catch (error) {
      toast.error("AI Coach response failed: " + error.message);
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Sorry, I had trouble connecting to the AI models. Please ensure your API keys or network connection are active."
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunAtsAudit = async () => {
    setIsAtsLoading(true);
    const toastId = toast.loading("Analyzing ATS Match with Gemini 3.6...");
    try {
      const result = await analyzeResumeAts(resumeData, jobDescription);
      setAtsResult(result);
      toast.success("ATS Audit Completed!", { id: toastId });
    } catch (error) {
      toast.error("ATS Audit failed: " + error.message, { id: toastId });
    } finally {
      setIsAtsLoading(false);
    }
  };

  const handleGenerateGenAiTheme = async (presetPrompt = null) => {
    const promptToUse = presetPrompt || stylePrompt;
    if (!promptToUse.trim() || isGenAiLoading) {
      toast.error("Please describe your desired resume visual style.");
      return;
    }

    setIsGenAiLoading(true);
    const toastId = toast.loading("Synthesizing custom template with GenAI...");
    try {
      const theme = await generateAiCustomTemplate(promptToUse, currentTemplate);
      setGeneratedTheme(theme);
      if (onApplyCustomCss && theme.customCss) {
        onApplyCustomCss(theme.customCss);
      }
      toast.success(`Theme "${theme.themeName}" synthesized via ${theme.aiModel || "Gemini 3.6"}!`, { id: toastId });
    } catch (error) {
      toast.error("GenAI template generation failed: " + error.message, { id: toastId });
    } finally {
      setIsGenAiLoading(false);
    }
  };

  const handleAutoGenerateSummary = async () => {
    const toastId = toast.loading("Generating Executive Summary...");
    try {
      const result = await generateSummaryWithAI(resumeData, resumeData?.targetRole);
      setResumeData(prev => ({ ...prev, summary: result.summary }));
      toast.success("Executive summary generated and applied!", { id: toastId });
    } catch (err) {
      toast.error("Summary generation error: " + err.message, { id: toastId });
    }
  };

  const filteredCategories =
    activeCategory === "all"
      ? RESUME_TEMPLATE_CATEGORIES
      : RESUME_TEMPLATE_CATEGORIES.filter(cat => cat.id === activeCategory);

  if (!isOpen) return null;

  return (
    <div className="ai-studio-drawer-backdrop" onClick={onClose}>
      <div className="ai-studio-drawer" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="ai-studio-header">
          <div className="ai-studio-title-block">
            <div className="ai-studio-logo-badge">
              <Sparkles size={20} className="ai-pulse-icon" />
            </div>
            <div>
              <h2 className="ai-studio-title">Resume Agent Studio</h2>
              <div className="ai-engine-badge">
                <Cpu size={12} />
                <span>Gemini 3.6 Flash</span>
                <span className="ai-status-dot"></span>
                <span className="ai-fallback-text">Cohere Failover Active</span>
              </div>
            </div>
          </div>
          <button className="ai-studio-close-btn" onClick={onClose} aria-label="Close studio">
            &times;
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="ai-studio-tabs">
          <button
            className={`ai-studio-tab ${activeTab === "copilot" ? "active" : ""}`}
            onClick={() => setActiveTab("copilot")}
          >
            <Bot size={16} />
            <span>AI Co-pilot</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "templates" ? "active" : ""}`}
            onClick={() => setActiveTab("templates")}
          >
            <Layers size={16} />
            <span>Categorized Templates</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "genai" ? "active" : ""}`}
            onClick={() => setActiveTab("genai")}
          >
            <Wand2 size={16} />
            <span>GenAI Template Creator</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "ats" ? "active" : ""}`}
            onClick={() => setActiveTab("ats")}
          >
            <BarChart3 size={16} />
            <span>ATS Audit & Match</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="ai-studio-body">
          {/* TAB 1: AI CO-PILOT CHAT */}
          {activeTab === "copilot" && (
            <div className="copilot-tab-container">
              {/* Quick Prompt Pills */}
              <div className="quick-prompts-wrapper">
                <p className="quick-prompts-title">Instant Agent Actions:</p>
                <div className="quick-prompt-chips">
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => handleSendMessage("Re-architect my work experience bullet points using the Google XYZ / STAR formula with measurable metrics.")}
                  >
                    <Star size={13} className="shrink-0 text-amber-400" />
                    <span>STAR Bullet Optimizer</span>
                  </button>
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={handleAutoGenerateSummary}
                  >
                    <FileText size={13} className="shrink-0 text-brand-blue-400" />
                    <span>Auto-Draft Executive Summary</span>
                  </button>
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => handleSendMessage("Give me a list of the top 10 highest-impact ATS keywords to include for my target role.")}
                  >
                    <Target size={13} className="shrink-0 text-emerald-400" />
                    <span>Top 10 ATS Keywords</span>
                  </button>
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => handleSendMessage("Critique my current resume draft and suggest 3 high-impact upgrades to stand out to recruiters.")}
                  >
                    <Search size={13} className="shrink-0 text-purple-400" />
                    <span>3-Point Recruiter Critique</span>
                  </button>
                </div>
              </div>

              {/* Chat Thread */}
              <div className="copilot-chat-thread">
                {messages.map((m, idx) => (
                  <div key={idx} className={`chat-message-bubble ${m.role}`}>
                    <div className="chat-avatar flex items-center justify-center">
                      {m.role === "user" ? <User size={14} className="text-slate-300" /> : <Sparkles size={14} className="text-cyan-400" />}
                    </div>
                    <div className="chat-content">
                      <div className="chat-text" style={{ whiteSpace: "pre-wrap" }}>
                        {m.content}
                      </div>
                      {m.model && (
                        <div className="chat-model-tag">
                          Generated via {m.model}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="chat-message-bubble assistant loading">
                    <div className="chat-avatar"><Sparkles size={14} className="animate-spin" /></div>
                    <div className="chat-content">
                      <div className="chat-typing-indicator">
                        <span></span><span></span><span></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="copilot-input-bar">
                <input
                  type="text"
                  placeholder="Ask your Resume Agent anything (e.g., 'Rewrite bullet 1 to emphasize leadership')..."
                  value={inputMessage}
                  onChange={e => setInputMessage(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                  disabled={isChatLoading}
                />
                <button
                  className="copilot-send-btn"
                  onClick={() => handleSendMessage()}
                  disabled={isChatLoading || !inputMessage.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: CATEGORIZED RESUME TEMPLATES */}
          {activeTab === "templates" && (
            <div className="templates-tab-container">
              <div className="templates-category-filter">
                <button
                  className={`category-pill ${activeCategory === "all" ? "active" : ""}`}
                  onClick={() => setActiveCategory("all")}
                >
                  All Templates
                </button>
                {RESUME_TEMPLATE_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    className={`category-pill ${activeCategory === cat.id ? "active" : ""}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="templates-categories-list">
                {filteredCategories.map(cat => (
                  <div key={cat.id} className="category-group">
                    <div className="category-group-header">
                      <div>
                        <h3 className="category-group-title">{cat.name}</h3>
                        <p className="category-group-desc">{cat.description}</p>
                      </div>
                      <span className="category-group-badge" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                        {cat.badge}
                      </span>
                    </div>

                    <div className="template-grid">
                      {cat.templates.map(t => {
                        const isSelected = currentTemplate === t.id || currentTemplate === t.id.replace('.html.j2', '');
                        return (
                          <div
                            key={t.id}
                            className={`template-card ${isSelected ? "selected" : ""}`}
                            onClick={() => {
                              onSelectTemplate(t.id);
                              toast.success(`Template changed to ${t.name}`);
                            }}
                          >
                            <div className="template-card-preview-mock">
                              <div className="mock-header" style={{ backgroundColor: cat.color }}></div>
                              <div className="mock-lines">
                                <div className="mock-line title"></div>
                                <div className="mock-line half"></div>
                                <div className="mock-line full"></div>
                                <div className="mock-line full"></div>
                              </div>
                              {isSelected && (
                                <div className="selected-check-badge">
                                  <Check size={16} />
                                </div>
                              )}
                            </div>
                            <div className="template-card-info">
                              <h4 className="template-card-name">{t.name}</h4>
                              <div className="template-card-meta">
                                <span className="template-layout-tag">{t.layout}</span>
                                <span className="template-style-tag">{t.tag}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GENAI DYNAMIC TEMPLATE CREATOR */}
          {activeTab === "genai" && (
            <div className="genai-tab-container">
              <div className="genai-banner">
                <Wand2 size={28} className="text-cyan-400" />
                <div>
                  <h3 className="genai-banner-title">LLM Dynamic Resume Style Generator</h3>
                  <p className="genai-banner-desc">
                    Describe your dream aesthetic in natural language. Gemini 3.6 synthesizes custom color schemes, typography rules, and border highlights in real time.
                  </p>
                </div>
              </div>

              <div className="genai-prompt-box">
                <label className="genai-input-label">Describe your custom resume style:</label>
                <textarea
                  className="genai-textarea"
                  rows={3}
                  placeholder="e.g. Modern Cyberpunk with midnight slate background, vibrant cyan section headers, and pill-shaped tech skill badges..."
                  value={stylePrompt}
                  onChange={e => setStylePrompt(e.target.value)}
                />

                <div className="genai-presets">
                  <span className="presets-label">Popular AI Vibes:</span>
                  <button
                    className="preset-btn inline-flex items-center gap-1.5"
                    onClick={() => {
                      setStylePrompt("Silicon Valley Clean Minimalist with deep indigo accents and refined gray borders");
                      handleGenerateGenAiTheme("Silicon Valley Clean Minimalist with deep indigo accents and refined gray borders");
                    }}
                  >
                    <Rocket size={13} className="shrink-0 text-indigo-400" />
                    <span>Silicon Valley Indigo</span>
                  </button>
                  <button
                    className="preset-btn inline-flex items-center gap-1.5"
                    onClick={() => {
                      setStylePrompt("Nordic Slate & Emerald with crisp typography, modern cards, and subtle dividers");
                      handleGenerateGenAiTheme("Nordic Slate & Emerald with crisp typography, modern cards, and subtle dividers");
                    }}
                  >
                    <TreePine size={13} className="shrink-0 text-emerald-400" />
                    <span>Nordic Emerald</span>
                  </button>
                  <button
                    className="preset-btn inline-flex items-center gap-1.5"
                    onClick={() => {
                      setStylePrompt("Wall Street Midnight with rich gold highlights, serif headings, and sharp margins");
                      handleGenerateGenAiTheme("Wall Street Midnight with rich gold highlights, serif headings, and sharp margins");
                    }}
                  >
                    <Gem size={13} className="shrink-0 text-amber-400" />
                    <span>Wall Street Gold</span>
                  </button>
                </div>

                <button
                  className="genai-generate-btn"
                  onClick={() => handleGenerateGenAiTheme()}
                  disabled={isGenAiLoading || !stylePrompt.trim()}
                >
                  <Wand2 size={18} className={isGenAiLoading ? "animate-spin" : ""} />
                  <span>{isGenAiLoading ? "Synthesizing Template..." : "Generate & Apply AI Style"}</span>
                </button>
              </div>

              {generatedTheme && (
                <div className="generated-theme-card">
                  <div className="theme-card-header">
                    <CheckCircle2 size={20} className="text-emerald-400" />
                    <h4 className="theme-card-title">{generatedTheme.themeName}</h4>
                    <span className="theme-model-badge">Synthesized via {generatedTheme.aiModel || "Gemini 3.6"}</span>
                  </div>
                  <div className="theme-colors-palette">
                    <div className="color-swatch-item">
                      <span className="color-bubble" style={{ backgroundColor: generatedTheme.primaryColor }}></span>
                      <span className="color-hex">{generatedTheme.primaryColor}</span>
                      <span className="color-label">Primary</span>
                    </div>
                    <div className="color-swatch-item">
                      <span className="color-bubble" style={{ backgroundColor: generatedTheme.accentColor }}></span>
                      <span className="color-hex">{generatedTheme.accentColor}</span>
                      <span className="color-label">Accent</span>
                    </div>
                    <div className="color-swatch-item">
                      <span className="color-bubble" style={{ backgroundColor: generatedTheme.textColor }}></span>
                      <span className="color-hex">{generatedTheme.textColor}</span>
                      <span className="color-label">Text</span>
                    </div>
                  </div>
                  <div className="theme-css-preview">
                    <p className="css-preview-title">Injected Custom CSS Override:</p>
                    <pre className="css-code-block">{generatedTheme.customCss}</pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ATS AUDIT & MATCH */}
          {activeTab === "ats" && (
            <div className="ats-tab-container">
              <div className="ats-input-section">
                <label className="ats-input-label">Target Job Description (Optional for strict keyword matching):</label>
                <textarea
                  className="ats-textarea"
                  rows={4}
                  placeholder="Paste the target job description here to check keyword alignment and ATS score..."
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                />
                <button
                  className="ats-run-btn"
                  onClick={handleRunAtsAudit}
                  disabled={isAtsLoading}
                >
                  <BarChart3 size={18} className={isAtsLoading ? "animate-spin" : ""} />
                  <span>{isAtsLoading ? "Auditing Resume ATS..." : "Run Real-time ATS Audit"}</span>
                </button>
              </div>

              {atsResult && (
                <div className="ats-results-display">
                  {/* Score Top Card */}
                  <div className="ats-score-overview">
                    <div className="ats-gauge-circle">
                      <span className="gauge-number">{atsResult.atsScore}%</span>
                      <span className="gauge-label">ATS Score</span>
                    </div>
                    <div className="ats-score-summary">
                      <h4 className="ats-rating-title">{atsResult.rating || "Strong Candidate"}</h4>
                      <p className="ats-rating-desc">
                        Audited with Google Gemini 3.6 algorithmic parser against modern ATS standards (Workday, Taleo, Lever).
                      </p>
                    </div>
                  </div>

                  {/* Section Scores */}
                  {atsResult.sectionScores && (
                    <div className="ats-section-bars">
                      <h5 className="ats-subheading">Section Quality Breakdown</h5>
                      <div className="section-bars-grid">
                        {Object.entries(atsResult.sectionScores).map(([sec, val]) => (
                          <div key={sec} className="section-bar-item">
                            <div className="bar-label-row">
                              <span className="sec-name">{sec.toUpperCase()}</span>
                              <span className="sec-val">{val}%</span>
                            </div>
                            <div className="progress-track">
                              <div className="progress-fill" style={{ width: `${val}%` }}></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched vs Missing Keywords */}
                  <div className="ats-keywords-dual">
                    <div className="keywords-col matched">
                      <h5 className="keywords-title">
                        <CheckCircle2 size={16} className="text-emerald-400" /> Matched Keywords
                      </h5>
                      <div className="keyword-tags">
                        {(atsResult.matchedKeywords || []).map((k, i) => (
                          <span key={i} className="kw-tag matched">{k}</span>
                        ))}
                      </div>
                    </div>
                    <div className="keywords-col missing">
                      <h5 className="keywords-title">
                        <AlertCircle size={16} className="text-amber-400" /> Recommended Keywords
                      </h5>
                      <div className="keyword-tags">
                        {(atsResult.missingKeywords || []).map((k, i) => (
                          <span key={i} className="kw-tag missing">+{k}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actionable Recommendations */}
                  {atsResult.improvements && (
                    <div className="ats-recommendations">
                      <h5 className="ats-subheading">Actionable Optimization Checklist</h5>
                      <ul className="recs-list">
                        {atsResult.improvements.map((imp, idx) => (
                          <li key={idx} className="rec-item">
                            <ChevronRight size={16} className="text-cyan-400 flex-shrink-0" />
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIStudioDrawer;
