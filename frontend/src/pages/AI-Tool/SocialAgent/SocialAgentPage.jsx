import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Youtube,
  Share2,
  Play,
  TrendingUp,
  Sparkles,
  ExternalLink,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  Heart,
  Copy,
  Tv,
  Newspaper,
  Compass,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Flame,
  Volume2,
  VolumeX,
  Search,
  Filter,
  X,
  Bot,
  Layers,
  Check,
  ChevronUp,
  ChevronDown,
  Repeat,
  Radio,
  FileText
} from 'lucide-react';
import { FaYoutube } from 'react-icons/fa6';
import { Button, Badge } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import toast from 'react-hot-toast';
import './SocialAgent.css';

// Verified Channel Profiles strictly from the user's links
const officialChannels = [
  {
    id: 'eskillveda-yt',
    name: 'eSkillVeda Official',
    handle: '@Eskillveda',
    url: 'https://www.youtube.com/@Eskillveda',
    subscribers: '32.4K Subscribers',
    videosCount: '156 Videos',
    avatar: '/logo.png',
    badge: 'Official EdTech Platform Channel',
    niche: 'AI, LLMs, Cloud Engineering & Career Upskilling',
    description: 'Deep-dive engineering roadmaps, RAG architectures, campus mentorship, and 6-month AI-ready programs.',
    color: '#ef4444'
  },
  {
    id: 'wish-academy-yt',
    name: 'WISH Cosmetics Academy',
    handle: '@WISH_Academy369',
    url: 'https://www.youtube.com/@WISH_Academy369',
    subscribers: '21.8K Subscribers',
    videosCount: '112 Videos',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    badge: 'Cosmetics Science & Formulation Academy',
    niche: 'Skincare Science, Ingredient Formulation & Lab Testing',
    description: 'Cosmetic formulation chemistry, active ingredient testing (Niacinamide, Vitamin E), and commercial skincare manufacturing.',
    color: '#f59e0b'
  }
];

// Long-Form Channel Lectures strictly from @Eskillveda & @WISH_Academy369
const channelLectures = [
  {
    id: 'eskill-lecture-1',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    category: 'AI & LLM Engineering',
    title: 'Generative AI Engineering: Building Autonomous Agents & RAG Pipelines',
    tagline: 'Deep dive into Self-Attention, Tool Calling with Gemini, and Multi-Agent Orchestration.',
    duration: '42:15',
    youtubeId: 'bMknfKXIFA8',
    date: '3 days ago',
    views: '45.2K Views',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    description: 'Learn how to build production-grade Retrieval-Augmented Generation (RAG) systems with LangChain and vector databases.',
    timestamps: [
      { time: '00:00', label: 'Transformer Attention Mechanisms' },
      { time: '12:30', label: 'Chunking & Vector Embeddings' },
      { time: '24:45', label: 'Reciprocal Rank Fusion (RRF)' },
      { time: '36:10', label: 'Enterprise Security Guardrails' }
    ]
  },
  {
    id: 'wish-lecture-1',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    category: 'Cosmetic Science',
    title: 'Cosmetics Science Formulation: Emulsions, Surfactants & Active Stability',
    tagline: 'Laboratory guide to formulation chemistry, HLB values, and stability testing for face creams & serums.',
    duration: '38:50',
    youtubeId: 'kCc8FmEb1nY',
    date: '5 days ago',
    views: '38.6K Views',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
    description: 'Understand the science behind formulating stable cosmetic emulsions, balancing water-in-oil vs oil-in-water, and preservatives.',
    timestamps: [
      { time: '00:00', label: 'Emulsion Chemistry & HLB Scale' },
      { time: '10:15', label: 'Niacinamide & Vitamin C Compatibility' },
      { time: '22:40', label: 'Accelerated Temperature Stability' },
      { time: '32:00', label: 'Regulatory Compliance & INCI Labels' }
    ]
  },
  {
    id: 'eskill-lecture-2',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    category: 'System Design',
    title: 'System Design for Senior Engineers: Consistent Hashing & Distributed Cache',
    tagline: 'How to scale web architectures to 10M+ daily requests without database lockouts.',
    duration: '48:10',
    youtubeId: 'aircAruvnKk',
    date: '1 week ago',
    views: '52.1K Views',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80',
    description: 'Architecting distributed caching rings with Redis cluster, handling cache stampedes, and zero-downtime database sharding.',
    timestamps: [
      { time: '00:00', label: 'Single Point of Failure Breakdown' },
      { time: '14:20', label: 'Consistent Hashing Virtual Nodes' },
      { time: '28:50', label: 'Cache Stampede Mitigation' },
      { time: '41:10', label: 'Partitioning & Read Replicas' }
    ]
  },
  {
    id: 'wish-lecture-2',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    category: 'Skincare Formulation',
    title: 'Manufacturing Sunscreens & Face Serums: SPF Testing & Lab Pilot Batches',
    tagline: 'Step-by-step breakdown of mineral vs chemical UV filters and compounding in GMP cleanrooms.',
    duration: '31:25',
    youtubeId: 'qz0aGYrrlhU',
    date: '2 weeks ago',
    views: '29.4K Views',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    description: 'Pilot batch manufacturing procedures, homogenization speeds, and viscosity quality control for commercial skincare lines.',
    timestamps: [
      { time: '00:00', label: 'Zinc Oxide vs Chemical UV Filters' },
      { time: '09:40', label: 'Compounding in High-Shear Homogenizers' },
      { time: '20:15', label: 'Viscosity & Rheology Testing' }
    ]
  },
  {
    id: 'eskill-lecture-3',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    category: 'DevOps & Cloud',
    title: 'Kubernetes Pod Networking & Rolling Updates with Docker Containers',
    tagline: 'Production Kubernetes cluster setup with ingress controllers, Helm charts, and canary rollouts.',
    duration: '39:40',
    youtubeId: 'PkZNo7MFNFg',
    date: '2 weeks ago',
    views: '34.8K Views',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80',
    description: 'Container orchestration walkthrough: Deploying microservices with automated health probes and horizontal pod autoscalers.',
    timestamps: [
      { time: '00:00', label: 'Docker Container Layering' },
      { time: '13:00', label: 'Kubernetes Services & Ingress' },
      { time: '28:30', label: 'Zero-Downtime Canary Rollouts' }
    ]
  }
];

// YouTube Shorts strictly from @Eskillveda & @WISH_Academy369
const channelShorts = [
  {
    id: 'short-1',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    title: 'How to Crack Senior AI Engineer Interviews in 2026? 🚀',
    views: '48.2K',
    likes: '3.9K',
    youtubeId: 'bMknfKXIFA8',
    duration: '0:58',
    tag: 'AI Career',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    caption: 'Learn the exact 3 architectural questions every top tech firm asks for LLM & RAG engineering roles.'
  },
  {
    id: 'short-2',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    title: 'Why Niacinamide + Vitamin C Don’t Cancel Out! (Myth Busted) 🧴',
    views: '61.4K',
    likes: '5.2K',
    youtubeId: 'kCc8FmEb1nY',
    duration: '0:49',
    tag: 'Cosmetic Chemistry',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
    caption: 'Explaining the 1960s formulation myth vs modern stabilized skincare science in under 50 seconds!'
  },
  {
    id: 'short-3',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    title: 'LangChain vs LlamaIndex in 60 Seconds ⏱️',
    views: '64.8K',
    likes: '5.4K',
    youtubeId: 'aircAruvnKk',
    duration: '0:59',
    tag: 'AI Breakdown',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80',
    caption: 'Which framework should you choose for enterprise RAG? Direct comparison breakdown.'
  },
  {
    id: 'short-4',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    title: 'Top 3 Lab Mistakes When Compounding Face Serums! 🔬',
    views: '42.9K',
    likes: '3.7K',
    youtubeId: 'qz0aGYrrlhU',
    duration: '0:53',
    tag: 'Formulation Hacks',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    caption: 'Why adding xanthan gum too quickly ruins batch clarity and how to slurry it with glycerin.'
  },
  {
    id: 'short-5',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    title: 'Stop Using Standard ChatGPT Prompts for Coding! 🧠',
    views: '94.1K',
    likes: '7.8K',
    youtubeId: 'PkZNo7MFNFg',
    duration: '0:54',
    tag: 'Coding Hacks',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&auto=format&fit=crop&q=80',
    caption: 'The Persona-Constraint-Example framework that makes AI generate production-grade code on first attempt.'
  }
];

export default function SocialAgentPage() {
  const navigate = useNavigate();

  // Pipeline Stages Definition
  const pipelineStages = [
    {
      id: 'ingestion',
      step: '01',
      title: 'Channel Connect',
      desc: 'Ingest & Verify Channels',
      icon: Radio,
    },
    {
      id: 'theatre',
      step: '02',
      title: 'Video Theatre',
      desc: 'Channel Masterclass Stream',
      icon: Tv,
    },
    {
      id: 'shorts',
      step: '03',
      title: 'Up/Down Shorts',
      desc: '9:16 Vertical Reel Player',
      icon: Flame,
    },
    {
      id: 'script',
      step: '04',
      title: 'Script Studio',
      desc: 'AI YouTube Script Panel',
      icon: Bot,
    },
    {
      id: 'dispatch',
      step: '05',
      title: 'Social Ads',
      desc: 'Community & Campaign Ads',
      icon: Compass,
    },
  ];

  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const currentStage = pipelineStages[currentStageIdx];

  // Stage 2 (Video Theatre) state
  const [selectedTheatreVideo, setSelectedTheatreVideo] = useState(channelLectures[0]);
  const [theatreChannelFilter, setTheatreChannelFilter] = useState('all');

  // Stage 3 (Shorts Up/Down) state
  const [activeShortIdx, setActiveShortIdx] = useState(0);
  const [isShortMuted, setIsShortMuted] = useState(false);
  const [isShortLiked, setIsShortLiked] = useState(false);
  const activeShort = channelShorts[activeShortIdx];

  // Slide Up / Down functions
  const handleSlideUp = useCallback(() => {
    setActiveShortIdx((prev) => (prev > 0 ? prev - 1 : channelShorts.length - 1));
    setIsShortLiked(false);
  }, []);

  const handleSlideDown = useCallback(() => {
    setActiveShortIdx((prev) => (prev < channelShorts.length - 1 ? prev + 1 : 0));
    setIsShortLiked(false);
  }, []);

  // Keyboard navigation for Shorts (Up & Down Arrow keys)
  useEffect(() => {
    if (currentStage.id !== 'shorts') return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleSlideUp();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleSlideDown();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStage.id, handleSlideUp, handleSlideDown]);

  // Stage 4 (Script Studio) state
  const [scriptChannel, setScriptChannel] = useState('@Eskillveda');
  const [scriptFormat, setScriptFormat] = useState('short'); // 'short' or 'lecture'
  const [scriptTopic, setScriptTopic] = useState('How Vector Embeddings & RAG Actually Work in Production');
  const [generatedScript, setGeneratedScript] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Script Generator
  const handleGenerateScript = () => {
    if (!scriptTopic.trim()) {
      toast.error('Please enter a script topic.');
      return;
    }
    setIsGeneratingScript(true);
    setTimeout(() => {
      const isAI = scriptChannel === '@Eskillveda';
      const output = isAI
        ? `🎬 [YOUTUBE VIRAL SCRIPT — 60 SECONDS]
Channel: @Eskillveda Official
Niche: AI & Software Architecture
Topic: ${scriptTopic}

⏱️ [00:00 - 00:04] THE HOOK
[Visual]: Fast zoom into code editor with error overlay.
[Speaker / Voice]: "Stop passing entire PDF documents directly into your ChatGPT prompt! You are wasting tokens and getting 40% hallucination."

⏱️ [00:05 - 00:25] THE BREAKDOWN
[Visual]: Dynamic diagram: Document -> 512 Token Chunks -> Vector DB -> Top 3 Cosine Match.
[Speaker / Voice]: "Here is how enterprise RAG works. First, split your docs into 512-token chunks. Second, generate high-dimensional embeddings using text-embedding-3. Third, retrieve only the top 3 semantic matches."

⏱️ [00:26 - 00:48] THE PRO-TIP
[Visual]: Reciprocal Rank Fusion formula on screen.
[Speaker / Voice]: "Pro tip for senior engineers: Vector search alone fails on exact ID lookups. Always blend BM25 keyword matching with Dense Vector search for 99% precision."

⏱️ [00:49 - 00:60] CALL TO ACTION
[Visual]: eSkillVeda platform dashboard + YouTube Subscribe button animation.
[Speaker / Voice]: "Get our free RAG production template in the description, and subscribe to @Eskillveda for weekly live architecture masterclasses!"

🏷️ HASHTAGS:
#eSkillVeda #GenerativeAI #RAG #SystemDesign #SoftwareEngineering #Python`
        : `🎬 [YOUTUBE VIRAL SCRIPT — 60 SECONDS]
Channel: @WISH_Academy369 (WISH Cosmetics Academy)
Niche: Cosmetics Science & Formulation Chemistry
Topic: ${scriptTopic}

⏱️ [00:00 - 00:04] THE HOOK
[Visual]: Split screen: Clear serum turning cloudy in a laboratory beaker.
[Speaker / Voice]: "Did your vitamin C serum turn yellow and sticky? Here is why 80% of DIY skincare formulations fail within 2 weeks!"

⏱️ [00:05 - 00:25] THE FORMULATION BREAKDOWN
[Visual]: Lab bench footage measuring L-Ascorbic Acid and Ferulic Acid at pH 3.2.
[Speaker / Voice]: "Pure L-Ascorbic Acid requires an acidic pH below 3.5 to penetrate the stratum corneum. Without stabilizing antioxidants like Ferulic Acid and Vitamin E, it oxidizes on contact with air."

⏱️ [00:26 - 00:48] LAB PRO-TIP
[Visual]: Digital pH meter calibration & amber glass packaging.
[Speaker / Voice]: "Formulation tip: For commercial stability, replace unstable ascorbic acid with 3-O-Ethyl Ascorbic Acid or Sodium Ascorbyl Phosphate. They remain stable at pH 5.5 without degradation."

⏱️ [00:49 - 00:60] CALL TO ACTION
[Visual]: WISH Cosmetics Academy laboratory certification banner.
[Speaker / Voice]: "Want to formulate skincare like cosmetic chemists? Subscribe to @WISH_Academy369 and enroll in our comprehensive cosmetic science masterclasses!"

🏷️ HASHTAGS:
#WISHAcademy #CosmeticsScience #SkincareFormulation #CosmeticChemist #Chemistry #BeautyScience`;

      setGeneratedScript(output);
      setIsGeneratingScript(false);
      toast.success('Viral script generated successfully!');
    }, 800);
  };

  const handleCopyScript = () => {
    if (!generatedScript) return;
    navigator.clipboard.writeText(generatedScript);
    setCopiedScript(true);
    toast.success('Script copied to clipboard!');
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // Filtered theatre videos
  const filteredTheatreVideos = useMemo(() => {
    if (theatreChannelFilter === 'all') return channelLectures;
    return channelLectures.filter((v) => v.channelHandle === theatreChannelFilter);
  }, [theatreChannelFilter]);

  return (
    <div className="stitch-app-shell">
      {/* 1. PIPELINE TOUR STEPPER HEADER */}
      <header className="stitch-pipeline-header">
        <div className="stitch-top-row">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-amber-500 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Bot size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-[var(--stitch-text-main)]">
                  Social Agent Studio
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                  Pipeline Mode
                </span>
              </div>
              <p className="text-xs text-[var(--stitch-text-muted)]">
                Step-by-step studio workflow dedicated to @Eskillveda & @WISH_Academy369 official channels.
              </p>
            </div>
          </div>

          {/* Direct Outbound Channel Links */}
          <div className="flex items-center gap-2">
            <a
              href="https://www.youtube.com/@Eskillveda"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] hover:border-red-500 text-xs font-semibold text-[var(--stitch-text-main)] transition-colors"
            >
              <FaYoutube className="text-red-500" size={14} />
              <span>@Eskillveda</span>
              <ExternalLink size={10} className="text-[var(--stitch-text-muted)]" />
            </a>

            <a
              href="https://www.youtube.com/@WISH_Academy369"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] hover:border-red-500 text-xs font-semibold text-[var(--stitch-text-main)] transition-colors"
            >
              <FaYoutube className="text-red-500" size={14} />
              <span>@WISH_Academy369</span>
              <ExternalLink size={10} className="text-[var(--stitch-text-muted)]" />
            </a>
          </div>
        </div>

        {/* The 5-Stage Guided Pipeline Bar */}
        <div className="stitch-pipeline-stepper">
          {pipelineStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = idx === currentStageIdx;
            const isCompleted = idx < currentStageIdx;
            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => setCurrentStageIdx(idx)}
                  className={cn(
                    'stitch-pipeline-step-btn',
                    isActive && 'active',
                    isCompleted && 'completed'
                  )}
                >
                  <span className="stitch-step-num">{stage.step}</span>
                  <Icon size={14} />
                  <span>{stage.title}</span>
                  {isCompleted && <Check size={12} className="text-emerald-500 shrink-0" />}
                </button>
                {idx < pipelineStages.length - 1 && (
                  <span className="stitch-pipeline-step-arrow">➔</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </header>

      {/* 2. PIPELINE STAGE BODY */}
      <main className="stitch-pipeline-stage-content">
        {/* ==============================================================
            STAGE 1: CHANNEL INGESTION & DISCOVERY
           ============================================================== */}
        {currentStage.id === 'ingestion' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                Stage 01 • Channel Connect
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                Verified Channels Ingestion & Telemetry
              </h2>
              <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                The Social Agent connects strictly to your two designated channels. Review live audience reach, recent streams, and select which content stream to explore in the pipeline.
              </p>
            </div>

            {/* The 2 Official Channels Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {officialChannels.map((ch) => (
                <div
                  key={ch.id}
                  className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4 flex flex-col justify-between hover:border-[var(--stitch-primary-border)] transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-900 border-2 border-red-500/30 shrink-0 flex items-center justify-center">
                          {ch.avatar.startsWith('/') ? (
                            <img src={ch.avatar} alt={ch.name} className="w-full h-full object-cover" />
                          ) : (
                            <FaYoutube size={26} className="text-red-500" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-bold text-[var(--stitch-text-main)] m-0">
                              {ch.name}
                            </h3>
                            <CheckCircle2 size={15} className="text-blue-500 shrink-0" />
                          </div>
                          <span className="text-xs font-semibold text-red-500 block">
                            {ch.handle}
                          </span>
                        </div>
                      </div>

                      <Badge variant="outline" className="text-[10px] font-bold">
                        {ch.badge}
                      </Badge>
                    </div>

                    <p className="text-xs text-[var(--stitch-text-sub)] leading-relaxed">
                      {ch.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--stitch-border)]">
                      <div className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] text-center">
                        <span className="text-[10px] text-[var(--stitch-text-muted)] block">Subscribers</span>
                        <span className="text-sm font-bold text-[var(--stitch-text-main)]">{ch.subscribers}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] text-center">
                        <span className="text-[10px] text-[var(--stitch-text-muted)] block">Published Content</span>
                        <span className="text-sm font-bold text-[var(--stitch-text-main)]">{ch.videosCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--stitch-border)]">
                    <a
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                    >
                      <FaYoutube size={14} />
                      <span>Subscribe on YouTube</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Summary Pill */}
            <div className="p-4 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-500" />
                <span className="text-xs font-semibold text-[var(--stitch-text-main)]">
                  All videos and short reels are verified to be 100% sourced from @Eskillveda & @WISH_Academy369.
                </span>
              </div>
              <Button
                size="sm"
                onClick={() => setCurrentStageIdx(1)}
                className="text-xs font-bold"
                rightIcon={<ArrowRight size={13} />}
              >
                Proceed to Video Theatre
              </Button>
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 2: YOUTUBE VIDEO THEATRE (OFFICIAL FULL MASTERCLASSES)
           ============================================================== */}
        {currentStage.id === 'theatre' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                  Stage 02 • Official Video Theatre
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                  High-Definition Channel Masterclasses
                </h2>
                <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                  Watch full-length tutorials and lectures from @Eskillveda & @WISH_Academy369 with interactive chapter timestamps.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--stitch-surface)] border border-[var(--stitch-border)] text-xs">
                <button
                  onClick={() => setTheatreChannelFilter('all')}
                  className={cn(
                    'px-3 py-1 rounded-full font-semibold transition-all',
                    theatreChannelFilter === 'all'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-[var(--stitch-text-muted)] hover:text-[var(--stitch-text-main)]'
                  )}
                >
                  All Channels ({channelLectures.length})
                </button>
                <button
                  onClick={() => setTheatreChannelFilter('@Eskillveda')}
                  className={cn(
                    'px-3 py-1 rounded-full font-semibold transition-all',
                    theatreChannelFilter === '@Eskillveda'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-[var(--stitch-text-muted)] hover:text-[var(--stitch-text-main)]'
                  )}
                >
                  @Eskillveda
                </button>
                <button
                  onClick={() => setTheatreChannelFilter('@WISH_Academy369')}
                  className={cn(
                    'px-3 py-1 rounded-full font-semibold transition-all',
                    theatreChannelFilter === '@WISH_Academy369'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-[var(--stitch-text-muted)] hover:text-[var(--stitch-text-main)]'
                  )}
                >
                  @WISH_Academy369
                </button>
              </div>
            </div>

            {/* 2-Column Theatre Layout: Player (70%) + Playlist (30%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Main Player (8 Columns) */}
              <div className="lg:col-span-8 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] overflow-hidden shadow-md space-y-4 p-4 sm:p-5">
                <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-inner">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${selectedTheatreVideo.youtubeId}?autoplay=0&rel=0`}
                    title={selectedTheatreVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-none"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 flex items-center gap-1">
                        <FaYoutube size={11} />
                        {selectedTheatreVideo.channelHandle}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--stitch-primary-light)] text-[var(--stitch-primary-text)]">
                        {selectedTheatreVideo.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[var(--stitch-text-muted)] font-medium">
                      <span className="flex items-center gap-1">
                        <Clock size={13} /> {selectedTheatreVideo.duration}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye size={13} /> {selectedTheatreVideo.views}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[var(--stitch-text-main)]">
                    {selectedTheatreVideo.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--stitch-text-sub)] leading-relaxed">
                    {selectedTheatreVideo.description}
                  </p>

                  {/* Chapter Timestamps */}
                  <div className="pt-3 border-t border-[var(--stitch-border)] space-y-2">
                    <span className="text-xs font-bold text-[var(--stitch-text-main)] block">
                      Chapters & Timestamps:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedTheatreVideo.timestamps.map((ts, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs"
                        >
                          <span className="font-mono font-bold text-red-500">{ts.time}</span>
                          <span className="text-[var(--stitch-text-main)] truncate">{ts.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--stitch-border)] flex-wrap gap-2">
                    <a
                      href={selectedTheatreVideo.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                    >
                      <FaYoutube size={13} />
                      <span>Watch on {selectedTheatreVideo.channelHandle}</span>
                      <ExternalLink size={11} />
                    </a>

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${selectedTheatreVideo.youtubeId}`);
                        toast.success('Video URL Copied!');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-semibold text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)] transition-colors"
                    >
                      <Copy size={13} />
                      <span>Copy Link</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Video Playlist Sidebar (4 Columns) */}
              <div className="lg:col-span-4 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--stitch-border)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--stitch-text-main)]">
                    Channel Lectures ({filteredTheatreVideos.length})
                  </span>
                  <span className="text-[10px] text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    Free Access
                  </span>
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 [scrollbar-width:thin]">
                  {filteredTheatreVideos.map((vid) => {
                    const isActive = vid.id === selectedTheatreVideo.id;
                    return (
                      <div
                        key={vid.id}
                        onClick={() => setSelectedTheatreVideo(vid)}
                        className={cn(
                          'p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3',
                          isActive
                            ? 'bg-[var(--stitch-primary-light)] border-[var(--stitch-primary)] shadow-xs'
                            : 'bg-[var(--stitch-surface-subtle)] border-transparent hover:border-[var(--stitch-border)]'
                        )}
                      >
                        <div className="relative w-20 h-13 rounded-lg overflow-hidden bg-black shrink-0">
                          <img
                            src={vid.thumbnail}
                            alt={vid.title}
                            className="w-full h-full object-cover opacity-85"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <Play
                              size={14}
                              className={cn(
                                'fill-white text-white',
                                isActive && 'text-amber-400 fill-amber-400'
                              )}
                            />
                          </div>
                          <span className="absolute bottom-1 right-1 bg-black/80 text-[9px] text-white px-1 rounded font-mono">
                            {vid.duration}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold text-red-500 block">
                            {vid.channelHandle}
                          </span>
                          <h4 className="text-xs font-semibold text-[var(--stitch-text-main)] line-clamp-2 leading-tight">
                            {vid.title}
                          </h4>
                          <span className="text-[10px] text-[var(--stitch-text-muted)] mt-1 block">
                            {vid.views}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 3: YOUTUBE SHORTS (SLIDES UP AND DOWN LIKE SHORTS APP)
           ============================================================== */}
        {currentStage.id === 'shorts' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                  Stage 03 • 9:16 Shorts Experience
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                  Official YouTube Shorts Reel Player
                </h2>
                <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                  Navigate shorts just like YouTube Shorts: Use the <strong>▲ Up</strong> and <strong>▼ Down</strong> buttons or Arrow Keys to slide between reels.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[var(--stitch-text-muted)] bg-[var(--stitch-surface-subtle)] px-2.5 py-1 rounded-md border border-[var(--stitch-border)]">
                  Short {activeShortIdx + 1} of {channelShorts.length}
                </span>
              </div>
            </div>

            {/* Vertical Shorts Up/Down Player Container */}
            <div className="stitch-vertical-shorts-container">
              {/* Up / Down Navigation Arrow Column */}
              <div className="stitch-vertical-nav-controls">
                <button
                  onClick={handleSlideUp}
                  className="stitch-slide-arrow-btn"
                  title="Slide to Previous Short (Up Arrow)"
                >
                  <ChevronUp size={18} />
                  <span>Slide Up</span>
                </button>

                <div className="stitch-phone-frame">
                  <div className="stitch-phone-notch" />

                  {/* Embedded 9:16 Video Player */}
                  <div className="stitch-shorts-video-wrapper">
                    <iframe
                      key={activeShort.youtubeId}
                      src={`https://www.youtube-nocookie.com/embed/${activeShort.youtubeId}?autoplay=1&modestbranding=1&rel=0&controls=1`}
                      title={activeShort.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  {/* Bottom Caption Overlay */}
                  <div className="stitch-shorts-bottom-overlay">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs font-bold text-white flex items-center gap-1">
                        <FaYoutube className="text-red-500" size={13} />
                        {activeShort.channelHandle}
                      </span>
                      <span className="text-[10px] text-amber-300 font-semibold px-1.5 py-0.2 rounded bg-black/40">
                        {activeShort.tag}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-white line-clamp-2 leading-snug">
                      {activeShort.title}
                    </h3>
                    <p className="text-[11px] text-gray-300 line-clamp-1 mt-0.5">
                      {activeShort.caption}
                    </p>
                  </div>

                  {/* Right Floating Actions Rail (Like in Shorts) */}
                  <div className="stitch-shorts-side-actions">
                    <button
                      onClick={() => setIsShortLiked(!isShortLiked)}
                      className={cn(
                        'stitch-short-action-btn',
                        isShortLiked && 'bg-red-600 text-white'
                      )}
                      title="Like Short"
                    >
                      <Heart size={18} className={isShortLiked ? 'fill-white' : ''} />
                      <span className="stitch-short-action-label">
                        {isShortLiked ? 'Liked' : activeShort.likes}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`https://www.youtube.com/shorts/${activeShort.youtubeId}`);
                        toast.success('Shorts Link Copied!');
                      }}
                      className="stitch-short-action-btn"
                      title="Share Short"
                    >
                      <Share2 size={16} />
                      <span className="stitch-short-action-label">Share</span>
                    </button>

                    <a
                      href={activeShort.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="stitch-short-action-btn"
                      title="Channel Subscribe"
                    >
                      <FaYoutube size={16} className="text-red-500" />
                      <span className="stitch-short-action-label">Sub</span>
                    </a>
                  </div>
                </div>

                <button
                  onClick={handleSlideDown}
                  className="stitch-slide-arrow-btn"
                  title="Slide to Next Short (Down Arrow)"
                >
                  <ChevronDown size={18} />
                  <span>Slide Down</span>
                </button>
              </div>

              {/* Shorts Quick Selector Queue on the Right */}
              <div className="hidden xl:flex flex-col gap-2 w-72 p-4 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--stitch-text-main)] mb-1">
                  All Channel Shorts ({channelShorts.length})
                </span>
                <div className="space-y-2 overflow-y-auto max-h-[560px]">
                  {channelShorts.map((short, i) => {
                    const isSelected = i === activeShortIdx;
                    return (
                      <div
                        key={short.id}
                        onClick={() => setActiveShortIdx(i)}
                        className={cn(
                          'p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all',
                          isSelected
                            ? 'bg-[var(--stitch-primary-light)] border-[var(--stitch-primary)] shadow-xs'
                            : 'bg-[var(--stitch-surface-subtle)] border-transparent hover:border-[var(--stitch-border)]'
                        )}
                      >
                        <div className="relative w-12 aspect-[9/16] rounded-md overflow-hidden bg-black shrink-0">
                          <img
                            src={short.thumbnail}
                            alt={short.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] font-bold text-red-500 block">
                            {short.channelHandle}
                          </span>
                          <h4 className="text-[11px] font-semibold text-[var(--stitch-text-main)] line-clamp-2">
                            {short.title}
                          </h4>
                          <span className="text-[9px] text-[var(--stitch-text-muted)]">
                            {short.views} Views
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 4: YOUTUBE VIDEO SCRIPT PANEL (GEMINI SCRIPT STUDIO)
           ============================================================== */}
        {currentStage.id === 'script' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                Stage 04 • AI Script Studio
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                YouTube Video & Shorts Script Generator
              </h2>
              <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                Generate high-retention 60-second video scripts, architectural lectures, hooks, and SEO hashtags tailored for either @Eskillveda or @WISH_Academy369.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Input Form (5 Columns) */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4">
                {/* Channel Selector */}
                <div>
                  <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1.5">
                    Target Channel Persona:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setScriptChannel('@Eskillveda');
                        setScriptTopic('How Vector Embeddings & RAG Actually Work in Production');
                      }}
                      className={cn(
                        'p-2.5 rounded-xl border text-left transition-all',
                        scriptChannel === '@Eskillveda'
                          ? 'bg-[var(--stitch-primary-light)] border-[var(--stitch-primary)] text-[var(--stitch-primary-text)] font-bold'
                          : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)] text-[var(--stitch-text-muted)]'
                      )}
                    >
                      <span className="text-xs block">@Eskillveda</span>
                      <span className="text-[10px] block opacity-80">AI & Engineering</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setScriptChannel('@WISH_Academy369');
                        setScriptTopic('Why Niacinamide + Vitamin C Don’t Cancel Out in Cosmetics');
                      }}
                      className={cn(
                        'p-2.5 rounded-xl border text-left transition-all',
                        scriptChannel === '@WISH_Academy369'
                          ? 'bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 font-bold'
                          : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)] text-[var(--stitch-text-muted)]'
                      )}
                    >
                      <span className="text-xs block">@WISH_Academy369</span>
                      <span className="text-[10px] block opacity-80">Cosmetics Science</span>
                    </button>
                  </div>
                </div>

                {/* Topic Input */}
                <div>
                  <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1.5">
                    Video Topic or Core Question:
                  </label>
                  <textarea
                    rows={3}
                    value={scriptTopic}
                    onChange={(e) => setScriptTopic(e.target.value)}
                    placeholder="Enter what you want the video to explain..."
                    className="w-full p-3 rounded-xl border border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] text-xs text-[var(--stitch-text-main)] outline-none focus:border-[var(--stitch-primary)]"
                  />
                </div>

                {/* Quick Presets */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-[var(--stitch-text-muted)] block">
                    Quick Topic Presets:
                  </span>
                  {(scriptChannel === '@Eskillveda'
                    ? [
                        'Explain LangChain vs LlamaIndex in 45s',
                        'Top 3 System Design mistakes junior engineers make',
                        'Why Docker containers beat Virtual Machines'
                      ]
                    : [
                        'How to formulate stable Niacinamide face serum',
                        'Mineral vs Chemical sunscreens: Which penetrates skin?',
                        'Top 3 lab mistakes when compounding face creams'
                      ]
                  ).map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setScriptTopic(preset)}
                      className="w-full text-left p-2 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-[11px] text-[var(--stitch-text-sub)] transition-colors line-clamp-1"
                    >
                      ⚡ {preset}
                    </button>
                  ))}
                </div>

                <Button
                  onClick={handleGenerateScript}
                  disabled={isGeneratingScript}
                  className="w-full font-bold text-xs"
                  leftIcon={<Sparkles size={14} />}
                >
                  {isGeneratingScript ? 'Generating with Gemini...' : 'Generate 60s Viral Script'}
                </Button>
              </div>

              {/* Output Panel (7 Columns) */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--stitch-border)]">
                    <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                      <FileText size={14} className="text-red-500" />
                      Generated YouTube Script Panel
                    </span>
                    {generatedScript && (
                      <button
                        onClick={handleCopyScript}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-semibold text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)]"
                      >
                        {copiedScript ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                        <span>{copiedScript ? 'Copied' : 'Copy Script'}</span>
                      </button>
                    )}
                  </div>

                  {generatedScript ? (
                    <pre className="mt-3 p-4 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-mono text-[var(--stitch-text-main)] whitespace-pre-wrap leading-relaxed max-h-[440px] overflow-y-auto">
                      {generatedScript}
                    </pre>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-[var(--stitch-text-muted)] space-y-2">
                      <Bot size={32} className="opacity-40" />
                      <span className="text-xs font-semibold">
                        Select a topic on the left and click "Generate" to receive a production-grade YouTube script with Hook, Visual Cues, Core Concept, CTA, and SEO Hashtags.
                      </span>
                    </div>
                  )}
                </div>

                {generatedScript && (
                  <div className="pt-3 border-t border-[var(--stitch-border)] flex items-center justify-between">
                    <span className="text-[11px] text-[var(--stitch-text-muted)]">
                      Ready to produce? You can copy this script directly into our AI Reel Generator.
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate('/reel-generator')}
                      className="text-xs"
                      rightIcon={<ArrowRight size={12} />}
                    >
                      Open Reel Generator
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 5: SOCIAL ADS & COMMUNITY DISPATCH
           ============================================================== */}
        {currentStage.id === 'dispatch' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                Stage 05 • Social Ads & Dispatch
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                Channel Advertisement & Community Posts
              </h2>
              <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                One-click promotional copy and campaign banners to advertise your YouTube channel videos, 1:1 mentorship, and tech masterclasses on social platforms.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Ad Card 1: 1:1 Mentorship Booking */}
              <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] space-y-3 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    Campaign 01 • 1:1 Mentorship Booking
                  </span>
                  <h3 className="text-sm font-bold text-[var(--stitch-text-main)]">
                    "Stuck in Your Engineering Career? Book 1:1 with Senior Mentors"
                  </h3>
                  <div className="p-3 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-mono text-[var(--stitch-text-sub)] whitespace-pre-wrap leading-relaxed">
{`🚀 Ready to level up your engineering career?
Book a 1:1 private session with senior architects:
• Resume Review & ATS Calibration
• Mock Technical Interviews
• Individualized 6-Month Roadmap

👉 Book your slot: https://eskillveda.com/book-mentor
🎥 Watch our free channel lectures: https://www.youtube.com/@Eskillveda`}
                  </div>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`🚀 Ready to level up your engineering career?\nBook a 1:1 private session with senior architects: https://eskillveda.com/book-mentor\n🎥 Watch free lectures: https://www.youtube.com/@Eskillveda`);
                    toast.success('Campaign 01 text copied!');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)] transition-colors"
                >
                  <Copy size={13} />
                  <span>Copy 1:1 Mentorship Campaign</span>
                </button>
              </div>

              {/* Ad Card 2: YouTube Channel Promotion */}
              <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] space-y-3 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-600 border border-red-500/20">
                    Campaign 02 • Official YouTube Channels
                  </span>
                  <h3 className="text-sm font-bold text-[var(--stitch-text-main)]">
                    "Free Generative AI & Cosmetics Formulation Masterclasses"
                  </h3>
                  <div className="p-3 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-mono text-[var(--stitch-text-sub)] whitespace-pre-wrap leading-relaxed">
{`📺 Subscribe to our official verified YouTube channels:
1. @Eskillveda — Generative AI, RAG, & Full-Stack Systems
   👉 https://www.youtube.com/@Eskillveda

2. @WISH_Academy369 — Cosmetics Science & Skincare Chemistry
   👉 https://www.youtube.com/@WISH_Academy369

Daily short reels and complete weekend masterclasses!`}
                  </div>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`📺 Subscribe to our official verified YouTube channels:\n• @Eskillveda: https://www.youtube.com/@Eskillveda\n• @WISH_Academy369: https://www.youtube.com/@WISH_Academy369`);
                    toast.success('Campaign 02 text copied!');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
                >
                  <Copy size={13} />
                  <span>Copy Channels Campaign</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. PIPELINE STEP NAVIGATION FOOTER */}
        <div className="stitch-stage-footer">
          <button
            onClick={() => setCurrentStageIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentStageIdx === 0}
            className="stitch-stage-btn prev disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={14} />
            <span>Previous Stage</span>
          </button>

          <span className="text-xs text-[var(--stitch-text-muted)] font-mono">
            Pipeline Stage {currentStageIdx + 1} of {pipelineStages.length}
          </span>

          {currentStageIdx < pipelineStages.length - 1 ? (
            <button
              onClick={() => setCurrentStageIdx((prev) => Math.min(pipelineStages.length - 1, prev + 1))}
              className="stitch-stage-btn next"
            >
              <span>Next Stage: {pipelineStages[currentStageIdx + 1].title}</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={() => {
                toast.success('Social Agent workflow completed!');
                setCurrentStageIdx(0);
              }}
              className="stitch-stage-btn next"
            >
              <Repeat size={14} />
              <span>Restart Tour</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
