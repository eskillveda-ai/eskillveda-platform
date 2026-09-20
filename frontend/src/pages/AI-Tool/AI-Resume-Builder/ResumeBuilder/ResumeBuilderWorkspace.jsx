import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  User, 
  Wrench, 
  Briefcase, 
  FolderKanban, 
  Award, 
  GraduationCap, 
  AlignLeft, 
  Download, 
  Trash2, 
  Save, 
  CornerDownLeft,
  ChevronRight,
  Maximize2,
  Settings,
  Eye,
  CheckCircle2,
  Command,
  FileText
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

// Contextual Prompt Helper Chips
const PROMPT_CHIPS = [
  { label: "Make it ATS-Optimized", prompt: "Optimize this resume for ATS filters by adding relevant keywords and clear descriptions." },
  { label: "More Technical Tone", prompt: "Rewrite the bullet points to use strong technical terms and active engineering verbs." },
  { label: "Highlight Leadership", prompt: "Emphasize leadership, ownership, and cross-functional collaboration in my experience." },
  { label: "Quantify Achievements", prompt: "Suggest placeholders to quantify accomplishments with metrics, percentages, and dollar amounts." }
];

const steps = [
  { id: 0, label: "Personal Info", icon: User, key: "personal_info", desc: "Contact details & social handles" },
  { id: 1, label: "Core Skills", icon: Wrench, key: "skills", desc: "Expertise, tools & languages" },
  { id: 2, label: "Experience", icon: Briefcase, key: "experience", desc: "Work history & roles" },
  { id: 3, label: "Key Projects", icon: FolderKanban, key: "projects", desc: "Major developments & builds" },
  { id: 4, label: "Credentials", icon: Award, key: "certifications", desc: "Certificates & achievements" },
  { id: 5, label: "Education", icon: GraduationCap, key: "education", desc: "Degree & academic timeline" },
];

export default function ResumeBuilderWorkspace({ 
  initialData = {}, 
  onSave, 
  onDownload 
}) {
  const [resumeData, setResumeData] = useState({
    personal_info: {
      full_name: "Alexander Mercer",
      email: "alexander@mercer.dev",
      phone_number: "+1 (555) 234-5678",
      linkedin_url: "linkedin.com/in/alexmercer",
      portfolio_url: "mercer.dev"
    },
    summary: "High-performing Software Architect with 6+ years of experience specializing in distributed systems, modern frontend micro-architectures, and high-throughput real-time APIs. Passionate about engineering premium user experiences and highly optimized deployment pipelines.",
    skills: ["React", "TypeScript", "Node.js", "FastAPI", "PostgreSQL", "Docker", "GraphQL", "Tailwind CSS"],
    experience: [
      {
        title: "Senior Software Architect",
        company: "Vercel Labs",
        location: "San Francisco, CA",
        startDate: "2023-01",
        endDate: "Present",
        description: [
          "Architected real-time stream processing engines handling 5M+ monthly deployments.",
          "Led development of core framework integrations utilizing Next.js, reducing client-side load states by 180ms."
        ]
      }
    ],
    projects: [
      {
        name: "eSkillVeda AI Engine",
        description: [
          "Developed resilient microservice adaptors for LLM integrations, enabling seamless SQLite/JSON fallback models."
        ]
      }
    ],
    education: [
      {
        institute: "Stanford University",
        degree: "M.S. in Computer Science",
        graduationDate: "2021"
      }
    ],
    certifications: ["AWS Certified Solutions Architect", "Google Cloud Developer Professional"],
    targetRole: "Senior Software Architect",
    ...initialData
  });

  const [activeStep, setActiveStep] = useState(0);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState("Vercel-Minimal");

  // Auto-listen to CMD+K command bar highlight
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("ai-command-bar")?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleInputChange = (section, field, value) => {
    setResumeData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleGlobalAiTransform = async (customPrompt = "") => {
    const promptToSend = customPrompt || aiPrompt;
    if (!promptToSend.trim()) {
      toast.error("Please select a chip or type a prompt instruction.");
      return;
    }

    setIsAiGenerating(true);
    const toastId = toast.loading("AI Co-pilot transforming workspace...");
    
    // Simulate premium AI transformation delay
    setTimeout(() => {
      if (promptToSend.toLowerCase().includes("technical")) {
        setResumeData(prev => ({
          ...prev,
          summary: "Distinguished Lead Software Architect spearheading distributed computing pipelines, Next.js server-side optimizations, and resilient async messaging protocols. Championing micro-architectural standards and high-speed execution flows.",
          skills: [...prev.skills, "Kubernetes", "gRPC", "Redis"]
        }));
        toast.success("Successfully upgraded workspace to premium technical tone!", { id: toastId });
      } else {
        setResumeData(prev => ({
          ...prev,
          summary: "Results-driven, ATS-compliant Software Architect with a documented history of boosting site metrics and optimizing system architecture. Specialized in high-performance cloud frameworks and responsive client interfaces."
        }));
        toast.success("Workspace optimized for ATS screening successfully!", { id: toastId });
      }
      setIsAiGenerating(false);
      setAiPrompt("");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-purple-500/30 selection:text-purple-200">
      <Toaster position="top-right" />

      {/* Modern Top Navigation header */}
      <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-semibold text-zinc-50 tracking-wide text-sm sm:text-base flex items-center gap-2">
              eSkillVeda <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">AI Workstation</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-1 text-xs">
            <button 
              onClick={() => setCurrentTemplate("Vercel-Minimal")}
              className={`px-3 py-1.5 rounded-lg transition-all ${currentTemplate === "Vercel-Minimal" ? "bg-zinc-800 text-white font-medium shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
            >
              Vercel Minimal
            </button>
            <button 
              onClick={() => setCurrentTemplate("Linear-Dark")}
              className={`px-3 py-1.5 rounded-lg transition-all ${currentTemplate === "Linear-Dark" ? "bg-zinc-800 text-white font-medium shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
            >
              Linear Dark
            </button>
          </div>

          <button 
            onClick={onSave}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-sm font-medium transition-all"
          >
            <Save className="h-4 w-4 text-zinc-400" />
            <span>Save Draft</span>
          </button>

          <button 
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/15 transition-all"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Column: Interactive Bento Editor Panel */}
        <section className="w-full lg:w-[48%] flex flex-col border-r border-zinc-800/80 bg-zinc-950 overflow-y-auto p-6 space-y-6">
          
          {/* Header Description */}
          <div>
            <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-2">
              Build your AI Co-pilot Resume
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Select any section to fill, or use the floating prompt panel below to write and polish everything instantly.
            </p>
          </div>

          {/* Section Bento Cards Grid */}
          <div className="grid grid-cols-2 gap-3">
            {steps.map((s) => {
              const Icon = s.icon;
              const isActive = activeStep === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveStep(s.id)}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 relative group overflow-hidden ${
                    isActive 
                      ? "bg-zinc-900/85 border-purple-500/40 shadow-md shadow-purple-500/5 ring-1 ring-purple-500/20" 
                      : "bg-zinc-900/30 hover:bg-zinc-900/55 border-zinc-800/80 hover:border-zinc-700/80"
                  }`}
                >
                  {/* Subtle active glow behind cards */}
                  {isActive && (
                    <span className="absolute -right-6 -bottom-6 w-16 h-16 bg-purple-500/10 rounded-full blur-xl pointer-events-none" />
                  )}

                  <div className="flex items-center justify-between w-full mb-3">
                    <div className={`p-2 rounded-xl transition-colors ${
                      isActive ? "bg-purple-500/10 text-purple-400" : "bg-zinc-800 text-zinc-400 group-hover:text-zinc-200"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    {/* Completion indicator */}
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 opacity-80" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-100 text-sm">{s.label}</h3>
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{s.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expanded Drawer Area representing active Bento section */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  {React.createElement(steps[activeStep].icon, { className: "h-5 w-5" })}
                </div>
                <div>
                  <h2 className="font-bold text-zinc-50">{steps[activeStep].label}</h2>
                  <p className="text-xs text-zinc-400">Active context editor module</p>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase bg-zinc-800 text-zinc-400 px-2 py-1 rounded border border-zinc-700">
                Contextual Input
              </span>
            </div>

            {/* Dynamic context inputs based on active section */}
            {activeStep === 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Full Name</label>
                    <input 
                      type="text" 
                      value={resumeData.personal_info.full_name}
                      onChange={(e) => handleInputChange("personal_info", "full_name", e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none focus:border-purple-500/60 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                    <input 
                      type="email" 
                      value={resumeData.personal_info.email}
                      onChange={(e) => handleInputChange("personal_info", "email", e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none focus:border-purple-500/60 transition-colors"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Phone</label>
                    <input 
                      type="text" 
                      value={resumeData.personal_info.phone_number}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">LinkedIn</label>
                    <input 
                      type="text" 
                      value={resumeData.personal_info.linkedin_url}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Portfolio</label>
                    <input 
                      type="text" 
                      value={resumeData.personal_info.portfolio_url}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-4">
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Core Skills (Comma Separated)</label>
                <textarea 
                  rows="3"
                  value={resumeData.skills.join(", ")}
                  onChange={(e) => setResumeData(prev => ({ ...prev, skills: e.target.value.split(",").map(s => s.trim()) }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-purple-500/60 transition-colors resize-none"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {resumeData.skills.map((skill, idx) => (
                    <span key={idx} className="text-xs px-3 py-1 bg-zinc-800 text-purple-300 border border-zinc-700/80 rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeStep > 1 && (
              <div className="space-y-4">
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">Professional Summary & Bio</label>
                <textarea 
                  rows="5"
                  value={resumeData.summary}
                  onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm focus:outline-none focus:border-purple-500/60 transition-colors resize-none leading-relaxed"
                />
              </div>
            )}
          </div>

          {/* AI-Native Floating Power Prompt Loop */}
          <div className="border border-zinc-850 bg-zinc-900/60 backdrop-blur-lg rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-purple-400">
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>Contextual AI Assistant</span>
              </div>
              <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                <Command className="h-3 w-3" />
                <span>K to focus</span>
              </span>
            </div>

            {/* Micro pills/chips */}
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleGlobalAiTransform(chip.prompt)}
                  className="text-[11px] px-2.5 py-1 bg-zinc-950 hover:bg-zinc-850 text-zinc-350 border border-zinc-850 hover:border-zinc-750 rounded-lg transition-all active:scale-95"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Main prompt input box */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 focus-within:border-purple-500/50 transition-colors">
              <input
                id="ai-command-bar"
                type="text"
                placeholder="Ask AI to polish context, translate language, or optimize fields..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGlobalAiTransform()}
                className="bg-transparent flex-1 text-sm text-zinc-100 placeholder-zinc-500 py-1.5 focus:outline-none"
              />
              <button 
                onClick={() => handleGlobalAiTransform()}
                disabled={isAiGenerating}
                className="p-1.5 bg-purple-600 hover:bg-purple-500 rounded-lg text-white transition-all shadow-md active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

        </section>

        {/* Right Column: Premium Real-Time Glassmorphic Render */}
        <section className="hidden lg:flex lg:w-[52%] bg-zinc-950 flex-col overflow-y-auto relative border-l border-zinc-900">
          
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none opacity-40" />

          {/* Floating Workspace Preview Menu */}
          <div className="absolute top-6 left-6 z-10 flex items-center gap-2 p-1.5 bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-xl shadow-lg">
            <div className="flex items-center gap-1 px-2.5 py-1 text-zinc-400 text-xs font-medium">
              <Eye className="h-3.5 w-3.5 text-purple-400" />
              <span>Real-Time PDF Sandbox</span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-8 z-0">
            {/* The Glassmorphic Render Canvas */}
            <div className={`w-[90%] aspect-[1/1.41] p-10 shadow-2xl transition-all duration-500 text-left border rounded-lg ${
              currentTemplate === "Vercel-Minimal" 
                ? "bg-white text-zinc-900 border-zinc-200" 
                : "bg-zinc-900 text-zinc-100 border-zinc-800 shadow-purple-500/5"
            }`}>
              
              {/* Rendered Resume Contents */}
              <div className="space-y-6">
                
                {/* Personal Block */}
                <div className="border-b pb-6 flex justify-between items-end border-zinc-200 dark:border-zinc-850">
                  <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">{resumeData.personal_info.full_name || "Name"}</h2>
                    <p className="text-sm font-semibold tracking-wider uppercase text-purple-500 mt-1">{resumeData.targetRole}</p>
                  </div>
                  <div className="text-right text-xs space-y-1 opacity-70">
                    <p>{resumeData.personal_info.email}</p>
                    <p>{resumeData.personal_info.phone_number}</p>
                    <p>{resumeData.personal_info.portfolio_url}</p>
                  </div>
                </div>

                {/* Professional Summary */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-purple-500">Summary</h3>
                  <p className="text-xs leading-relaxed opacity-85">{resumeData.summary || "No summary provided."}</p>
                </div>

                {/* Core Competencies Block */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-purple-500">Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {resumeData.skills.map((skill, idx) => (
                      <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Professional Experiences */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-purple-500">Experience</h3>
                  {resumeData.experience.map((exp, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>{exp.title} &bull; {exp.company}</span>
                        <span className="opacity-70">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <ul className="list-disc list-inside text-[11px] space-y-1 opacity-80 pl-2">
                        {exp.description.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Core Projects */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-purple-500">Projects</h3>
                  {resumeData.projects.map((proj, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="text-xs font-bold">{proj.name}</div>
                      <ul className="list-disc list-inside text-[11px] space-y-1 opacity-80 pl-2">
                        {proj.description.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

              </div>

            </div>
          </div>

        </section>

      </main>
    </div>
  );
}
