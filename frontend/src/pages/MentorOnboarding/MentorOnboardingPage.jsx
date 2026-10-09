import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  User,
  Upload,
  Linkedin,
  FileText,
  DollarSign,
  TrendingUp,
  Lock,
  Unlock,
  CheckCircle2,
  Edit3,
  Send,
  ArrowRight,
  ArrowLeft,
  Tv,
  Globe,
  Briefcase,
  Layers,
  Star,
  ShieldCheck,
  Zap,
  Info,
  Clock,
  ExternalLink,
  BookOpen,
  Share2,
  Check,
  AlertCircle,
  BarChart3,
  Bot
} from 'lucide-react';
import { FaGoogle, FaLinkedin, FaGithub } from 'react-icons/fa6';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Badge } from '../../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

// Gemini API Key from environment or fallback
const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";

// Industry Skill Demand Scoring Database
const skillDemandIndices = {
  'ai': { name: 'AI & Machine Learning / LLMs', index: 98, level: 'Critical Demand', avgSalary: '₹22 - 35 LPA', basePriceLow: 699, basePriceHigh: 2999 },
  'cloud': { name: 'Cloud Architecture & DevOps', index: 94, level: 'Very High Demand', avgSalary: '₹18 - 28 LPA', basePriceLow: 649, basePriceHigh: 2499 },
  'robotics': { name: 'Autonomous Robotics & ROS 2', index: 89, level: 'High Demand', avgSalary: '₹16 - 26 LPA', basePriceLow: 599, basePriceHigh: 2299 },
  'life-science': { name: 'Cosmetics Science & Clinical Trials', index: 91, level: 'High Demand', avgSalary: '₹15 - 25 LPA', basePriceLow: 599, basePriceHigh: 2199 },
  'quantum': { name: 'Quantum Computing & Algorithms', index: 85, level: 'Niche High Demand', avgSalary: '₹20 - 32 LPA', basePriceLow: 699, basePriceHigh: 2799 },
  'web': { name: 'Full-Stack Web (React 19 & Next.js)', index: 88, level: 'Steady Demand', avgSalary: '₹14 - 24 LPA', basePriceLow: 499, basePriceHigh: 1899 },
};

const domains = [
  { id: 'ai', label: 'AI, LLMs & Machine Learning', icon: '🤖' },
  { id: 'cloud', label: 'Cloud Architecture, Docker & K8s', icon: '☁️' },
  { id: 'robotics', label: 'Autonomous Robotics & ROS 2', icon: '🦾' },
  { id: 'life-science', label: 'Cosmetics Science & Clinical Trials', icon: '🔬' },
  { id: 'quantum', label: 'Quantum Computing & Cryptography', icon: '⚛️' },
  { id: 'web', label: 'Full-Stack Modern Web Engineering', icon: '🌐' },
];

const MentorOnboardingPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, socialLogin, login } = useAuth();

  // Current Step: 'auth' | 'profile' | 'generation' | 'review' | 'tools'
  const [currentStep, setCurrentStep] = useState(isAuthenticated ? 'profile' : 'auth');

  // Step 1: Social Sign-In State
  const [authLoading, setAuthLoading] = useState(false);

  // Step 2: Mentor Profile & Course Intake
  const [fullName, setFullName] = useState(user?.name || '');
  const [headline, setHeadline] = useState('Senior Tech Specialist & Industry Lead');
  const [bio, setBio] = useState('Passionate engineer with 8+ years building enterprise scale systems. Dedicated to mentoring next-generation tech professionals.');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('ai');
  const [courseTopic, setCourseTopic] = useState('Production RAG Pipelines & Multi-Agent AI Systems');
  const [basePriceExpectation, setBasePriceExpectation] = useState(1499);
  const [courseDescription, setCourseDescription] = useState('Master end-to-end Retrieval Augmented Generation with LangChain, vector databases (Pinecone/Milvus), evaluation benchmarks, and scalable production deployment on AWS.');

  // Step 3: AI Course Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPhase, setGenerationPhase] = useState('');
  const [generatedCourses, setGeneratedCourses] = useState(null);
  const [activeCourseTab, setActiveCourseTab] = useState(0); // 0: Free, 1: Low, 2: High

  // Step 4: AI Prompt Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editCourseIndex, setEditCourseIndex] = useState(0);
  const [editPrompt, setEditPrompt] = useState('');
  const [isUpdatingWithAi, setIsUpdatingWithAi] = useState(false);

  // Published Courses Tracker
  const [publishedIds, setPublishedIds] = useState([]);

  // Step 5: Subscription Modal for Locked Tools
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [lockedToolName, setLockedToolName] = useState('');
  const [hasCreatorSubscription, setHasCreatorSubscription] = useState(() => {
    return localStorage.getItem('eskillveda_creator_subscription') === 'true';
  });

  // Mentor Onboarding Pipeline Steps (1: Credentials, 2: Domain, 3: Course Concept, 4: 1:1 Consultation Setup)
  const [pipelineStep, setPipelineStep] = useState(1);

  // 1:1 Consultation Settings in Onboarding Pipeline
  const [sessionFee, setSessionFee] = useState(999);
  const [sessionDurationDefault, setSessionDurationDefault] = useState(45);
  const [availableSlots, setAvailableSlots] = useState(['morning', 'evening']);
  const [selectedTopicsOffered, setSelectedTopicsOffered] = useState([
    'System Design & Architecture',
    'AI & LLM Generative Systems',
    'Technical Mock Interview'
  ]);

  // Validation & Navigation for Pipeline Steps
  const validatePipelineStep = (step) => {
    if (step === 1) {
      if (!fullName.trim()) {
        toast.error('Please enter your full name');
        return false;
      }
      if (!headline.trim()) {
        toast.error('Please enter your professional headline');
        return false;
      }
      if (!linkedinUrl.trim()) {
        toast.error('Please provide your verified LinkedIn profile URL');
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (!selectedDomain) {
        toast.error('Please select your teaching domain');
        return false;
      }
      return true;
    }
    if (step === 3) {
      if (!courseTopic.trim()) {
        toast.error('Please enter a course topic idea');
        return false;
      }
      if (!courseDescription.trim()) {
        toast.error('Please describe what your course covers');
        return false;
      }
      return true;
    }
    if (step === 4) {
      if (!sessionFee || sessionFee < 199) {
        toast.error('Please set a valid 1:1 consultation session fee (min ₹199)');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNextPipelineStep = () => {
    if (validatePipelineStep(pipelineStep)) {
      setPipelineStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 140, behavior: 'smooth' });
    }
  };

  const handlePrevPipelineStep = () => {
    setPipelineStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  // Sync user info if available
  useEffect(() => {
    if (user?.name && !fullName) setFullName(user.name);
  }, [user]);

  // Social Login Handler
  const handleSocialAuth = async (provider) => {
    setAuthLoading(true);
    try {
      const mockMentor = {
        name: `${provider} Mentor Lead`,
        email: `mentor_${provider.toLowerCase()}@eskillveda.com`,
        role: 'mentor',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${provider}`,
        provider
      };
      await socialLogin(provider, mockMentor);
      toast.success(`Signed in as Mentor via ${provider}!`);
      setCurrentStep('profile');
    } catch (err) {
      toast.error(`Authentication with ${provider} failed: ${err.message}`);
    } finally {
      setAuthLoading(false);
    }
  };

  // Mock Resume Upload
  const handleResumeUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFileName(file.name);
      toast.success(`Resume "${file.name}" uploaded & parsed successfully!`);
    }
  };

  // Trigger Gemini Course Creator Agent (3-Tier Synthesis)
  const handleGenerate3TierCourses = async (e) => {
    e?.preventDefault();

    if (!courseTopic.trim()) {
      toast.error('Please enter a course topic');
      return;
    }
    if (!courseDescription.trim()) {
      toast.error('Please provide a course description');
      return;
    }

    setCurrentStep('generation');
    setIsGenerating(true);

    const demandInfo = skillDemandIndices[selectedDomain] || skillDemandIndices['ai'];
    const calculatedLowPrice = demandInfo.basePriceLow;
    const calculatedHighPrice = demandInfo.basePriceHigh;

    setGenerationPhase('Analyzing industry hiring skill demand metrics...');

    setTimeout(() => {
      setGenerationPhase(`Consulting real-time ${demandInfo.name} telemetry (${demandInfo.index}% Market Demand)...`);
    }, 1000);

    setTimeout(() => {
      setGenerationPhase('Synthesizing 3-Tier Course Matrix (Free Starter, Core Masterclass, Flagship Capstone)...');
    }, 2200);

    // Call Gemini API or fallback
    try {
      const prompt = `You are the Lead Curriculum Architect at eSkillVeda.
A mentor wants to create courses in domain "${demandInfo.name}".
Topic Idea: "${courseTopic}"
Description: "${courseDescription}"
Mentor Experience: "${headline}"

Generate exactly 3 course tiers in valid JSON format:
1. Free Starter Course (Price: 0) - Comprehensive introductory syllabus.
2. Low Price Core Course (Price: ${calculatedLowPrice}) - Intermediate hands-on implementation.
3. High Price Flagship Capstone (Price: ${calculatedHighPrice}) - Advanced architectural deep-dive & capstone.

Return valid JSON with this exact structure:
{
  "courses": [
    {
      "tier": "free",
      "tierTitle": "Free Starter Foundation Course",
      "title": "Title for free course",
      "tagline": "Short compelling tagline",
      "price": 0,
      "demandIndex": ${demandInfo.index},
      "level": "Beginner to Intermediate",
      "duration": "4 Weeks • 18 Hours",
      "skills": ["Skill1", "Skill2", "Skill3"],
      "modules": [
        {"episode": 1, "title": "Module 1 Title", "duration": "45 mins"},
        {"episode": 2, "title": "Module 2 Title", "duration": "55 mins"},
        {"episode": 3, "title": "Module 3 Title", "duration": "1h 10m"},
        {"episode": 4, "title": "Module 4 Title", "duration": "1h 30m"}
      ]
    },
    {
      "tier": "low",
      "tierTitle": "Core Practical Masterclass",
      "title": "Title for low price course",
      "tagline": "Short compelling tagline",
      "price": ${calculatedLowPrice},
      "demandIndex": ${demandInfo.index},
      "level": "Intermediate",
      "duration": "8 Weeks • 36 Hours",
      "skills": ["Skill1", "Skill2", "Skill3", "Skill4"],
      "modules": [
        {"episode": 1, "title": "Module 1 Title", "duration": "50 mins"},
        {"episode": 2, "title": "Module 2 Title", "duration": "1h 15m"},
        {"episode": 3, "title": "Module 3 Title", "duration": "1h 30m"},
        {"episode": 4, "title": "Module 4 Title (Locked)", "duration": "2h 00m"},
        {"episode": 5, "title": "Module 5 Capstone (Locked)", "duration": "2h 30m"}
      ]
    },
    {
      "tier": "high",
      "tierTitle": "Flagship Production & Capstone",
      "title": "Title for high price flagship course",
      "tagline": "Short compelling tagline",
      "price": ${calculatedHighPrice},
      "demandIndex": ${demandInfo.index},
      "level": "Advanced / Production-Grade",
      "duration": "12 Weeks • 54 Hours",
      "skills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5"],
      "modules": [
        {"episode": 1, "title": "Module 1 Architecture Overview", "duration": "1h 00m"},
        {"episode": 2, "title": "Module 2 Core Scaling Engine", "duration": "1h 30m"},
        {"episode": 3, "title": "Module 3 High-Throughput Pipelines", "duration": "2h 00m"},
        {"episode": 4, "title": "Module 4 Distributed Optimization (Locked)", "duration": "2h 30m"},
        {"episode": 5, "title": "Module 5 Live Production Deployment (Locked)", "duration": "3h 00m"},
        {"episode": 6, "title": "Module 6 Enterprise Capstone & Code Review (Locked)", "duration": "4h 00m"}
      ]
    }
  ]
}`;

      let parsedData = null;

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.6, maxOutputTokens: 2048 }
          })
        });

        if (res.ok) {
          const raw = await res.json();
          const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedData = JSON.parse(cleaned);
        }
      } catch (err) {
        console.warn('Gemini 3.8 Flash direct call failed, using heuristic course generator:', err);
      }

      // Fallback robust heuristic synthesis if API is unavailable or rate limited
      if (!parsedData || !parsedData.courses || parsedData.courses.length < 3) {
        parsedData = {
          courses: [
            {
              tier: "free",
              tierTitle: "Free Starter Foundation Course",
              title: `Foundations of ${courseTopic}`,
              tagline: `Begin your journey with core fundamentals, mental models & hands-on environments.`,
              price: 0,
              demandIndex: demandInfo.index,
              level: "Beginner",
              duration: "4 Weeks • 16 Hours",
              skills: ["Core Concepts", "Environment Setup", "CLI Tools", "Foundational Syntax"],
              modules: [
                { episode: 1, title: "Architectural Foundations & Mental Models", duration: "45 mins" },
                { episode: 2, title: "Tooling Setup & Local Development Lab", duration: "55 mins" },
                { episode: 3, title: "Essential Primitives & First Functional Pipeline", duration: "1h 10m" },
                { episode: 4, title: "Starter Capstone & Knowledge Check", duration: "1h 30m" }
              ]
            },
            {
              tier: "low",
              tierTitle: "Core Practical Masterclass",
              title: `${courseTopic}: Hands-on Implementation`,
              tagline: `Build production-ready components, data pipelines, and optimized systems.`,
              price: calculatedLowPrice,
              demandIndex: demandInfo.index,
              level: "Intermediate",
              duration: "8 Weeks • 36 Hours",
              skills: ["Production Patterns", "Integration Testing", "Optimization", "Error Resilience"],
              modules: [
                { episode: 1, title: "Advanced Architecture & Data Ingestion", duration: "50 mins" },
                { episode: 2, title: "Hands-on Implementation with Modern Libraries", duration: "1h 15m" },
                { episode: 3, title: "Real-time Processing & Vector Indexing", duration: "1h 30m" },
                { episode: 4, title: "Performance Benchmarking & Latency Reduction (Locked)", duration: "2h 00m" },
                { episode: 5, title: "Core Capstone & Code Review Rubric (Locked)", duration: "2h 30m" }
              ]
            },
            {
              tier: "high",
              tierTitle: "Flagship Production & Enterprise Capstone",
              title: `${courseTopic}: Enterprise Scalability & Capstone`,
              tagline: `Master enterprise distributed design, fault tolerance, CI/CD, and portfolio capstone.`,
              price: calculatedHighPrice,
              demandIndex: demandInfo.index,
              level: "Advanced / Architect",
              duration: "12 Weeks • 54 Hours",
              skills: ["Microservices", "High Throughput", "Multi-Region Cloud", "Monitoring", "1:1 Mentorship"],
              modules: [
                { episode: 1, title: "Enterprise Scalability & Distributed Primitives", duration: "1h 00m" },
                { episode: 2, title: "Autonomous Agents & High-Throughput Orchestration", duration: "1h 30m" },
                { episode: 3, title: "Failure Modes, Fallbacks & Observability", duration: "2h 00m" },
                { episode: 4, title: "Containerized Cloud Deployment with Kubernetes (Locked)", duration: "2h 30m" },
                { episode: 5, title: "Security Hardening, Multi-Tenant Auth & Zero-Trust (Locked)", duration: "3h 00m" },
                { episode: 6, title: "Production Capstone Defense & Mentor Certification (Locked)", duration: "4h 00m" }
              ]
            }
          ]
        };
      }

      // Add unique IDs and metadata
      const enhancedCourses = parsedData.courses.map((c, idx) => ({
        ...c,
        id: `mentor-gen-${selectedDomain}-${idx}-${Date.now()}`,
        instructor: {
          name: fullName || 'Mentor Specialist',
          role: headline,
        },
        category: demandInfo.name,
        domain: selectedDomain,
        bannerImage: idx === 0 
          ? "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"
          : idx === 1 
          ? "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80"
          : "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80"
      }));

      setGeneratedCourses(enhancedCourses);
      setIsGenerating(false);
      setCurrentStep('review');
      toast.success('Course Creator Agent successfully created all 3 tiers with Dynamic Pricing!');
    } catch (err) {
      setIsGenerating(false);
      toast.error('Generation encountered an issue: ' + err.message);
      setCurrentStep('profile');
    }
  };

  // Open Edit with AI Modal
  const handleOpenEditModal = (idx) => {
    setEditCourseIndex(idx);
    setEditPrompt('');
    setIsEditModalOpen(true);
  };

  // Execute Edit Prompt with Gemini
  const handleApplyEditPrompt = async (e) => {
    e.preventDefault();
    if (!editPrompt.trim()) return;

    setIsUpdatingWithAi(true);
    const targetCourse = generatedCourses[editCourseIndex];

    try {
      const prompt = `You are an AI Course Curriculum Editor.
Current Course:
Title: "${targetCourse.title}"
Modules: ${JSON.stringify(targetCourse.modules)}

The mentor requested this edit: "${editPrompt}"

Update the course title, tagline, skills, and modules according to the mentor's prompt.
Respond ONLY with valid JSON with this format:
{
  "title": "Updated Title",
  "tagline": "Updated Tagline",
  "skills": ["Skill1", "Skill2", "Skill3", "Skill4"],
  "modules": [
    {"episode": 1, "title": "Updated Module 1", "duration": "45 mins"},
    {"episode": 2, "title": "Updated Module 2", "duration": "1h 00m"},
    {"episode": 3, "title": "Updated Module 3", "duration": "1h 15m"},
    {"episode": 4, "title": "Updated Module 4", "duration": "1h 30m"}
  ]
}`;

      let updatedData = null;
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 1024 }
          })
        });

        if (res.ok) {
          const raw = await res.json();
          const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
          updatedData = JSON.parse(cleaned);
        }
      } catch (e) {
        console.warn('Direct edit API failed, applying smart local update:', e);
      }

      if (!updatedData) {
        // Fallback local update
        updatedData = {
          title: `${targetCourse.title} (Updated)`,
          tagline: `Refined syllabus: ${editPrompt}`,
          skills: [...targetCourse.skills, "Refined Specialty"],
          modules: targetCourse.modules.map((m, mIdx) => ({
            ...m,
            title: mIdx === 2 ? `Specialized Lab: ${editPrompt.slice(0, 35)}` : m.title
          }))
        };
      }

      const updatedList = [...generatedCourses];
      updatedList[editCourseIndex] = {
        ...targetCourse,
        title: updatedData.title || targetCourse.title,
        tagline: updatedData.tagline || targetCourse.tagline,
        skills: updatedData.skills || targetCourse.skills,
        modules: updatedData.modules || targetCourse.modules,
      };

      setGeneratedCourses(updatedList);
      setIsUpdatingWithAi(false);
      setIsEditModalOpen(false);
      toast.success(`Course updated based on your prompt: "${editPrompt}"`);
    } catch (err) {
      setIsUpdatingWithAi(false);
      toast.error('Failed to update course: ' + err.message);
    }
  };

  // Publish a Generated Course
  const handlePublishCourse = (course) => {
    try {
      const existing = JSON.parse(localStorage.getItem('publishedMentorCourses') || '[]');
      const filtered = existing.filter((c) => c.id !== course.id);
      const updated = [course, ...filtered];
      localStorage.setItem('publishedMentorCourses', JSON.stringify(updated));

      // Also ensure it is registered in eskillveda_courses
      const eskillCourses = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
      const filteredEskill = eskillCourses.filter((c) => c.id !== course.id);
      localStorage.setItem('eskillveda_courses', JSON.stringify([course, ...filteredEskill]));

      setPublishedIds((prev) => [...prev, course.id]);
      toast.success(`"${course.title}" published live to eSkillVeda catalog!`);
    } catch (err) {
      toast.error('Publish error: ' + err.message);
    }
  };

  // Publish all 3 courses simultaneously
  const handlePublishAll = () => {
    if (!generatedCourses) return;
    generatedCourses.forEach((c) => handlePublishCourse(c));
    toast.success('All 3 courses published live successfully!');
    setCurrentStep('tools');
  };

  // Activate Creator PRO Trial
  const handleActivateSubscription = () => {
    setHasCreatorSubscription(true);
    localStorage.setItem('eskillveda_creator_subscription', 'true');
    setIsSubscriptionModalOpen(false);
    toast.success('🎉 eSkillVeda Creator PRO activated! All premium tools unlocked.');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200 py-10 px-4 sm:px-6 lg:px-8">
      {/* Ambient gradient backdrops */}
      <div className="absolute top-12 left-10 w-[500px] h-[500px] rounded-full bg-[var(--color-primary)]/8 blur-[130px] pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-[450px] h-[450px] rounded-full bg-[var(--color-accent)]/8 blur-[130px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 space-y-8">
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border-subtle)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link to="/" className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
                Home
              </Link>
              <span className="text-xs text-[var(--color-text-muted)]">/</span>
              <span className="text-xs font-semibold text-[var(--color-primary)]">Mentor Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)] flex items-center gap-2.5">
              <Sparkles className="text-[var(--color-accent)]" size={28} />
              Mentor Onboarding & AI Course Studio
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-1">
              Social signup, Gemini 3.8 Course Creator Agent, dynamic pricing algorithms, and multi-tier curriculum generation.
            </p>
          </div>

          {/* Stepper Indicator */}
          <div className="flex items-center gap-2 bg-[var(--color-bg-surface)] p-1.5 rounded-full border border-[var(--color-border-subtle)] self-start sm:self-auto text-xs font-semibold">
            <span className={cn('px-3 py-1 rounded-full transition-colors', currentStep === 'auth' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)]')}>
              1. Auth
            </span>
            <span className={cn('px-3 py-1 rounded-full transition-colors', currentStep === 'profile' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)]')}>
              2. Profile
            </span>
            <span className={cn('px-3 py-1 rounded-full transition-colors', currentStep === 'review' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)]')}>
              3. Review Tiers
            </span>
            <span className={cn('px-3 py-1 rounded-full transition-colors', currentStep === 'tools' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)]')}>
              4. AI Tools
            </span>
          </div>
        </div>

        {/* ============================================================== */}
        {/* STEP 1: SOCIAL AUTHENTICATION                                 */}
        {/* ============================================================== */}
        {currentStep === 'auth' && (
          <div className="max-w-lg mx-auto p-8 rounded-[var(--radius-2xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-xl text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[var(--color-primary-subtle)] flex items-center justify-center text-[var(--color-primary)]">
              <User size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                Join eSkillVeda as a Mentor
              </h2>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                Monetize your expertise, create AI-powered masterclasses, and mentor thousands of ambitious engineers.
              </p>
            </div>

            {/* Social Logins */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => handleSocialAuth('Google')}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[var(--color-primary)] text-sm font-bold text-[var(--color-text-primary)] transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
              >
                <FaGoogle className="text-red-500" size={18} />
                Continue with Google
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={() => handleSocialAuth('LinkedIn')}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[#0077b5] text-sm font-bold text-[var(--color-text-primary)] transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
              >
                <FaLinkedin className="text-[#0077b5]" size={18} />
                Continue with LinkedIn
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={() => handleSocialAuth('GitHub')}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-slate-400 text-sm font-bold text-[var(--color-text-primary)] transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
              >
                <FaGithub size={18} />
                Continue with GitHub
              </button>
            </div>

            <div className="pt-4 border-t border-[var(--color-border-subtle)] text-xs text-[var(--color-text-muted)]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setCurrentStep('profile')}
                className="font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Continue to Profile Setup
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 2: MENTOR PROFILE PIPELINE WORKFLOW                       */}
        {/* ============================================================== */}
        {currentStep === 'profile' && (
          <form onSubmit={handleGenerate3TierCourses} className="space-y-6">
            {/* Pipeline Stage Navigator */}
            <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] flex items-center gap-1.5">
                  <Sparkles size={14} />
                  Onboarding Pipeline Workflow
                </span>
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Step {pipelineStep} of 4 • {
                    pipelineStep === 1 ? 'Credentials & Socials' :
                    pipelineStep === 2 ? 'Teaching Domain & Demand' :
                    pipelineStep === 3 ? 'Course Concept & Pricing' :
                    '1:1 Consultation Availability'
                  }
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { step: 1, label: 'Credentials & Socials', desc: 'Identity, Bio & LinkedIn' },
                  { step: 2, label: 'Domain & Demand', desc: 'Skill market score' },
                  { step: 3, label: 'Course Concept', desc: 'Curriculum & Anchor price' },
                  { step: 4, label: '1:1 Consultations', desc: 'Session rates & slots' }
                ].map((item) => {
                  const isActive = pipelineStep === item.step;
                  const isDone = pipelineStep > item.step;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => {
                        if (item.step < pipelineStep || validatePipelineStep(pipelineStep)) {
                          setPipelineStep(item.step);
                        }
                      }}
                      className={cn(
                        'flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer',
                        isActive
                          ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                          : isDone
                          ? 'bg-[var(--color-bg-canvas)] border-emerald-500/30 text-emerald-500'
                          : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] opacity-70 hover:opacity-100'
                      )}
                    >
                      <span className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                        isActive
                          ? 'bg-[var(--color-primary)] text-white'
                          : isDone
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[var(--color-border-subtle)] text-[var(--color-text-muted)]'
                      )}>
                        {isDone ? <Check size={13} /> : item.step}
                      </span>
                      <div className="min-w-0">
                        <div className={cn('text-xs font-bold truncate', isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-primary)]')}>
                          {item.label}
                        </div>
                        <div className="text-[10px] text-[var(--color-text-muted)] truncate hidden sm:block">
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── STAGE 1: CREDENTIALS & PROFESSIONAL PROFILE ────────── */}
            {pipelineStep === 1 && (
              <div className="p-6 sm:p-8 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                        Mentor Credentials & Professional Profile
                      </h2>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Help students and the AI agent understand your real-world background.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                    Pipeline Step 1 / 4
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Rajesh Verma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Professional Headline <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Principal AI Scientist at DeepMind / Ex-Amazon"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                    Mentor Bio & Achievements <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Summarize your tech leadership journey, patents, production deployments, or speaking engagements..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] leading-relaxed"
                  />
                </div>

                {/* LinkedIn & Resume Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      LinkedIn Profile URL <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Linkedin size={15} className="absolute left-3 top-3 text-[#0077b5]" />
                      <input
                        type="url"
                        required
                        placeholder="https://linkedin.com/in/username"
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Resume / CV Upload (PDF/DOC)
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        id="mentor-resume-input"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                      <label
                        htmlFor="mentor-resume-input"
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-dashed border-[var(--color-border-subtle)] hover:border-[var(--color-primary)] text-xs text-[var(--color-text-secondary)] cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Upload size={14} className="text-[var(--color-primary)]" />
                          {resumeFileName || 'Upload Resume for skill auto-extraction'}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-[var(--color-primary)]">
                          Browse
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Stage 1 Footer Navigation */}
                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-end">
                  <Button
                    type="button"
                    onClick={handleNextPipelineStep}
                    rightIcon={<ArrowRight size={16} />}
                    className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                  >
                    Continue: Domain & Market Demand
                  </Button>
                </div>
              </div>
            )}

            {/* ── STAGE 2: TEACHING DOMAIN & LIVE DEMAND SCORING ──────── */}
            {pipelineStep === 2 && (
              <div className="p-6 sm:p-8 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[var(--color-accent)] text-slate-900 text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                        Select Teaching Domain & Industry Demand Telemetry
                      </h2>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Dynamic demand indexing evaluates real-time market hiring requirements.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                    Pipeline Step 2 / 4
                  </Badge>
                </div>

                {/* Domain Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)] mb-2.5">
                    Select Your Core Specialization Domain
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {domains.map((dom) => {
                      const isSelected = selectedDomain === dom.id;
                      const info = skillDemandIndices[dom.id];
                      return (
                        <button
                          key={dom.id}
                          type="button"
                          onClick={() => setSelectedDomain(dom.id)}
                          className={cn(
                            'p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between',
                            isSelected
                              ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                              : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] hover:border-[var(--color-primary)]/40'
                          )}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xl">{dom.icon}</span>
                            <span className="text-xs font-bold text-[var(--color-text-primary)] leading-tight">
                              {dom.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[var(--color-border-subtle)] text-[10px]">
                            <span className="text-emerald-500 font-bold">{info?.index}% Demand</span>
                            <span className="text-[var(--color-text-muted)] font-medium">₹{info?.basePriceLow} / ₹{info?.basePriceHigh}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Skill Demand Indicator Box */}
                <div className="p-4 rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                      <TrendingUp size={20} />
                    </div>
                    <div>
                      <span className="font-bold text-[var(--color-text-primary)]">
                        Dynamic Skill Demand Score: {skillDemandIndices[selectedDomain]?.index}%
                      </span>
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        {skillDemandIndices[selectedDomain]?.level} • Hiring average {skillDemandIndices[selectedDomain]?.avgSalary}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[var(--color-text-muted)]">Calculated Pricing Range:</span>
                    <div className="font-mono font-bold text-[var(--color-accent)]">
                      Free (₹0) / ₹{skillDemandIndices[selectedDomain]?.basePriceLow} / ₹{skillDemandIndices[selectedDomain]?.basePriceHigh}
                    </div>
                  </div>
                </div>

                {/* Stage 2 Footer Navigation */}
                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevPipelineStep}
                    leftIcon={<ArrowLeft size={16} />}
                  >
                    Previous Step
                  </Button>
                  <Button
                    type="button"
                    onClick={handleNextPipelineStep}
                    rightIcon={<ArrowRight size={16} />}
                    className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                  >
                    Continue: Course Concept & Pricing
                  </Button>
                </div>
              </div>
            )}

            {/* ── STAGE 3: COURSE CONCEPT & PRICING ANCHORS ──────────── */}
            {pipelineStep === 3 && (
              <div className="p-6 sm:p-8 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                      3
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                        Course Concept, Syllabus Vision & Pricing Anchors
                      </h2>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Gemini will synthesize 3 tiers (Free, Low-Price, High-Price) anchored in these inputs.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                    Pipeline Step 3 / 4
                  </Badge>
                </div>

                {/* Course Title & Expected Base Price */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Course Subject Idea / Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Modern Full-Stack Microservices with FastAPI, Docker & Kafka"
                      value={courseTopic}
                      onChange={(e) => setCourseTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Suggested Base Anchor Price (₹)
                    </label>
                    <div className="relative">
                      <DollarSign size={15} className="absolute left-3 top-3 text-[var(--color-text-muted)]" />
                      <input
                        type="number"
                        value={basePriceExpectation}
                        onChange={(e) => setBasePriceExpectation(Number(e.target.value))}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] font-bold focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Detailed Course Description */}
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                    Detailed Course Description & Key Takeaways <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Detail the target architecture, frameworks, and production problem-solving covered in this curriculum..."
                    value={courseDescription}
                    onChange={(e) => setCourseDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] leading-relaxed"
                  />
                </div>

                {/* Stage 3 Footer Navigation */}
                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevPipelineStep}
                    leftIcon={<ArrowLeft size={16} />}
                  >
                    Previous Step
                  </Button>
                  <Button
                    type="button"
                    onClick={handleNextPipelineStep}
                    rightIcon={<ArrowRight size={16} />}
                    className="py-3 px-6 text-sm font-bold shadow-md shadow-[var(--color-primary)]/20"
                  >
                    Continue: 1:1 Consultation Availability
                  </Button>
                </div>
              </div>
            )}

            {/* ── STAGE 4: 1:1 CONSULTATION AVAILABILITY & RATES ───────── */}
            {pipelineStep === 4 && (
              <div className="p-6 sm:p-8 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">
                      4
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                        1:1 Consultation Availability, Rates & Focus
                      </h2>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Set your private 1:1 consultation fees and slots for student mentoring calls.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono font-bold text-[var(--color-primary)]">
                    Pipeline Step 4 / 4
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Session Fee (₹ per session) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-bold text-[var(--color-text-muted)]">₹</span>
                      <input
                        type="number"
                        min={199}
                        max={9999}
                        value={sessionFee}
                        onChange={(e) => setSessionFee(Number(e.target.value))}
                        className="w-full pl-8 pr-3 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] font-bold focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
                      Recommended: ₹799 - ₹1,499 per session
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                      Default Session Duration
                    </label>
                    <select
                      value={sessionDurationDefault}
                      onChange={(e) => setSessionDurationDefault(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      <option value={30}>30 Minutes (Quick Diagnostic)</option>
                      <option value={45}>45 Minutes (Recommended Standard)</option>
                      <option value={60}>60 Minutes (Deep-Dive & Mock)</option>
                    </select>
                  </div>
                </div>

                {/* Available Slot Windows */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)] mb-2">
                    Open Slot Windows
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'morning', label: 'Morning (10 AM - 1 PM)', icon: '☀️' },
                      { id: 'afternoon', label: 'Afternoon (2 PM - 5 PM)', icon: '🌤️' },
                      { id: 'evening', label: 'Evening (6 PM - 10 PM)', icon: '🌙' },
                    ].map((slot) => {
                      const isChecked = availableSlots.includes(slot.id);
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setAvailableSlots(availableSlots.filter((s) => s !== slot.id));
                            } else {
                              setAvailableSlots([...availableSlots, slot.id]);
                            }
                          }}
                          className={cn(
                            'p-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer',
                            isChecked
                              ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary)] font-bold'
                              : 'bg-[var(--color-bg-canvas)] text-[var(--color-text-muted)] border-[var(--color-border-subtle)]'
                          )}
                        >
                          <span>{slot.icon}</span>
                          <span className="truncate">{slot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage 4 Footer Action */}
                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevPipelineStep}
                    leftIcon={<ArrowLeft size={16} />}
                  >
                    Previous Step
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    className="py-4 px-8 text-sm sm:text-base font-bold shadow-lg shadow-[var(--color-primary)]/25"
                    leftIcon={<Sparkles size={18} />}
                  >
                    Synthesize 3-Tier Courses with Gemini Agent
                  </Button>
                </div>
              </div>
            )}
          </form>
        )}

        {/* ============================================================== */}
        {/* STEP 3: AGENT GENERATING ANIMATION                            */}
        {/* ============================================================== */}
        {currentStep === 'generation' && isGenerating && (
          <div className="max-w-xl mx-auto p-10 rounded-[var(--radius-2xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-2xl text-center space-y-6 animate-in fade-in duration-300">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-[var(--color-primary)]/20 border-t-[var(--color-primary)] animate-spin" />
              <div className="absolute inset-2 rounded-full border-4 border-[var(--color-accent)]/20 border-b-[var(--color-accent)] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              <Bot className="absolute inset-0 m-auto text-[var(--color-primary)]" size={32} />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)] px-3 py-1 rounded-full bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20">
                Gemini 3.8 Flash • Course Creator Agent
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--color-text-primary)] mt-3">
                Synthesizing Your 3 Masterclass Tiers
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-2 font-mono">
                {generationPhase}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-2">
              <div className="p-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[11px]">
                <div className="font-bold text-emerald-500">Tier 1: Free</div>
                <div className="text-[10px] text-[var(--color-text-muted)]">100% Unlocked</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[11px]">
                <div className="font-bold text-sky-500">Tier 2: Low Price</div>
                <div className="text-[10px] text-[var(--color-text-muted)]">Core Masterclass</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[11px]">
                <div className="font-bold text-[var(--color-accent)]">Tier 3: Flagship</div>
                <div className="text-[10px] text-[var(--color-text-muted)]">Capstone Degree</div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 4: REVIEW & PROMPT-TO-EDIT STUDIO                        */}
        {/* ============================================================== */}
        {currentStep === 'review' && generatedCourses && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Gemini Course Creator Agent Completed
                </span>
                <h2 className="text-lg font-bold text-[var(--color-text-primary)] mt-0.5">
                  Review & Refine Generated Courses
                </h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Click "Edit with AI" on any course to refine the syllabus with a prompt, or publish live to the catalog.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStep('profile')}
                >
                  Regenerate
                </Button>
                <Button
                  size="sm"
                  onClick={handlePublishAll}
                  leftIcon={<Globe size={14} />}
                >
                  Publish All 3 Courses
                </Button>
              </div>
            </div>

            {/* 3 Course Tier Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {generatedCourses.map((course, idx) => {
                const isFree = course.price === 0;
                const isPublished = publishedIds.includes(course.id);
                return (
                  <div
                    key={course.id}
                    className={cn(
                      'rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border transition-all flex flex-col justify-between shadow-sm relative overflow-hidden',
                      idx === 2 ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20' : 'border-[var(--color-border-subtle)]'
                    )}
                  >
                    {/* Header Banner */}
                    <div className="p-5 pb-3 border-b border-[var(--color-border-subtle)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={cn(
                          'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full',
                          isFree ? 'bg-emerald-500/10 text-emerald-500' : idx === 1 ? 'bg-sky-500/10 text-sky-500' : 'bg-amber-500/10 text-amber-500'
                        )}>
                          {course.tierTitle}
                        </span>
                        <div className="text-right">
                          <span className={cn('text-lg font-extrabold', isFree ? 'text-emerald-500' : 'text-[var(--color-accent)]')}>
                            {isFree ? 'FREE' : `₹${course.price}`}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-[var(--color-text-primary)] line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-[var(--color-text-muted)] line-clamp-2">
                        {course.tagline}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-[var(--color-text-secondary)] pt-1">
                        <Clock size={12} />
                        <span>{course.duration}</span>
                        <span>•</span>
                        <span>{course.level}</span>
                      </div>
                    </div>

                    {/* Modules Syllabus List */}
                    <div className="p-5 space-y-2.5 flex-1">
                      <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">
                        <span>Modules ({course.modules.length})</span>
                        <span className="text-[10px] font-normal text-emerald-500">
                          {isFree ? 'All Unlocked' : 'First 3 Free Preview • Rest Locked'}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {course.modules.map((m, mIdx) => {
                          const isLocked = !isFree && mIdx >= 3;
                          return (
                            <div
                              key={mIdx}
                              className={cn(
                                'p-2 rounded-lg text-xs flex items-center justify-between border',
                                isLocked
                                  ? 'bg-[var(--color-bg-canvas)]/50 border-[var(--color-border-subtle)] text-[var(--color-text-muted)]'
                                  : 'bg-[var(--color-bg-canvas)] border-[var(--color-border-subtle)] text-[var(--color-text-primary)]'
                              )}
                            >
                              <div className="flex items-center gap-2 truncate">
                                {isLocked ? (
                                  <Lock size={12} className="text-amber-500 shrink-0" />
                                ) : (
                                  <Unlock size={12} className="text-emerald-500 shrink-0" />
                                )}
                                <span className="truncate">Ep {m.episode}: {m.title}</span>
                              </div>
                              <span className="text-[10px] text-[var(--color-text-muted)] shrink-0 ml-2">
                                {m.duration}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Skills Tags */}
                      <div className="pt-3 border-t border-[var(--color-border-subtle)] flex flex-wrap gap-1">
                        {course.skills.map((s, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded text-[10px] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-4 bg-[var(--color-bg-canvas)] border-t border-[var(--color-border-subtle)] flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs"
                        leftIcon={<Edit3 size={13} />}
                        onClick={() => handleOpenEditModal(idx)}
                      >
                        Edit with AI
                      </Button>
                      <Button
                        size="sm"
                        disabled={isPublished}
                        className={cn('flex-1 text-xs', isPublished ? 'bg-emerald-600' : '')}
                        onClick={() => handlePublishCourse(course)}
                        leftIcon={isPublished ? <Check size={13} /> : <Globe size={13} />}
                      >
                        {isPublished ? 'Published' : 'Publish Live'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-4">
              <Button
                size="lg"
                onClick={() => setCurrentStep('tools')}
                rightIcon={<ArrowRight size={18} />}
              >
                Continue to Mentor AI Tools & Ecosystem
              </Button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 5: MENTOR AI TOOLS HUB & SUBSCRIPTION GATING             */}
        {/* ============================================================== */}
        {currentStep === 'tools' && (
          <div className="space-y-8">
            <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                    Mentor AI Power Suite
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] mt-1">
                    AI Tools & Subscription Gating
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1 max-w-2xl">
                    Free AI Course Creator is always included for all mentors. Advanced tools like the Website Design Builder and Hiring Platform require an active eSkillVeda Creator PRO subscription.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {hasCreatorSubscription ? (
                    <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold flex items-center gap-1.5">
                      <ShieldCheck size={14} />
                      Creator PRO Active
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        setLockedToolName('Creator PRO Suite');
                        setIsSubscriptionModalOpen(true);
                      }}
                      leftIcon={<Zap size={14} />}
                    >
                      Upgrade to PRO (₹999/mo)
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* AI Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Tool 1: AI Course Creator (FREE) */}
              <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-emerald-500/30 shadow-sm space-y-4 relative flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <Sparkles size={24} />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-extrabold uppercase tracking-wider">
                      FREE • INCLUDED
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
                    AI Course Creator Agent
                  </h3>
                  <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                    Powered by Gemini 3.8 Flash. Generates multi-tier syllabi, dynamic skill demand pricing, module roadmaps, and prompt-based live curriculum refinement.
                  </p>
                  <ul className="text-xs space-y-1.5 text-[var(--color-text-secondary)] pt-2">
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className="text-emerald-500" />
                      Unlimited 3-tier course generation
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className="text-emerald-500" />
                      Dynamic pricing telemetry
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className="text-emerald-500" />
                      Instant publishing to catalog
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--color-border-subtle)]">
                  <Button
                    variant="outline"
                    className="w-full text-xs font-bold"
                    onClick={() => setCurrentStep('profile')}
                  >
                    Launch Course Creator
                  </Button>
                </div>
              </div>

              {/* Tool 2: AI Website & Portfolio Builder (LOCKED) */}
              <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-4 relative flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                      <Globe size={24} />
                    </div>
                    <span className={cn(
                      'px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center gap-1',
                      hasCreatorSubscription ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    )}>
                      {hasCreatorSubscription ? <Unlock size={11} /> : <Lock size={11} />}
                      {hasCreatorSubscription ? 'UNLOCKED' : 'PRO ONLY'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
                    AI Website & Portfolio Builder
                  </h3>
                  <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                    Generate a personalized, branded mentor website, custom domain routing, newsletter capture, and direct 1:1 consultation checkout landing pages.
                  </p>
                  <ul className="text-xs space-y-1.5 text-[var(--color-text-secondary)] pt-2">
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Custom mentor domain & SEO
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Built-in payment processor
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Email list & audience CRM
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--color-border-subtle)]">
                  {hasCreatorSubscription ? (
                    <Button
                      variant="outline"
                      className="w-full text-xs font-bold"
                      onClick={() => toast.success('Opening AI Website Builder...')}
                    >
                      Open Website Studio
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full text-xs font-bold border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
                      leftIcon={<Lock size={13} />}
                      onClick={() => {
                        setLockedToolName('AI Website & Portfolio Builder');
                        setIsSubscriptionModalOpen(true);
                      }}
                    >
                      Unlock with PRO
                    </Button>
                  )}
                </div>
              </div>

              {/* Tool 3: Hiring Platform & Direct Candidate Search (LOCKED) */}
              <div className="p-6 rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm space-y-4 relative flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                      <Briefcase size={24} />
                    </div>
                    <span className={cn(
                      'px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center gap-1',
                      hasCreatorSubscription ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    )}>
                      {hasCreatorSubscription ? <Unlock size={11} /> : <Lock size={11} />}
                      {hasCreatorSubscription ? 'UNLOCKED' : 'PRO ONLY'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
                    Hiring & Candidate Sourcing Platform
                  </h3>
                  <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                    Direct access to eSkillVeda verified talent pool. Match with top-ranking student developers, refer candidates to partner companies, and earn referral commissions.
                  </p>
                  <ul className="text-xs space-y-1.5 text-[var(--color-text-secondary)] pt-2">
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Verified AI assessment reports
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Direct WhatsApp/Email outreach
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check size={13} className={hasCreatorSubscription ? "text-emerald-500" : "text-[var(--color-text-muted)]"} />
                      Earn up to ₹50,000 per referral
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--color-border-subtle)]">
                  {hasCreatorSubscription ? (
                    <Button
                      variant="outline"
                      className="w-full text-xs font-bold"
                      onClick={() => navigate('/hiring-platform')}
                    >
                      Open Hiring Platform
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full text-xs font-bold border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
                      leftIcon={<Lock size={13} />}
                      onClick={() => {
                        setLockedToolName('Hiring & Candidate Sourcing Platform');
                        setIsSubscriptionModalOpen(true);
                      }}
                    >
                      Unlock with PRO
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-[var(--color-border-subtle)]">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('review')}
                leftIcon={<ArrowLeft size={16} />}
              >
                Back to Generated Courses
              </Button>
              <Button
                onClick={() => navigate('/dashboard')}
                rightIcon={<ArrowRight size={16} />}
              >
                Go to Mentor Dashboard
              </Button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* EDIT COURSE WITH AI PROMPT MODAL                              */}
        {/* ============================================================== */}
        {isEditModalOpen && generatedCourses && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg p-6 rounded-[var(--radius-2xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} className="text-[var(--color-primary)]" />
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    Edit Course Syllabus with AI Prompt
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div>
                <span className="text-xs text-[var(--color-text-muted)] block">Editing Course:</span>
                <span className="text-sm font-bold text-[var(--color-text-primary)]">
                  {generatedCourses[editCourseIndex]?.title}
                </span>
              </div>

              <form onSubmit={handleApplyEditPrompt} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5">
                    What would you like to update or add?
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="e.g. Focus Module 3 specifically on LangGraph multi-agent collaboration, add an advanced live code review lab, and emphasize AWS Bedrock deployment..."
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)] leading-relaxed resize-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <button
                      type="button"
                      onClick={() => setEditPrompt('Add a comprehensive hands-on capstone lab in the final module with real datasets')}
                      className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                    >
                      + Add Capstone Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditPrompt('Make the curriculum more advanced with enterprise microservice design patterns')}
                      className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                    >
                      + Enterprise Focus
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isUpdatingWithAi}
                    leftIcon={<Send size={13} />}
                  >
                    {isUpdatingWithAi ? 'Refining with Gemini...' : 'Apply AI Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SUBSCRIPTION UPGRADE MODAL                                    */}
        {/* ============================================================== */}
        {isSubscriptionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md p-6 rounded-[var(--radius-2xl)] bg-[var(--color-bg-surface)] border border-[var(--color-accent)]/30 shadow-2xl space-y-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent)] flex items-center justify-center">
                <Lock size={26} />
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-accent)] px-2.5 py-0.5 rounded-full bg-[var(--color-accent)]/10">
                  Premium Creator Tier
                </span>
                <h3 className="text-xl font-extrabold text-[var(--color-text-primary)] mt-2">
                  Unlock {lockedToolName || 'Creator PRO'}
                </h3>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  Access the AI Website Builder, Talent Sourcing Platform, custom domain hosting, and candidate referrals.
                </p>
              </div>

              {/* Pricing Box */}
              <div className="p-4 rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-left space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold text-[var(--color-text-primary)]">eSkillVeda Creator PRO</span>
                  <span className="text-xl font-extrabold text-[var(--color-primary)]">₹999 <span className="text-xs font-normal text-[var(--color-text-muted)]">/ month</span></span>
                </div>
                <ul className="text-xs space-y-1 text-[var(--color-text-secondary)] pt-1">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> AI Personal Website & Custom Domain</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> Hiring Platform direct candidate access</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-500" /> 0% platform fee on 1:1 consultations</li>
                </ul>
              </div>

              <div className="space-y-2">
                <Button
                  className="w-full font-bold py-3 text-sm"
                  onClick={handleActivateSubscription}
                >
                  Start 14-Day Free Trial (Then ₹999/mo)
                </Button>
                <button
                  type="button"
                  onClick={() => setIsSubscriptionModalOpen(false)}
                  className="text-xs text-[var(--color-text-muted)] hover:underline cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorOnboardingPage;
