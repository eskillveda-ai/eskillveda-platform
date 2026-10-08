import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles, Bot, Palette, BarChart3, Send, CheckCircle2,
  Wand2, Cpu, ArrowRight, RefreshCw, Layers, ShieldCheck,
  AlertCircle, ChevronRight, Check, Star, FileText, Target,
  Search, User, Rocket, Plus, Trash2, Globe, Linkedin, Github,
  Twitter, GraduationCap, Briefcase, MapPin, Phone, Mail,
  ExternalLink, FileCheck, Award, Eye, Download,
  Languages, Compass, RotateCcw, TrendingUp, CheckCheck
} from "lucide-react";
import toast from "react-hot-toast";
import {
  chatWithResumeAgent,
  analyzeResumeAts,
  generateAiCustomTemplate,
  enhanceJobHistoryWithQueryAI,
  synthesizeCompleteResumeFromScratch,
  enhanceExistingResumeContent,
  suggestTemplatesWithTavily,
  SARVAM_SUPPORTED_LANGUAGES,
  translateEntireResumeWithSarvam,
  translateEntireResumeWithGemini
} from "../../../../../services/resumeAiService";
import { saveResume } from "../../../../../services/resumeAPI";
import { RESUME_TEMPLATE_CATEGORIES } from "../../data/templateCategories";
import "./AIStudioDrawer.css";

const AIStudioDrawer = ({
  isOpen,
  onClose,
  resumeData,
  setResumeData,
  currentTemplate,
  resumeId = null,
  setResumeId = null,
  onSelectTemplate,
  onApplyCustomCss
}) => {
  const navigate = useNavigate();

  // Primary navigation: workflow | copilot | templates | genai | ats
  const [activeTab, setActiveTab] = useState("workflow");
  const [activeCategory, setActiveCategory] = useState("all");

  // Workflow sub-mode: "scratch" (Create New) | "update" (Update Existing)
  const isExistingResume = Boolean(
    resumeData?.personal_info?.full_name ||
    (resumeData?.experience && resumeData.experience.length > 0) ||
    (resumeData?.education && resumeData.education.length > 0) ||
    resumeId
  );
  const [workflowMode, setWorkflowMode] = useState(isExistingResume ? "update" : "scratch");

  // ----------------------------------------------------
  // WORKFLOW A: CREATE NEW RESUME FROM SCRATCH STATE
  // ----------------------------------------------------
  const [scratchStep, setScratchStep] = useState(1); // 1: Contact/Socials, 2: Education, 3: Job History, 4: Target/Summary, 5: Template & Save

  // Step 1: Contact & Social Network Details
  const [scratchContact, setScratchContact] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    location: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    twitter_url: ""
  });

  // Step 2: Educational Details
  const [scratchEducation, setScratchEducation] = useState([
    {
      degree: "B.Tech in Computer Science and Engineering",
      institute: "Delhi Technological University",
      graduationDate: "2023 - 2027",
      grade: "8.9 CGPA"
    }
  ]);

  // Step 3: Job History (comes with AI enhance for user query)
  const [scratchJobHistory, setScratchJobHistory] = useState([
    {
      title: "Full Stack Engineer Intern",
      company: "TechNova Solutions",
      location: "Bangalore, India",
      startDate: "May 2026",
      endDate: "Aug 2026",
      userQuery: "I built REST microservices with Node.js and MongoDB, improved query performance by 40% with Redis caching, and set up Docker containers on AWS.",
      description: [
        "Architected scalable REST microservices using Node.js, Express, and MongoDB, handling over 25,000 daily API transactions.",
        "Integrated Redis in-memory caching layer, slashing database query response latency by 40%.",
        "Configured Dockerized deployment workflows on AWS ECS, ensuring 99.9% application uptime across staging and production."
      ],
      isEnhancing: false
    }
  ]);

  // Step 4: Target Role & Auto-Synthesize Profile
  const [scratchTargetRole, setScratchTargetRole] = useState("Full Stack Software Engineer");
  const [scratchSummary, setScratchSummary] = useState("");
  const [scratchSkills, setScratchSkills] = useState([
    "JavaScript", "TypeScript", "React.js", "Node.js", "Express",
    "MongoDB", "Redis", "Docker", "AWS", "REST APIs", "Git", "System Design"
  ]);
  const [isSynthesizingProfile, setIsSynthesizingProfile] = useState(false);

  // Step 5: Template Selection & Real Save
  const [selectedScratchTemplate, setSelectedScratchTemplate] = useState(
    currentTemplate || "template_splitbox_01_blue_modern.html.j2"
  );
  const [isSavingScratchResume, setIsSavingScratchResume] = useState(false);
  const [scratchSavedResult, setScratchSavedResult] = useState(null);

  // ----------------------------------------------------
  // WORKFLOW B: UPDATE EXISTING RESUME STATE
  // ----------------------------------------------------
  const [updateActionType, setUpdateActionType] = useState("template_only"); // "template_only" | "content_only" | "both"
  const [updateTemplateChoice, setUpdateTemplateChoice] = useState(
    currentTemplate || "template_01_bw_classic.html.j2"
  );
  const [updateTargetRole, setUpdateTargetRole] = useState(resumeData?.targetRole || "Software Engineer");
  const [isUpdatingExisting, setIsUpdatingExisting] = useState(false);
  const [existingUpdateResult, setExistingUpdateResult] = useState(null);

  // ----------------------------------------------------
  // TAVILY RUN-TIME TEMPLATE SUGGESTER STATE
  // ----------------------------------------------------
  const [isTavilySearching, setIsTavilySearching] = useState(false);
  const [tavilySuggestion, setTavilySuggestion] = useState(null);
  const [tavilySearchQuery, setTavilySearchQuery] = useState("");

  // ----------------------------------------------------
  // SARVAM AI MULTILINGUAL TRANSLATION STATE
  // ----------------------------------------------------
  const [sarvamTargetLang, setSarvamTargetLang] = useState("hi-IN");
  const [isSarvamTranslating, setIsSarvamTranslating] = useState(false);
  const [translatedResumePreview, setTranslatedResumePreview] = useState(null);
  const [sarvamSections, setSarvamSections] = useState({
    targetRole: true,
    summary: true,
    experience: true,
    education: true
  });
  const [isApplyingTranslation, setIsApplyingTranslation] = useState(false);
  const [sarvamResultStatus, setSarvamResultStatus] = useState(null);
  const [translationEnginePreference, setTranslationEnginePreference] = useState("auto"); // "auto" | "sarvam" | "gemini"

  // ----------------------------------------------------
  // AI Co-Pilot Chat State
  // ----------------------------------------------------
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your **eSkillVeda Resume Agent Studio Co-pilot**, powered by **Gemini Flash** with **Cohere fallback**.\n\nI can help you:\n- Create a brand new resume from scratch with the **Agent Workflow**\n- Enhance your job history queries into Google XYZ / STAR bullets\n- Update existing resumes by changing templates or content\n- Boost your ATS match score to 90%+\n\nHow can I help elevate your career journey today?"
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

  // Sync loaded resumeData if available
  useEffect(() => {
    if (resumeData?.targetRole) {
      setUpdateTargetRole(resumeData.targetRole);
    }
    if (currentTemplate) {
      setSelectedScratchTemplate(currentTemplate);
      setUpdateTemplateChoice(currentTemplate);
    }
  }, [resumeData, currentTemplate]);

  // ----------------------------------------------------
  // HANDLERS: CREATE FROM SCRATCH FLOW
  // ----------------------------------------------------
  const handleAddEducationEntry = () => {
    setScratchEducation(prev => [
      ...prev,
      { degree: "", institute: "", graduationDate: "", grade: "" }
    ]);
  };

  const handleRemoveEducationEntry = (index) => {
    setScratchEducation(prev => prev.filter((_, i) => i !== index));
  };

  const handleEducationChange = (index, field, value) => {
    setScratchEducation(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleAddJobEntry = () => {
    setScratchJobHistory(prev => [
      ...prev,
      {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        userQuery: "",
        description: [],
        isEnhancing: false
      }
    ]);
  };

  const handleRemoveJobEntry = (index) => {
    setScratchJobHistory(prev => prev.filter((_, i) => i !== index));
  };

  const handleJobFieldChange = (index, field, value) => {
    setScratchJobHistory(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Trigger real AI enhancement for Job History query
  const handleEnhanceJobWithAI = async (index) => {
    const job = scratchJobHistory[index];
    if (!job.userQuery || !job.userQuery.trim()) {
      toast.error("Please enter a short description or query of what you did in this role!");
      return;
    }

    setScratchJobHistory(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], isEnhancing: true };
      return updated;
    });

    const toastId = toast.loading(`AI Enhancing ${job.title || "Job Experience"} with STAR formula...`);
    try {
      const result = await enhanceJobHistoryWithQueryAI(job.userQuery, job.title, job.company);
      setScratchJobHistory(prev => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          description: result.bullets,
          isEnhancing: false
        };
        return updated;
      });

      // Auto-merge newly discovered skills
      if (result.skills && result.skills.length > 0) {
        setScratchSkills(prev => {
          const combined = [...prev, ...result.skills];
          return Array.from(new Set(combined));
        });
      }

      toast.success(`Enhanced with ${result.bullets.length} STAR bullets via ${result.model || "Gemini"}!`, { id: toastId });
    } catch (err) {
      toast.error("AI enhancement notice: " + err.message, { id: toastId });
      setScratchJobHistory(prev => {
        const updated = [...prev];
        updated[index] = { ...updated[index], isEnhancing: false };
        return updated;
      });
    }
  };

  // Auto-synthesize full profile (Summary & Skills) with AI
  const handleSynthesizeProfile = async () => {
    setIsSynthesizingProfile(true);
    const toastId = toast.loading("Synthesizing Executive Summary & ATS Skills with Gemini...");
    try {
      const synthesized = await synthesizeCompleteResumeFromScratch({
        contact: scratchContact,
        education: scratchEducation,
        jobHistory: scratchJobHistory,
        targetRole: scratchTargetRole,
        socialProfiles: {
          linkedin_url: scratchContact.linkedin_url,
          github_url: scratchContact.github_url,
          portfolio_url: scratchContact.portfolio_url,
          twitter_url: scratchContact.twitter_url
        }
      });

      setScratchSummary(synthesized.summary);
      if (synthesized.skills && synthesized.skills.length > 0) {
        setScratchSkills(synthesized.skills);
      }
      toast.success("Executive summary and ATS skills synthesized!", { id: toastId });
    } catch (err) {
      toast.error("Profile synthesis notice: " + err.message, { id: toastId });
    } finally {
      setIsSynthesizingProfile(false);
    }
  };

  // Final Action: Create & Save Real Resume
  const handleCreateAndSaveRealResume = async () => {
    if (!scratchContact.full_name.trim()) {
      toast.error("Please enter your Full Name in Step 1.");
      setScratchStep(1);
      return;
    }
    if (!scratchContact.email.trim()) {
      toast.error("Please enter your Email in Step 1.");
      setScratchStep(1);
      return;
    }

    setIsSavingScratchResume(true);
    const toastId = toast.loading("Saving real resume to Resume Docs...");

    try {
      // Assemble full real payload
      const finalResumeData = {
        personal_info: {
          full_name: scratchContact.full_name,
          email: scratchContact.email,
          phone_number: scratchContact.phone_number,
          location: scratchContact.location,
          linkedin_url: scratchContact.linkedin_url,
          github_url: scratchContact.github_url,
          portfolio_url: scratchContact.portfolio_url,
          twitter_url: scratchContact.twitter_url
        },
        targetRole: scratchTargetRole || "Software Engineer",
        templateName: selectedScratchTemplate,
        summary: scratchSummary || `Dedicated ${scratchTargetRole} with practical expertise across modern software engineering practices, project delivery, and scalable systems.`,
        skills: scratchSkills,
        experience: scratchJobHistory.map(j => ({
          title: j.title || "Software Engineer",
          company: j.company || "Company",
          location: j.location || "",
          startDate: j.startDate || "",
          endDate: j.endDate || "",
          description: j.description && j.description.length > 0 ? j.description : [j.userQuery || "Contributed to software engineering projects."]
        })),
        education: scratchEducation.map(e => ({
          institute: e.institute || "University",
          degree: e.degree || "Degree",
          graduationDate: e.graduationDate || "",
          grade: e.grade || ""
        })),
        projects: [],
        certifications: []
      };

      const response = await saveResume(finalResumeData);
      const newResumeId = response.resume_id;

      // Update parent context & live builder state
      setResumeData(finalResumeData);
      if (setResumeId && newResumeId) {
        setResumeId(newResumeId);
      }
      if (onSelectTemplate) {
        onSelectTemplate(selectedScratchTemplate);
      }

      setScratchSavedResult({
        resumeId: newResumeId,
        resumeData: finalResumeData,
        templateName: selectedScratchTemplate
      });

      toast.success("Real resume created & saved to Resume Docs!", { id: toastId });
    } catch (err) {
      toast.error("Failed to save resume: " + err.message, { id: toastId });
    } finally {
      setIsSavingScratchResume(false);
    }
  };

  // ----------------------------------------------------
  // HANDLERS: UPDATE EXISTING RESUME FLOW
  // ----------------------------------------------------
  const handleUpdateExistingResume = async () => {
    setIsUpdatingExisting(true);
    const toastId = toast.loading("Updating existing resume...");

    try {
      let updatedData = { ...resumeData };

      if (updateActionType === "template_only") {
        // Option 1: Update resume with different resume template while keeping contents 100% same
        updatedData.templateName = updateTemplateChoice;
        if (onSelectTemplate) {
          onSelectTemplate(updateTemplateChoice);
        }
        await saveResume(updatedData, resumeId);
        setResumeData(updatedData);

        setExistingUpdateResult({
          type: "template_only",
          message: `Resume template switched to "${updateTemplateChoice}" with all contents preserved.`
        });
        toast.success(`Template updated to "${updateTemplateChoice}"! Contents kept identical.`, { id: toastId });
      } else if (updateActionType === "content_only") {
        // Option 2: Update only the contents keeping the same template
        const currentSavedTemplate = resumeData.templateName || currentTemplate;
        
        // AI polish contents for target role
        const enhancedContent = await enhanceExistingResumeContent(resumeData, updateTargetRole);
        updatedData.summary = enhancedContent.summary || updatedData.summary;
        if (enhancedContent.skills) {
          updatedData.skills = enhancedContent.skills;
        }
        updatedData.targetRole = updateTargetRole;
        updatedData.templateName = currentSavedTemplate; // explicitly preserve same template!

        await saveResume(updatedData, resumeId);
        setResumeData(updatedData);

        setExistingUpdateResult({
          type: "content_only",
          message: `Resume contents enhanced for "${updateTargetRole}"! Template (${currentSavedTemplate}) strictly preserved.`
        });
        toast.success("Resume contents updated! Template kept exactly same.", { id: toastId });
      } else {
        // Option 3: Both
        updatedData.templateName = updateTemplateChoice;
        updatedData.targetRole = updateTargetRole;
        if (onSelectTemplate) {
          onSelectTemplate(updateTemplateChoice);
        }
        await saveResume(updatedData, resumeId);
        setResumeData(updatedData);

        setExistingUpdateResult({
          type: "both",
          message: `Resume template and contents successfully updated!`
        });
        toast.success("Resume contents and template updated!", { id: toastId });
      }
    } catch (err) {
      toast.error("Update failed: " + err.message, { id: toastId });
    } finally {
      setIsUpdatingExisting(false);
    }
  };

  // ----------------------------------------------------
  // HANDLERS: TAVILY RUN-TIME TEMPLATE SUGGESTION
  // ----------------------------------------------------
  const handleRunTavilySuggestion = async (roleOverride = null) => {
    const roleToUse = roleOverride || scratchTargetRole || updateTargetRole || resumeData?.targetRole || "Software Engineer";
    setIsTavilySearching(true);
    setTavilySearchQuery(roleToUse);
    const toastId = toast.loading(`Tavily live searching 2026 hiring trends for "${roleToUse}"...`);
    try {
      const result = await suggestTemplatesWithTavily({
        targetRole: roleToUse,
        experienceLevel: "Mid-Senior",
        userContext: scratchSkills?.slice(0, 6)?.join(", ") || (resumeData?.skills || []).slice(0, 6).join(", ")
      });
      setTavilySuggestion(result);
      toast.success(`Tavily matched "${result.recommendedTemplateName}" (${result.matchScore}% ATS match)!`, { id: toastId });
    } catch (err) {
      toast.error("Tavily suggestion notice: " + err.message, { id: toastId });
    } finally {
      setIsTavilySearching(false);
    }
  };

  const handleApplyTavilyTemplate = (templateId) => {
    setSelectedScratchTemplate(templateId);
    setUpdateTemplateChoice(templateId);
    if (onSelectTemplate) {
      onSelectTemplate(templateId);
    }
    toast.success(`Applied "${templateId}" recommended by Tavily!`);
  };

  // ----------------------------------------------------
  // HANDLERS: SARVAM AI MULTILINGUAL RESUME TRANSLATION
  // ----------------------------------------------------
  const handleTranslateWithSarvam = async (selectedCode = null, forcedEngine = null) => {
    const targetCode = selectedCode || sarvamTargetLang;
    const langObj = SARVAM_SUPPORTED_LANGUAGES.find(l => l.code === targetCode) || { name: targetCode, localName: targetCode };
    const engineToUse = forcedEngine || translationEnginePreference;

    setIsSarvamTranslating(true);
    const engineLabel = engineToUse === "gemini" ? "Google Gemini Flash Models" : "Sarvam AI (with Gemini Fallback)";
    const toastId = toast.loading(`Translating resume to ${langObj.name} (${langObj.localName}) using ${engineLabel}...`);

    try {
      let sourceData = resumeData;
      const hasContent = Boolean(sourceData?.summary || (sourceData?.experience && sourceData.experience.length > 0));

      if (!hasContent && scratchContact.full_name) {
        sourceData = await synthesizeCompleteResumeFromScratch({
          contact: scratchContact,
          socialProfiles: {
            linkedin_url: scratchContact.linkedin_url,
            github_url: scratchContact.github_url,
            portfolio_url: scratchContact.portfolio_url
          },
          education: scratchEducation,
          jobHistory: scratchJobHistory,
          targetRole: scratchTargetRole
        });
      }

      let translated;
      if (engineToUse === "gemini") {
        translated = await translateEntireResumeWithGemini({
          resumeData: sourceData,
          targetLang: targetCode,
          langName: `${langObj.name} (${langObj.localName})`
        });
      } else {
        translated = await translateEntireResumeWithSarvam({
          resumeData: sourceData,
          targetLang: targetCode,
          translateSections: sarvamSections,
          engine: engineToUse
        });
      }

      setTranslatedResumePreview(translated);
      const usedEngine = translated.translationEngine || "AI Translation";
      toast.success(`Resume translated into ${langObj.name} using ${usedEngine}!`, { id: toastId });
    } catch (err) {
      console.warn("[Translate UI] Primary translation failed, executing automatic fallback to Gemini translation models:", err.message);
      try {
        const geminiFallback = await translateEntireResumeWithGemini({
          resumeData: resumeData,
          targetLang: targetCode,
          langName: `${langObj.name} (${langObj.localName})`,
          fallbackReason: `Primary failed: ${err.message}`
        });
        setTranslatedResumePreview(geminiFallback);
        toast.success(`Translated into ${langObj.name} with Gemini Translation Models (Fallback)!`, { id: toastId });
      } catch (geminiErr) {
        toast.error("Translation notice: " + geminiErr.message, { id: toastId });
      }
    } finally {
      setIsSarvamTranslating(false);
    }
  };

  const handleApplyTranslatedResume = async () => {
    if (!translatedResumePreview) return;
    setIsApplyingTranslation(true);
    const toastId = toast.loading("Saving translated resume to real storage...");

    try {
      setResumeData(translatedResumePreview);
      const targetResumeId = resumeId || "resume_" + Date.now();
      await saveResume(translatedResumePreview, targetResumeId);
      if (setResumeId) setResumeId(targetResumeId);

      setSarvamResultStatus({
        langName: translatedResumePreview.translatedLanguageName,
        message: `Resume successfully translated into ${translatedResumePreview.translatedLanguageName} and saved to your Resume Docs!`
      });
      toast.success("Resume updated with Sarvam translation and saved to Resume Docs!", { id: toastId });
    } catch (err) {
      toast.error("Failed to save translated resume: " + err.message, { id: toastId });
    } finally {
      setIsApplyingTranslation(false);
    }
  };

  const handleRevertToOriginalEnglish = async () => {
    if (!resumeData?._originalEnglish) {
      toast.error("No original English content found in history.");
      return;
    }
    const orig = resumeData._originalEnglish;
    const restored = {
      ...resumeData,
      targetRole: orig.targetRole || resumeData.targetRole,
      summary: orig.summary || resumeData.summary,
      experience: orig.experience || resumeData.experience,
      education: orig.education || resumeData.education,
      skills: orig.skills || resumeData.skills,
      isTranslated: false,
      translatedLanguage: "en-IN",
      translatedLanguageName: "English"
    };

    setResumeData(restored);
    await saveResume(restored, resumeId);
    setTranslatedResumePreview(null);
    setSarvamResultStatus(null);
    toast.success("Reverted to original English content!");
  };

  // ----------------------------------------------------
  // GENERAL CO-PILOT CHAT HANDLER
  // ----------------------------------------------------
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
      toast.error("AI Coach response notice: " + error.message);
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Sorry, I had trouble connecting to the generative AI models. Please verify your network connection."
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunAtsAudit = async () => {
    setIsAtsLoading(true);
    const toastId = toast.loading("Analyzing ATS Match with Gemini Flash...");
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
      toast.success(`Theme "${theme.themeName}" synthesized via ${theme.aiModel || "Gemini"}!`, { id: toastId });
    } catch (error) {
      toast.error("GenAI template generation notice: " + error.message, { id: toastId });
    } finally {
      setIsGenAiLoading(false);
    }
  };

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
              <h2 className="ai-studio-title">Resume Builder Agent</h2>
              <div className="ai-engine-badge">
                <Cpu size={12} />
                <span>Gemini Flash • Tavily Search • Sarvam AI</span>
                <span className="ai-status-dot"></span>
                <span className="ai-fallback-text">Real Data Sync Active</span>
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
            className={`ai-studio-tab ${activeTab === "workflow" ? "active highlight-tab" : ""}`}
            onClick={() => setActiveTab("workflow")}
          >
            <Rocket size={16} />
            <span>Agent Workflow</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "copilot" ? "active" : ""}`}
            onClick={() => setActiveTab("copilot")}
          >
            <Bot size={16} />
            <span>AI Co-pilot</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "translate" ? "active highlight-tab-sarvam" : ""}`}
            onClick={() => setActiveTab("translate")}
          >
            <Globe size={16} />
            <span>Translate (Sarvam AI)</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "templates" ? "active" : ""}`}
            onClick={() => setActiveTab("templates")}
          >
            <Layers size={16} />
            <span>Templates</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "genai" ? "active" : ""}`}
            onClick={() => setActiveTab("genai")}
          >
            <Wand2 size={16} />
            <span>GenAI Styles</span>
          </button>
          <button
            className={`ai-studio-tab ${activeTab === "ats" ? "active" : ""}`}
            onClick={() => setActiveTab("ats")}
          >
            <BarChart3 size={16} />
            <span>ATS Audit</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="ai-studio-body">
          {/* TAB 1: AGENT WORKFLOW (NEW RESUME FROM SCRATCH & UPDATE EXISTING) */}
          {activeTab === "workflow" && (
            <div className="agent-workflow-container">
              {/* Mode Toggle Banner */}
              <div className="workflow-mode-selector">
                <button
                  type="button"
                  className={`mode-btn ${workflowMode === "scratch" ? "active" : ""}`}
                  onClick={() => {
                    setWorkflowMode("scratch");
                    setScratchSavedResult(null);
                  }}
                >
                  <Plus size={16} />
                  <span>Create from Scratch</span>
                </button>
                <button
                  type="button"
                  className={`mode-btn ${workflowMode === "update" ? "active" : ""}`}
                  onClick={() => {
                    setWorkflowMode("update");
                    setExistingUpdateResult(null);
                  }}
                >
                  <RefreshCw size={16} />
                  <span>Update Existing Resume</span>
                </button>
              </div>

              {/* MODE 1: CREATE NEW RESUME FROM SCRATCH */}
              {workflowMode === "scratch" && (
                <div className="scratch-wizard">
                  {/* Step Progress Pills */}
                  <div className="scratch-steps-bar">
                    {[
                      { step: 1, label: "Contact & Socials", icon: User },
                      { step: 2, label: "Education", icon: GraduationCap },
                      { step: 3, label: "Job & AI Enhance", icon: Briefcase },
                      { step: 4, label: "Target & Summary", icon: Target },
                      { step: 5, label: "Template & Save", icon: FileCheck }
                    ].map(s => (
                      <button
                        key={s.step}
                        type="button"
                        className={`scratch-step-pill ${scratchStep === s.step ? "active" : ""} ${scratchStep > s.step ? "completed" : ""}`}
                        onClick={() => setScratchStep(s.step)}
                      >
                        <s.icon size={13} />
                        <span>{s.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* SUCCESS MODAL / BANNER AFTER REAL SAVE */}
                  {scratchSavedResult && (
                    <div className="workflow-success-card">
                      <div className="success-icon-wrap">
                        <CheckCircle2 size={32} className="text-emerald-400" />
                      </div>
                      <h3>Resume Created Successfully on Real Data!</h3>
                      <p>
                        Your new resume for <strong>{scratchSavedResult.resumeData.personal_info?.full_name}</strong> ({scratchSavedResult.resumeData.targetRole}) has been created with template <code>{scratchSavedResult.templateName}</code>.
                      </p>
                      <div className="success-actions">
                        <button
                          type="button"
                          className="btn-docs-view"
                          onClick={() => {
                            onClose();
                            navigate('/resume-homepage');
                          }}
                        >
                          <FileText size={16} />
                          <span>View in Resume Docs</span>
                        </button>
                        <button
                          type="button"
                          className="btn-editor-view"
                          onClick={onClose}
                        >
                          <Eye size={16} />
                          <span>Continue in Studio Editor</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {!scratchSavedResult && (
                    <>
                      {/* STEP 1: CONTACT DETAILS & SOCIAL PROFILES */}
                      {scratchStep === 1 && (
                        <div className="wizard-step-card">
                          <div className="step-heading">
                            <h4>1. Contact & Social Network Profile Details</h4>
                            <p>Provide key contact information and links for recruiters to view your work.</p>
                          </div>

                          <div className="form-grid-2col">
                            <div className="workflow-field">
                              <label>Full Name *</label>
                              <div className="input-with-icon">
                                <User size={15} />
                                <input
                                  type="text"
                                  placeholder="e.g. Alex Sharma"
                                  value={scratchContact.full_name}
                                  onChange={e => setScratchContact({ ...scratchContact, full_name: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="workflow-field">
                              <label>Email Address *</label>
                              <div className="input-with-icon">
                                <Mail size={15} />
                                <input
                                  type="email"
                                  placeholder="alex@eskillveda.com"
                                  value={scratchContact.email}
                                  onChange={e => setScratchContact({ ...scratchContact, email: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="form-grid-2col">
                            <div className="workflow-field">
                              <label>Phone Number</label>
                              <div className="input-with-icon">
                                <Phone size={15} />
                                <input
                                  type="text"
                                  placeholder="+91 98765 43210"
                                  value={scratchContact.phone_number}
                                  onChange={e => setScratchContact({ ...scratchContact, phone_number: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="workflow-field">
                              <label>Location / City</label>
                              <div className="input-with-icon">
                                <MapPin size={15} />
                                <input
                                  type="text"
                                  placeholder="New Delhi, India"
                                  value={scratchContact.location}
                                  onChange={e => setScratchContact({ ...scratchContact, location: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>

                          <h5 className="sub-section-title">
                            <Globe size={15} /> Social Network Profiles
                          </h5>
                          <div className="form-grid-2col">
                            <div className="workflow-field">
                              <label>LinkedIn Profile URL</label>
                              <div className="input-with-icon">
                                <Linkedin size={15} />
                                <input
                                  type="url"
                                  placeholder="linkedin.com/in/username"
                                  value={scratchContact.linkedin_url}
                                  onChange={e => setScratchContact({ ...scratchContact, linkedin_url: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="workflow-field">
                              <label>GitHub Profile URL</label>
                              <div className="input-with-icon">
                                <Github size={15} />
                                <input
                                  type="url"
                                  placeholder="github.com/username"
                                  value={scratchContact.github_url}
                                  onChange={e => setScratchContact({ ...scratchContact, github_url: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="form-grid-2col">
                            <div className="workflow-field">
                              <label>Portfolio / Personal Website</label>
                              <div className="input-with-icon">
                                <ExternalLink size={15} />
                                <input
                                  type="url"
                                  placeholder="https://myportfolio.dev"
                                  value={scratchContact.portfolio_url}
                                  onChange={e => setScratchContact({ ...scratchContact, portfolio_url: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="workflow-field">
                              <label>Twitter / X Profile</label>
                              <div className="input-with-icon">
                                <Twitter size={15} />
                                <input
                                  type="text"
                                  placeholder="twitter.com/handle"
                                  value={scratchContact.twitter_url}
                                  onChange={e => setScratchContact({ ...scratchContact, twitter_url: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="wizard-step-footer">
                            <button
                              type="button"
                              className="wizard-next-btn"
                              onClick={() => {
                                if (!scratchContact.full_name || !scratchContact.email) {
                                  toast.error("Please enter Full Name and Email before proceeding.");
                                  return;
                                }
                                setScratchStep(2);
                              }}
                            >
                              <span>Next: Educational Details</span>
                              <ArrowRight size={16} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2: EDUCATIONAL DETAILS */}
                      {scratchStep === 2 && (
                        <div className="wizard-step-card">
                          <div className="step-heading">
                            <h4>2. Educational Details</h4>
                            <p>Add your degrees, universities, graduation timelines, and academic performance.</p>
                          </div>

                          {scratchEducation.map((edu, idx) => (
                            <div key={idx} className="repeatable-item-card">
                              <div className="repeatable-header">
                                <span className="item-badge">Education #{idx + 1}</span>
                                {scratchEducation.length > 1 && (
                                  <button
                                    type="button"
                                    className="item-delete-btn"
                                    onClick={() => handleRemoveEducationEntry(idx)}
                                    title="Remove this education entry"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                              <div className="form-grid-2col">
                                <div className="workflow-field">
                                  <label>Degree / Qualification *</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. B.Tech Computer Science"
                                    value={edu.degree}
                                    onChange={e => handleEducationChange(idx, "degree", e.target.value)}
                                  />
                                </div>
                                <div className="workflow-field">
                                  <label>Institute / University *</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Delhi Technological University"
                                    value={edu.institute}
                                    onChange={e => handleEducationChange(idx, "institute", e.target.value)}
                                  />
                                </div>
                              </div>
                              <div className="form-grid-2col">
                                <div className="workflow-field">
                                  <label>Graduation Year / Duration</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 2023 - 2027"
                                    value={edu.graduationDate}
                                    onChange={e => handleEducationChange(idx, "graduationDate", e.target.value)}
                                  />
                                </div>
                                <div className="workflow-field">
                                  <label>Grade / CGPA</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 8.9 / 10.0"
                                    value={edu.grade}
                                    onChange={e => handleEducationChange(idx, "grade", e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}

                          <button
                            type="button"
                            className="btn-add-repeatable"
                            onClick={handleAddEducationEntry}
                          >
                            <Plus size={15} />
                            <span>Add Another Degree / College</span>
                          </button>

                          <div className="wizard-step-footer">
                            <button
                              type="button"
                              className="wizard-back-btn"
                              onClick={() => setScratchStep(1)}
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              className="wizard-next-btn"
                              onClick={() => setScratchStep(3)}
                            >
                              <span>Next: Job History & AI Enhance</span>
                              <ArrowRight size={16} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: JOB HISTORY (COMES WITH AI ENHANCE FOR USER QUERY) */}
                      {scratchStep === 3 && (
                        <div className="wizard-step-card">
                          <div className="step-heading">
                            <h4>3. Job History (with AI Enhance for User Query)</h4>
                            <p>
                              Type your role and what you worked on in plain English. Click <strong>AI Enhance with Gemini</strong> to convert it into high-impact STAR achievement bullets!
                            </p>
                          </div>

                          {scratchJobHistory.map((job, idx) => (
                            <div key={idx} className="repeatable-item-card job-history-card">
                              <div className="repeatable-header">
                                <span className="item-badge">Work Experience #{idx + 1}</span>
                                {scratchJobHistory.length > 1 && (
                                  <button
                                    type="button"
                                    className="item-delete-btn"
                                    onClick={() => handleRemoveJobEntry(idx)}
                                    title="Remove this experience"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>

                              <div className="form-grid-2col">
                                <div className="workflow-field">
                                  <label>Job Title / Role *</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Full Stack Developer Intern"
                                    value={job.title}
                                    onChange={e => handleJobFieldChange(idx, "title", e.target.value)}
                                  />
                                </div>
                                <div className="workflow-field">
                                  <label>Company / Organization *</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Google / Microsoft / Startup"
                                    value={job.company}
                                    onChange={e => handleJobFieldChange(idx, "company", e.target.value)}
                                  />
                                </div>
                              </div>

                              <div className="form-grid-2col">
                                <div className="workflow-field">
                                  <label>Location</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Bangalore, India (or Remote)"
                                    value={job.location}
                                    onChange={e => handleJobFieldChange(idx, "location", e.target.value)}
                                  />
                                </div>
                                <div className="workflow-field">
                                  <label>Duration / Dates</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Jan 2026 - Present"
                                    value={job.startDate ? `${job.startDate} - ${job.endDate || 'Present'}` : ''}
                                    onChange={e => {
                                      const parts = e.target.value.split("-");
                                      handleJobFieldChange(idx, "startDate", parts[0]?.trim() || "");
                                      handleJobFieldChange(idx, "endDate", parts[1]?.trim() || "");
                                    }}
                                  />
                                </div>
                              </div>

                              {/* AI Enhance for User Query Section */}
                              <div className="ai-query-box">
                                <div className="ai-query-header">
                                  <label className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                                    <Sparkles size={14} />
                                    <span>AI Enhance: Tell AI what you did / User Query</span>
                                  </label>
                                  <button
                                    type="button"
                                    className="btn-trigger-ai-enhance"
                                    onClick={() => handleEnhanceJobWithAI(idx)}
                                    disabled={job.isEnhancing}
                                  >
                                    <Sparkles size={14} className={job.isEnhancing ? "animate-spin" : ""} />
                                    <span>{job.isEnhancing ? "Optimizing..." : "AI Enhance with Gemini"}</span>
                                  </button>
                                </div>
                                <textarea
                                  rows={3}
                                  className="query-textarea"
                                  placeholder="Describe your daily tasks, achievements, or tech stack in your own words (e.g., 'I built an auth service with JWT and Redis, improved checkout speed by 35%, and deployed Docker containers on AWS')..."
                                  value={job.userQuery}
                                  onChange={e => handleJobFieldChange(idx, "userQuery", e.target.value)}
                                />

                                {/* Render Enhanced STAR Bullets */}
                                {job.description && job.description.length > 0 && (
                                  <div className="enhanced-bullets-preview">
                                    <div className="bullets-heading">
                                      <CheckCircle2 size={14} className="text-emerald-400" />
                                      <span>Enhanced ATS Bullets (STAR Formula):</span>
                                    </div>
                                    <ul className="bullets-list">
                                      {job.description.map((b, bIdx) => (
                                        <li key={bIdx} className="bullet-row">
                                          <span className="bullet-dot">•</span>
                                          <input
                                            type="text"
                                            className="bullet-input"
                                            value={b}
                                            onChange={e => {
                                              const newDesc = [...job.description];
                                              newDesc[bIdx] = e.target.value;
                                              handleJobFieldChange(idx, "description", newDesc);
                                            }}
                                          />
                                          <button
                                            type="button"
                                            className="btn-bullet-del"
                                            onClick={() => {
                                              const newDesc = job.description.filter((_, i) => i !== bIdx);
                                              handleJobFieldChange(idx, "description", newDesc);
                                            }}
                                            title="Remove bullet"
                                          >
                                            &times;
                                          </button>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}

                          <button
                            type="button"
                            className="btn-add-repeatable"
                            onClick={handleAddJobEntry}
                          >
                            <Plus size={15} />
                            <span>Add Another Job Experience</span>
                          </button>

                          <div className="wizard-step-footer">
                            <button
                              type="button"
                              className="wizard-back-btn"
                              onClick={() => setScratchStep(2)}
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              className="wizard-next-btn"
                              onClick={() => setScratchStep(4)}
                            >
                              <span>Next: Target Role & Summary</span>
                              <ArrowRight size={16} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 4: TARGET ROLE & AUTO-SYNTHESIZE */}
                      {scratchStep === 4 && (
                        <div className="wizard-step-card">
                          <div className="step-heading">
                            <h4>4. Target Role & AI Profile Synthesis</h4>
                            <p>Align your resume with your dream job and let Gemini auto-draft your summary and technical skills.</p>
                          </div>

                          <div className="workflow-field">
                            <label>Target Job Title / Career Goal *</label>
                            <div className="input-with-icon">
                              <Target size={15} />
                              <input
                                type="text"
                                placeholder="e.g. Senior Full Stack Developer / AI Engineer"
                                value={scratchTargetRole}
                                onChange={e => setScratchTargetRole(e.target.value)}
                              />
                            </div>
                          </div>

                          <div className="auto-draft-action-banner">
                            <div className="banner-text">
                              <h5>Auto-Synthesize Summary & Skills</h5>
                              <p>Analyze your contact, education, and job history with Gemini to generate tailored content.</p>
                            </div>
                            <button
                              type="button"
                              className="btn-synthesize"
                              onClick={handleSynthesizeProfile}
                              disabled={isSynthesizingProfile}
                            >
                              <Sparkles size={15} className={isSynthesizingProfile ? "animate-spin" : ""} />
                              <span>{isSynthesizingProfile ? "Synthesizing..." : "Auto-Draft with Gemini"}</span>
                            </button>
                          </div>

                          <div className="workflow-field">
                            <label>Executive Professional Summary</label>
                            <textarea
                              rows={4}
                              className="summary-textarea"
                              placeholder="Your executive summary will appear here, or you can write your own..."
                              value={scratchSummary}
                              onChange={e => setScratchSummary(e.target.value)}
                            />
                          </div>

                          <div className="workflow-field">
                            <label>Technical Skills & Keywords ({scratchSkills.length})</label>
                            <div className="skills-chip-container">
                              {scratchSkills.map((sk, sIdx) => (
                                <span key={sIdx} className="skill-chip">
                                  <span>{sk}</span>
                                  <button
                                    type="button"
                                    onClick={() => setScratchSkills(scratchSkills.filter((_, i) => i !== sIdx))}
                                  >
                                    &times;
                                  </button>
                                </span>
                              ))}
                            </div>
                            <div className="add-skill-row">
                              <input
                                type="text"
                                id="new-skill-input"
                                placeholder="Add skill (e.g. Next.js, GraphQL, PostgreSQL)..."
                                onKeyDown={e => {
                                  if (e.key === "Enter" && e.target.value.trim()) {
                                    e.preventDefault();
                                    setScratchSkills([...scratchSkills, e.target.value.trim()]);
                                    e.target.value = "";
                                  }
                                }}
                              />
                            </div>
                          </div>

                          <div className="wizard-step-footer">
                            <button
                              type="button"
                              className="wizard-back-btn"
                              onClick={() => setScratchStep(3)}
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              className="wizard-next-btn"
                              onClick={() => setScratchStep(5)}
                            >
                              <span>Next: Pick Template & Save</span>
                              <ArrowRight size={16} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 5: TEMPLATE SELECTION & REAL DATA SAVE */}
                      {scratchStep === 5 && (
                        <div className="wizard-step-card">
                          <div className="step-heading">
                            <h4>5. Pick Resume Template & Save Real Data</h4>
                            <p>Choose your printable layout. Real data will be saved to your Resume Docs section.</p>
                          </div>

                          {/* Tavily Run-Time Template Advisor Card */}
                          <div className="tavily-advisor-banner">
                            <div className="tavily-banner-header">
                              <div className="tavily-branding">
                                <Compass className="text-cyan-400" size={18} />
                                <div>
                                  <span className="tavily-title">Tavily Run-Time Template Advisor</span>
                                  <div className="tavily-sub">Live 2026 Web Hiring Benchmarks & ATS Standards</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                className="btn-tavily-search"
                                onClick={() => handleRunTavilySuggestion(scratchTargetRole)}
                                disabled={isTavilySearching}
                              >
                                <Compass size={14} className={isTavilySearching ? "animate-spin" : ""} />
                                <span>{isTavilySearching ? "Searching 2026 Web..." : `Ask Tavily for "${scratchTargetRole || 'Role'}"`}</span>
                              </button>
                            </div>

                            {tavilySuggestion && (
                              <div className="tavily-result-box">
                                <div className="tavily-match-header">
                                  <span className="match-score-badge">
                                    <Sparkles size={12} />
                                    <span>{tavilySuggestion.matchScore}% ATS Recruiter Match</span>
                                  </span>
                                  <span className="recommended-tpl-badge">{tavilySuggestion.badge}</span>
                                </div>
                                <div className="tavily-rec-body">
                                  <div className="tavily-rec-title-row">
                                    <h4>{tavilySuggestion.recommendedTemplateName}</h4>
                                    <span className="tavily-cat-tag">{tavilySuggestion.category}</span>
                                  </div>
                                  <p className="tavily-rationale">{tavilySuggestion.rationale}</p>

                                  {tavilySuggestion.keyTakeaways && tavilySuggestion.keyTakeaways.length > 0 && (
                                    <ul className="tavily-takeaways">
                                      {tavilySuggestion.keyTakeaways.map((tip, tIdx) => (
                                        <li key={tIdx}>• {tip}</li>
                                      ))}
                                    </ul>
                                  )}

                                  <div className="tavily-action-row">
                                    <button
                                      type="button"
                                      className="btn-apply-tavily-tpl"
                                      onClick={() => handleApplyTavilyTemplate(tavilySuggestion.recommendedTemplateId)}
                                    >
                                      <CheckCircle2 size={15} />
                                      <span>Apply Tavily Suggested Template</span>
                                    </button>

                                    {tavilySuggestion.sources && tavilySuggestion.sources.length > 0 && (
                                      <div className="tavily-sources-wrap">
                                        <span className="text-xs text-slate-400">Sources:</span>
                                        {tavilySuggestion.sources.slice(0, 2).map((s, sIdx) => (
                                          <a
                                            key={sIdx}
                                            href={s.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="tavily-source-chip"
                                            title={s.title}
                                          >
                                            <ExternalLink size={10} />
                                            <span>{s.title.slice(0, 22)}...</span>
                                          </a>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="template-picker-grid">
                            {[
                              { id: "template_splitbox_01_blue_modern.html.j2", name: "Splitbox Tech Blue", tag: "Tech & Dev", color: "#0c53a0" },
                              { id: "template_01_bw_classic.html.j2", name: "Harvard ATS Classic", tag: "Executive ATS", color: "#1e293b" },
                              { id: "template_02_colored_modern.html.j2", name: "Silicon Modern", tag: "Startups", color: "#6366f1" },
                              { id: "template_08_gray_paper.html.j2", name: "Slate Corporate", tag: "Corporate", color: "#475569" },
                              { id: "template_2col_10_gradient_aqua.html.j2", name: "Gradient Aqua Dev", tag: "Modern Aqua", color: "#06b6d4" },
                              { id: "template_2col_07_orange_creative.html.j2", name: "Orange Creative Studio", tag: "Creative", color: "#f97316" }
                            ].map(tpl => (
                              <div
                                key={tpl.id}
                                className={`template-choice-card ${selectedScratchTemplate === tpl.id ? "selected" : ""}`}
                                onClick={() => setSelectedScratchTemplate(tpl.id)}
                              >
                                <div className="card-top-accent" style={{ background: tpl.color }}></div>
                                <div className="template-card-content">
                                  <div className="template-tag-badge">{tpl.tag}</div>
                                  <h5>{tpl.name}</h5>
                                  <p>Printable A4 layout</p>
                                  {selectedScratchTemplate === tpl.id && (
                                    <div className="check-indicator">
                                      <CheckCircle2 size={18} className="text-emerald-400" />
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="real-save-action-box">
                            <button
                              type="button"
                              className="btn-create-real-resume"
                              onClick={handleCreateAndSaveRealResume}
                              disabled={isSavingScratchResume}
                            >
                              <FileCheck size={18} />
                              <span>{isSavingScratchResume ? "Saving Real Data..." : "Create & Save Real Resume"}</span>
                            </button>
                            <p className="real-save-note">
                              Once created, this resume will be permanently saved and viewable in your <strong>Resume Docs</strong> section!
                            </p>
                          </div>

                          <div className="wizard-step-footer">
                            <button
                              type="button"
                              className="wizard-back-btn"
                              onClick={() => setScratchStep(4)}
                            >
                              Back
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* MODE 2: UPDATE EXISTING RESUME */}
              {workflowMode === "update" && (
                <div className="update-wizard">
                  {/* Current Resume Info Card */}
                  <div className="existing-resume-summary-card">
                    <div className="summary-badge-row">
                      <span className="live-status-pill">Active Loaded Resume</span>
                      <span className="template-badge">
                        Template: <strong>{resumeData?.templateName || currentTemplate || "Default"}</strong>
                      </span>
                    </div>
                    <h3 className="candidate-name">
                      {resumeData?.personal_info?.full_name || "Alex Sharma"}
                    </h3>
                    <p className="candidate-meta">
                      Role: <strong>{resumeData?.targetRole || "Software Engineer"}</strong> •{" "}
                      {(resumeData?.experience || []).length} Work Experiences •{" "}
                      {(resumeData?.education || []).length} Education Records •{" "}
                      {(resumeData?.skills || []).length} Skills
                    </p>
                  </div>

                  {/* Three distinct update paths */}
                  <div className="update-path-selector">
                    <button
                      type="button"
                      className={`path-tab ${updateActionType === "template_only" ? "active" : ""}`}
                      onClick={() => setUpdateActionType("template_only")}
                    >
                      <Layers size={16} />
                      <div className="text-left">
                        <div className="path-title">Update Template Only</div>
                        <div className="path-desc">Keep same content, change template design</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`path-tab ${updateActionType === "content_only" ? "active" : ""}`}
                      onClick={() => setUpdateActionType("content_only")}
                    >
                      <FileText size={16} />
                      <div className="text-left">
                        <div className="path-title">Update Content Only</div>
                        <div className="path-desc">AI enhance bullets & summary, keep template</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`path-tab ${updateActionType === "both" ? "active" : ""}`}
                      onClick={() => setUpdateActionType("both")}
                    >
                      <Wand2 size={16} />
                      <div className="text-left">
                        <div className="path-title">Update Both</div>
                        <div className="path-desc">Refresh content & apply new template</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`path-tab ${updateActionType === "translate_sarvam" ? "active" : ""}`}
                      onClick={() => setUpdateActionType("translate_sarvam")}
                    >
                      <Globe size={16} />
                      <div className="text-left">
                        <div className="path-title">Translate & Localize (Sarvam AI)</div>
                        <div className="path-desc">Break language barriers (Hindi, Tamil, etc.)</div>
                      </div>
                    </button>
                  </div>

                  {/* PATH 1: UPDATE TEMPLATE ONLY */}
                  {updateActionType === "template_only" && (
                    <div className="update-form-card">
                      <div className="step-heading">
                        <h4>Switch Resume Template (Content Strictly Preserved)</h4>
                        <p>Select any template below. All your current contact info, experience bullets, and skills will remain 100% untouched.</p>
                      </div>

                      {/* Tavily Run-Time Template Advisor Card */}
                      <div className="tavily-advisor-banner">
                        <div className="tavily-banner-header">
                          <div className="tavily-branding">
                            <Compass className="text-cyan-400" size={18} />
                            <div>
                              <span className="tavily-title">Tavily Run-Time Template Advisor</span>
                              <div className="tavily-sub">Live 2026 Web Hiring Benchmarks & ATS Standards</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn-tavily-search"
                            onClick={() => handleRunTavilySuggestion(resumeData?.targetRole || updateTargetRole)}
                            disabled={isTavilySearching}
                          >
                            <Compass size={14} className={isTavilySearching ? "animate-spin" : ""} />
                            <span>{isTavilySearching ? "Searching 2026 Web..." : `Ask Tavily for "${resumeData?.targetRole || 'Role'}"`}</span>
                          </button>
                        </div>

                        {tavilySuggestion && (
                          <div className="tavily-result-box">
                            <div className="tavily-match-header">
                              <span className="match-score-badge">
                                <Sparkles size={12} />
                                <span>{tavilySuggestion.matchScore}% ATS Recruiter Match</span>
                              </span>
                              <span className="recommended-tpl-badge">{tavilySuggestion.badge}</span>
                            </div>
                            <div className="tavily-rec-body">
                              <div className="tavily-rec-title-row">
                                <h4>{tavilySuggestion.recommendedTemplateName}</h4>
                                <span className="tavily-cat-tag">{tavilySuggestion.category}</span>
                              </div>
                              <p className="tavily-rationale">{tavilySuggestion.rationale}</p>
                              <div className="tavily-action-row">
                                <button
                                  type="button"
                                  className="btn-apply-tavily-tpl"
                                  onClick={() => handleApplyTavilyTemplate(tavilySuggestion.recommendedTemplateId)}
                                >
                                  <CheckCircle2 size={15} />
                                  <span>Select This Template ({tavilySuggestion.recommendedTemplateName})</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="template-picker-grid">
                        {[
                          { id: "template_01_bw_classic.html.j2", name: "Harvard ATS Classic", tag: "Executive ATS", color: "#1e293b" },
                          { id: "template_splitbox_01_blue_modern.html.j2", name: "Splitbox Tech Blue", tag: "Tech & Dev", color: "#0c53a0" },
                          { id: "template_02_colored_modern.html.j2", name: "Silicon Modern", tag: "Startups", color: "#6366f1" },
                          { id: "template_08_gray_paper.html.j2", name: "Slate Corporate", tag: "Corporate", color: "#475569" },
                          { id: "template_2col_10_gradient_aqua.html.j2", name: "Gradient Aqua Dev", tag: "Aqua Modern", color: "#06b6d4" },
                          { id: "template_2col_15_steel_blue.html.j2", name: "Steel Blue Wall Street", tag: "Finance", color: "#059669" }
                        ].map(tpl => (
                          <div
                            key={tpl.id}
                            className={`template-choice-card ${updateTemplateChoice === tpl.id ? "selected" : ""}`}
                            onClick={() => setUpdateTemplateChoice(tpl.id)}
                          >
                            <div className="card-top-accent" style={{ background: tpl.color }}></div>
                            <div className="template-card-content">
                              <div className="template-tag-badge">{tpl.tag}</div>
                              <h5>{tpl.name}</h5>
                              <p>Printable A4 layout</p>
                              {updateTemplateChoice === tpl.id && (
                                <div className="check-indicator">
                                  <CheckCircle2 size={18} className="text-emerald-400" />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="btn-apply-update"
                        onClick={handleUpdateExistingResume}
                        disabled={isUpdatingExisting}
                      >
                        <Layers size={16} />
                        <span>{isUpdatingExisting ? "Applying..." : "Apply New Template & Save Resume"}</span>
                      </button>
                    </div>
                  )}

                  {/* PATH 2: UPDATE CONTENT ONLY */}
                  {updateActionType === "content_only" && (
                    <div className="update-form-card">
                      <div className="step-heading">
                        <h4>Update Content Only (Template Locked & Preserved)</h4>
                        <p>Enhance summary and skills for your target role. Your current template (<strong>{resumeData?.templateName || currentTemplate}</strong>) will not be changed.</p>
                      </div>

                      <div className="workflow-field">
                        <label>Target Role for Optimization</label>
                        <div className="input-with-icon">
                          <Target size={15} />
                          <input
                            type="text"
                            placeholder="e.g. Senior Backend Engineer"
                            value={updateTargetRole}
                            onChange={e => setUpdateTargetRole(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="content-enhancement-options">
                        <div className="opt-item">
                          <Sparkles size={16} className="text-amber-400" />
                          <div>
                            <strong>Google XYZ / STAR Experience Refinement</strong>
                            <p>Converts all bullet points into action verb + quantifiable result formulas.</p>
                          </div>
                        </div>
                        <div className="opt-item">
                          <Target size={16} className="text-emerald-400" />
                          <div>
                            <strong>ATS Keyword Injection for {updateTargetRole}</strong>
                            <p>Injects high-conversion technical keywords matching recruiter searches.</p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn-apply-update"
                        onClick={handleUpdateExistingResume}
                        disabled={isUpdatingExisting}
                      >
                        <Sparkles size={16} />
                        <span>{isUpdatingExisting ? "Enhancing..." : "Save Content Updates (Keep Same Template)"}</span>
                      </button>
                    </div>
                  )}

                  {/* PATH 3: BOTH */}
                  {updateActionType === "both" && (
                    <div className="update-form-card">
                      <div className="step-heading">
                        <h4>Update Both Content & Template</h4>
                        <p>Refresh your resume contents and switch to a fresh modern layout.</p>
                      </div>

                      <div className="workflow-field">
                        <label>Target Role</label>
                        <input
                          type="text"
                          value={updateTargetRole}
                          onChange={e => setUpdateTargetRole(e.target.value)}
                        />
                      </div>

                      <div className="workflow-field">
                        <label>Choose New Template</label>
                        <select
                          className="template-select-dropdown"
                          value={updateTemplateChoice}
                          onChange={e => setUpdateTemplateChoice(e.target.value)}
                        >
                          <option value="template_01_bw_classic.html.j2">Harvard ATS Classic</option>
                          <option value="template_splitbox_01_blue_modern.html.j2">Splitbox Tech Blue</option>
                          <option value="template_02_colored_modern.html.j2">Silicon Modern</option>
                          <option value="template_08_gray_paper.html.j2">Slate Corporate</option>
                          <option value="template_2col_10_gradient_aqua.html.j2">Gradient Aqua Dev</option>
                          <option value="template_2col_07_orange_creative.html.j2">Orange Creative Studio</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        className="btn-apply-update"
                        onClick={handleUpdateExistingResume}
                        disabled={isUpdatingExisting}
                      >
                        <RefreshCw size={16} />
                        <span>{isUpdatingExisting ? "Updating..." : "Update Content & Apply Template"}</span>
                      </button>
                    </div>
                  )}

                  {/* PATH 4: TRANSLATE & LOCALIZE (SARVAM AI) */}
                  {updateActionType === "translate_sarvam" && (
                    <div className="update-form-card sarvam-translate-card">
                      <div className="step-heading">
                        <h4>Translate Resume via Sarvam AI (Break All Language Barriers)</h4>
                        <p>Translate your resume content into 11+ Indian languages powered by Sarvam AI Neural Translation. Real data updates immediately in your Docs!</p>
                      </div>

                      <div className="workflow-field">
                        <label>Select Target Language (Indian & World Languages)</label>
                        <div className="sarvam-lang-grid">
                          {SARVAM_SUPPORTED_LANGUAGES.map((lang) => (
                            <button
                              key={lang.code}
                              type="button"
                              className={`sarvam-lang-chip ${sarvamTargetLang === lang.code ? "selected" : ""}`}
                              onClick={() => setSarvamTargetLang(lang.code)}
                            >
                              <span className="lang-flag">{lang.flag}</span>
                              <div className="lang-names">
                                <span className="lang-primary">{lang.name}</span>
                                <span className="lang-local">{lang.localName}</span>
                              </div>
                              {sarvamTargetLang === lang.code && (
                                <CheckCircle2 size={14} className="text-emerald-400 ml-auto" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="sarvam-section-toggles">
                        <label className="section-toggle-label">Sections to Translate:</label>
                        <div className="toggle-chips-row">
                          <label className="toggle-chip">
                            <input
                              type="checkbox"
                              checked={sarvamSections.targetRole}
                              onChange={e => setSarvamSections(prev => ({ ...prev, targetRole: e.target.checked }))}
                            />
                            <span>Target Role</span>
                          </label>
                          <label className="toggle-chip">
                            <input
                              type="checkbox"
                              checked={sarvamSections.summary}
                              onChange={e => setSarvamSections(prev => ({ ...prev, summary: e.target.checked }))}
                            />
                            <span>Summary</span>
                          </label>
                          <label className="toggle-chip">
                            <input
                              type="checkbox"
                              checked={sarvamSections.experience}
                              onChange={e => setSarvamSections(prev => ({ ...prev, experience: e.target.checked }))}
                            />
                            <span>Job Bullets</span>
                          </label>
                          <label className="toggle-chip">
                            <input
                              type="checkbox"
                              checked={sarvamSections.education}
                              onChange={e => setSarvamSections(prev => ({ ...prev, education: e.target.checked }))}
                            />
                            <span>Education</span>
                          </label>
                        </div>
                      </div>

                      <div className="sarvam-action-row">
                        <button
                          type="button"
                          className="btn-trigger-sarvam"
                          onClick={() => handleTranslateWithSarvam()}
                          disabled={isSarvamTranslating}
                        >
                          <Globe size={16} className={isSarvamTranslating ? "animate-spin" : ""} />
                          <span>{isSarvamTranslating ? "Translating with AI Models..." : "Translate Resume Content"}</span>
                        </button>

                        <button
                          type="button"
                          className="btn-trigger-gemini-direct"
                          onClick={() => handleTranslateWithSarvam(null, "gemini")}
                          disabled={isSarvamTranslating}
                          title="Direct translation using Google Gemini 2.5/3.5 Flash models"
                        >
                          <Sparkles size={14} />
                          <span>Gemini Fallback</span>
                        </button>

                        {resumeData?._originalEnglish && (
                          <button
                            type="button"
                            className="btn-revert-english"
                            onClick={handleRevertToOriginalEnglish}
                          >
                            <RotateCcw size={14} />
                            <span>Restore English Original</span>
                          </button>
                        )}
                      </div>

                      {/* Translated Preview & Direct Apply */}
                      {translatedResumePreview && (
                        <div className="sarvam-preview-box">
                          <div className="sarvam-preview-header">
                            <CheckCircle2 size={16} className="text-emerald-400" />
                            <h5>Translation Ready: {translatedResumePreview.translatedLanguageName}</h5>
                            <span className="sarvam-engine-pill">Sarvam AI Neural Engine</span>
                          </div>

                          <div className="preview-snippet">
                            <strong>Translated Target Role:</strong>
                            <p>{translatedResumePreview.targetRole}</p>
                          </div>

                          {translatedResumePreview.summary && (
                            <div className="preview-snippet">
                              <strong>Translated Summary:</strong>
                              <p>{translatedResumePreview.summary}</p>
                            </div>
                          )}

                          {translatedResumePreview.experience?.[0]?.description?.[0] && (
                            <div className="preview-snippet">
                              <strong>Sample Translated Experience Bullet:</strong>
                              <p>• {translatedResumePreview.experience[0].description[0]}</p>
                            </div>
                          )}

                          <button
                            type="button"
                            className="btn-apply-update"
                            onClick={handleApplyTranslatedResume}
                            disabled={isApplyingTranslation}
                          >
                            <CheckCheck size={16} />
                            <span>{isApplyingTranslation ? "Applying to Real Docs..." : "Apply Translated Content to Resume"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Confirmation banner */}
                  {existingUpdateResult && (
                    <div className="update-result-card">
                      <CheckCircle2 size={20} className="text-emerald-400" />
                      <div>
                        <h5>Update Applied to Real Storage!</h5>
                        <p>{existingUpdateResult.message}</p>
                      </div>
                      <button
                        type="button"
                        className="btn-view-docs-pill"
                        onClick={() => {
                          onClose();
                          navigate('/resume-homepage');
                        }}
                      >
                        View in Resume Docs
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AI CO-PILOT CHAT */}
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
                    onClick={() => handleSendMessage("Draft a high-impact, ATS-optimized 3-sentence executive summary for my resume.")}
                  >
                    <FileText size={13} className="shrink-0 text-brand-blue-400" />
                    <span>Draft Executive Summary</span>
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
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => {
                      const role = resumeData?.targetRole || scratchTargetRole || "Software Engineer";
                      handleSendMessage(`Search live 2026 hiring standards with Tavily and recommend the best resume template layout for "${role}".`);
                      handleRunTavilySuggestion(role);
                    }}
                  >
                    <Compass size={13} className="shrink-0 text-cyan-400" />
                    <span>Tavily Template Match</span>
                  </button>
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => {
                      setActiveTab("translate");
                      setSarvamTargetLang("hi-IN");
                    }}
                  >
                    <Globe size={13} className="shrink-0 text-emerald-400" />
                    <span>Translate to Hindi (Sarvam)</span>
                  </button>
                  <button
                    className="quick-chip inline-flex items-center gap-1.5"
                    onClick={() => {
                      setActiveTab("translate");
                      setSarvamTargetLang("ta-IN");
                    }}
                  >
                    <Globe size={13} className="shrink-0 text-amber-400" />
                    <span>Translate to Tamil (Sarvam)</span>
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

          {/* TAB: DEDICATED SARVAM AI MULTILINGUAL TRANSLATION STUDIO */}
          {activeTab === "translate" && (
            <div className="translate-tab-container">
              <div className="sarvam-hero-card">
                <div className="sarvam-hero-badge">
                  <Globe size={24} className="text-cyan-400" />
                </div>
                <div>
                  <h3>Break All Language Barriers with Sarvam AI</h3>
                  <p>
                    Translate and adapt your resume content into <strong>11+ Indian languages</strong> (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese) or global languages. Your layout remains 100% ATS compliant while speaking your authentic voice.
                  </p>
                </div>
              </div>

              {/* Language Selector Grid */}
              <div className="sarvam-lang-section">
                <label className="section-label">
                  <Languages size={16} className="text-cyan-400 inline mr-1" />
                  <span>Choose Target Translation Language:</span>
                </label>
                <div className="sarvam-lang-grid">
                  {SARVAM_SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      className={`sarvam-lang-chip ${sarvamTargetLang === lang.code ? "selected" : ""}`}
                      onClick={() => setSarvamTargetLang(lang.code)}
                    >
                      <span className="lang-flag">{lang.flag}</span>
                      <div className="lang-names">
                        <span className="lang-primary">{lang.name}</span>
                        <span className="lang-local">{lang.localName}</span>
                      </div>
                      {sarvamTargetLang === lang.code && (
                        <CheckCircle2 size={14} className="text-emerald-400 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sections to translate checklist */}
              <div className="sarvam-section-toggles">
                <label className="section-label">Sections to Include in Translation:</label>
                <div className="toggle-chips-row">
                  <label className="toggle-chip">
                    <input
                      type="checkbox"
                      checked={sarvamSections.targetRole}
                      onChange={e => setSarvamSections(prev => ({ ...prev, targetRole: e.target.checked }))}
                    />
                    <span>Target Role</span>
                  </label>
                  <label className="toggle-chip">
                    <input
                      type="checkbox"
                      checked={sarvamSections.summary}
                      onChange={e => setSarvamSections(prev => ({ ...prev, summary: e.target.checked }))}
                    />
                    <span>Professional Summary</span>
                  </label>
                  <label className="toggle-chip">
                    <input
                      type="checkbox"
                      checked={sarvamSections.experience}
                      onChange={e => setSarvamSections(prev => ({ ...prev, experience: e.target.checked }))}
                    />
                    <span>Job History Bullets</span>
                  </label>
                  <label className="toggle-chip">
                    <input
                      type="checkbox"
                      checked={sarvamSections.education}
                      onChange={e => setSarvamSections(prev => ({ ...prev, education: e.target.checked }))}
                    />
                    <span>Education Degrees</span>
                  </label>
                </div>
              </div>

              {/* Translation Engine Selection */}
              <div className="sarvam-engine-selector-box mb-4">
                <label className="section-label flex items-center justify-between">
                  <span>Translation Engine:</span>
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <ShieldCheck size={13} />
                    <span>Gemini Models Fallback Protected</span>
                  </span>
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      translationEnginePreference === "auto"
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-500/20"
                        : "bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600"
                    }`}
                    onClick={() => setTranslationEnginePreference("auto")}
                  >
                    <Sparkles size={13} className="text-cyan-400" />
                    <span>⚡ Auto (Sarvam + Gemini Fallback)</span>
                  </button>
                  <button
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      translationEnginePreference === "gemini"
                        ? "bg-purple-500/20 border-purple-400 text-purple-200 shadow-sm shadow-purple-500/20"
                        : "bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600"
                    }`}
                    onClick={() => setTranslationEnginePreference("gemini")}
                  >
                    <Cpu size={13} className="text-purple-400" />
                    <span>✨ Google Gemini Flash Models</span>
                  </button>
                  <button
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      translationEnginePreference === "sarvam"
                        ? "bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm shadow-amber-500/20"
                        : "bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600"
                    }`}
                    onClick={() => setTranslationEnginePreference("sarvam")}
                  >
                    <span>🇮🇳 Sarvam AI Neural (India)</span>
                  </button>
                </div>
              </div>

              {/* Trigger Translation Button */}
              <div className="sarvam-action-row">
                <button
                  type="button"
                  className="btn-trigger-sarvam large"
                  onClick={() => handleTranslateWithSarvam()}
                  disabled={isSarvamTranslating}
                >
                  <Globe size={18} className={isSarvamTranslating ? "animate-spin" : ""} />
                  <span>
                    {isSarvamTranslating
                      ? "Translating with AI Models..."
                      : `Translate Entire Resume (${translationEnginePreference === "gemini" ? "Gemini Models" : "Sarvam with Gemini Fallback"})`}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn-trigger-gemini-direct"
                  onClick={() => handleTranslateWithSarvam(null, "gemini")}
                  disabled={isSarvamTranslating}
                  title="Direct translation using Google Gemini 2.5/3.5 Flash models"
                >
                  <Sparkles size={16} />
                  <span>Translate with Gemini Models</span>
                </button>

                {resumeData?._originalEnglish && (
                  <button
                    type="button"
                    className="btn-revert-english"
                    onClick={handleRevertToOriginalEnglish}
                  >
                    <RotateCcw size={15} />
                    <span>Restore English Original</span>
                  </button>
                )}
              </div>

              {/* Translation Output Preview */}
              {translatedResumePreview && (
                <div className="sarvam-preview-full">
                  <div className="sarvam-preview-banner">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-emerald-400" />
                      <h4>Translated Version ({translatedResumePreview.translatedLanguageName})</h4>
                    </div>
                    <span className="sarvam-engine-pill">
                      {translatedResumePreview.translationEngine || "AI Neural Translation"}
                    </span>
                  </div>

                  <div className="sarvam-preview-fields">
                    <div className="sarvam-field-card">
                      <span className="field-lbl">Target Role</span>
                      <p className="field-val">{translatedResumePreview.targetRole}</p>
                    </div>

                    {translatedResumePreview.summary && (
                      <div className="sarvam-field-card">
                        <span className="field-lbl">Executive Summary</span>
                        <p className="field-val">{translatedResumePreview.summary}</p>
                      </div>
                    )}

                    {translatedResumePreview.experience && translatedResumePreview.experience.length > 0 && (
                      <div className="sarvam-field-card">
                        <span className="field-lbl">Experience Bullets</span>
                        {translatedResumePreview.experience.map((exp, eIdx) => (
                          <div key={eIdx} className="exp-preview-block">
                            <strong>{exp.title} at {exp.company}</strong>
                            {exp.description && Array.isArray(exp.description) && (
                              <ul>
                                {exp.description.map((b, bIdx) => (
                                  <li key={bIdx}>• {b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Apply translated to real storage */}
                  <div className="sarvam-save-footer">
                    <button
                      type="button"
                      className="btn-apply-update large"
                      onClick={handleApplyTranslatedResume}
                      disabled={isApplyingTranslation}
                    >
                      <CheckCheck size={18} />
                      <span>{isApplyingTranslation ? "Saving to Resume Docs..." : "Apply Translated Content & Save to Docs"}</span>
                    </button>
                    <p className="text-xs text-slate-400 text-center mt-2">
                      This updates your current resume and saves the translated version permanently so you can download or view it in <strong>Resume Docs</strong>!
                    </p>
                  </div>
                </div>
              )}

              {sarvamResultStatus && (
                <div className="update-result-card mt-4">
                  <CheckCircle2 size={20} className="text-emerald-400" />
                  <div>
                    <h5>Translated & Saved to Real Docs!</h5>
                    <p>{sarvamResultStatus.message}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-view-docs-pill"
                    onClick={() => {
                      onClose();
                      navigate('/resume-homepage');
                    }}
                  >
                    View in Resume Docs
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CATEGORIZED RESUME TEMPLATES */}
          {activeTab === "templates" && (
            <div className="templates-tab-container">
              {/* Tavily Run-Time Template Searcher */}
              <div className="tavily-advisor-banner mb-4">
                <div className="tavily-banner-header">
                  <div className="tavily-branding">
                    <Compass className="text-cyan-400" size={18} />
                    <div>
                      <span className="tavily-title">Tavily Live Web Template Recommender</span>
                      <div className="tavily-sub">Search 2026 hiring benchmarks for any role or industry</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Data Scientist / Product Designer"
                      className="tavily-inline-input"
                      value={tavilySearchQuery || resumeData?.targetRole || ""}
                      onChange={e => setTavilySearchQuery(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleRunTavilySuggestion(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-tavily-search shrink-0"
                      onClick={() => handleRunTavilySuggestion(tavilySearchQuery || resumeData?.targetRole)}
                      disabled={isTavilySearching}
                    >
                      <Compass size={14} className={isTavilySearching ? "animate-spin" : ""} />
                      <span>{isTavilySearching ? "Searching..." : "Ask Tavily"}</span>
                    </button>
                  </div>
                </div>

                {tavilySuggestion && (
                  <div className="tavily-result-box">
                    <div className="tavily-match-header">
                      <span className="match-score-badge">
                        <Sparkles size={12} />
                        <span>{tavilySuggestion.matchScore}% ATS Recruiter Match</span>
                      </span>
                      <span className="recommended-tpl-badge">{tavilySuggestion.badge}</span>
                    </div>
                    <div className="tavily-rec-body">
                      <div className="tavily-rec-title-row">
                        <h4>{tavilySuggestion.recommendedTemplateName}</h4>
                        <span className="tavily-cat-tag">{tavilySuggestion.category}</span>
                      </div>
                      <p className="tavily-rationale">{tavilySuggestion.rationale}</p>
                      <div className="tavily-action-row">
                        <button
                          type="button"
                          className="btn-apply-tavily-tpl"
                          onClick={() => {
                            if (onSelectTemplate) onSelectTemplate(tavilySuggestion.recommendedTemplateId);
                            toast.success(`Switched to "${tavilySuggestion.recommendedTemplateName}"!`);
                          }}
                        >
                          <CheckCircle2 size={15} />
                          <span>Switch to Recommended Template</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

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

              <div className="templates-category-list">
                {RESUME_TEMPLATE_CATEGORIES.filter(c => activeCategory === "all" || c.id === activeCategory).map(cat => (
                  <div key={cat.id} className="category-section-block">
                    <div className="cat-section-header">
                      <div>
                        <h4 className="cat-title">{cat.name}</h4>
                        <p className="cat-desc">{cat.description}</p>
                      </div>
                      <span className="cat-badge" style={{ backgroundColor: `${cat.color}20`, color: cat.color, borderColor: `${cat.color}40` }}>
                        {cat.badge}
                      </span>
                    </div>

                    <div className="templates-preview-grid">
                      {cat.templates.map(tpl => {
                        const isCurrent = currentTemplate === tpl.id;
                        return (
                          <div
                            key={tpl.id}
                            className={`template-preview-card ${isCurrent ? "active-template" : ""}`}
                            onClick={() => onSelectTemplate(tpl.id)}
                          >
                            <div className="template-mockup-frame">
                              <div className="template-line-skeleton header" style={{ background: cat.color }}></div>
                              <div className="template-line-skeleton short"></div>
                              <div className="template-line-skeleton medium"></div>
                              <div className="template-line-skeleton full"></div>
                            </div>
                            <div className="template-card-footer">
                              <div>
                                <h5 className="template-name">{tpl.name}</h5>
                                <span className="template-tag-label">{tpl.layout}</span>
                              </div>
                              {isCurrent && (
                                <span className="active-badge">Active</span>
                              )}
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

          {/* TAB 4: GENAI CUSTOM TEMPLATE CREATOR */}
          {activeTab === "genai" && (
            <div className="genai-tab-container">
              <div className="genai-hero-card">
                <div className="genai-icon-large">
                  <Wand2 size={24} />
                </div>
                <h3>GenAI Custom Resume Styling</h3>
                <p>Describe your target visual aesthetic or executive identity. Gemini synthesizes bespoke CSS styling tokens.</p>
              </div>

              <div className="genai-presets-box">
                <p className="presets-title">Popular Aesthetic Prompts:</p>
                <div className="presets-chips">
                  {[
                    "Cyberpunk Neon Teal and Obsidian for Senior Dev",
                    "Harvard Crimson Executive with Classic Serif",
                    "Nordic Minimalist Slate with Forest Green Accents",
                    "Gold & Charcoal Luxury for Director Roles"
                  ].map((p, i) => (
                    <button
                      key={i}
                      className="preset-chip"
                      onClick={() => {
                        setStylePrompt(p);
                        handleGenerateGenAiTheme(p);
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="genai-input-wrapper">
                <label>Or type your custom style prompt:</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Modern minimalist design with deep indigo headers, clean typography, and subtle cyan skill chips..."
                  value={stylePrompt}
                  onChange={e => setStylePrompt(e.target.value)}
                />
                <button
                  className="genai-synthesize-btn"
                  onClick={() => handleGenerateGenAiTheme()}
                  disabled={isGenAiLoading || !stylePrompt.trim()}
                >
                  <Sparkles size={16} className={isGenAiLoading ? "animate-spin" : ""} />
                  <span>{isGenAiLoading ? "Synthesizing Theme..." : "Generate Custom Theme with AI"}</span>
                </button>
              </div>

              {generatedTheme && (
                <div className="genai-theme-preview-box">
                  <div className="theme-preview-header">
                    <div>
                      <h4 className="theme-title">{generatedTheme.themeName}</h4>
                      <p className="theme-sub">Generated via {generatedTheme.aiModel || "Gemini"}</p>
                    </div>
                    <span className="theme-cat-badge">{generatedTheme.category}</span>
                  </div>
                  <div className="theme-color-palette">
                    <div className="color-swatch-item">
                      <span className="swatch" style={{ background: generatedTheme.primaryColor }}></span>
                      <span className="swatch-label">Primary</span>
                    </div>
                    <div className="color-swatch-item">
                      <span className="swatch" style={{ background: generatedTheme.accentColor }}></span>
                      <span className="swatch-label">Accent</span>
                    </div>
                    <div className="color-swatch-item">
                      <span className="swatch" style={{ background: generatedTheme.textColor }}></span>
                      <span className="swatch-label">Text</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: ATS AUDIT & MATCH */}
          {activeTab === "ats" && (
            <div className="ats-tab-container">
              <div className="ats-input-section">
                <label className="ats-input-label">
                  Paste Target Job Description (Optional for Direct Matching):
                </label>
                <textarea
                  className="ats-jd-input"
                  rows={4}
                  placeholder="Paste the job description here to audit keyword alignment, experience relevance, and ATS formatting..."
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                />
                <button
                  className="ats-run-btn"
                  onClick={handleRunAtsAudit}
                  disabled={isAtsLoading}
                >
                  <BarChart3 size={18} />
                  <span>{isAtsLoading ? "Auditing ATS Match..." : "Run ATS Compatibility Audit"}</span>
                </button>
              </div>

              {atsResult && (
                <div className="ats-results-wrapper">
                  <div className="ats-score-hero">
                    <div className="ats-score-circle">
                      <span className="ats-score-number">{atsResult.atsScore}%</span>
                      <span className="ats-score-sub">ATS Score</span>
                    </div>
                    <div className="ats-score-meta">
                      <h4 className="ats-rating-title">{atsResult.rating}</h4>
                      <p className="ats-rating-desc">
                        Audited against modern ATS parsers (Workday, Taleo, Lever, Greenhouse).
                      </p>
                    </div>
                  </div>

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

                  {atsResult.improvements && (
                    <div className="ats-recommendations">
                      <h5 className="ats-subheading">Optimization Checklist</h5>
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
