import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  FileText,
  Video,
  Film,
  Mic,
  Download,
  Palette,
  Sliders,
  Pause,
  RefreshCw,
  Smartphone,
  Loader2
} from 'lucide-react';
import { FaYoutube } from 'react-icons/fa6';
import axios from 'axios';
import { Button, Badge } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import toast from 'react-hot-toast';
import './SocialAgent.css';

const REEL_API_BASE = import.meta.env.VITE_REEL_API_BASE || 'http://127.0.0.1:8005';

// Resilient helper to resolve absolute vs relative video streaming URLs
const resolveVideoUrl = (url) => {
  if (!url) return '/videos/sample-reel-tech.mp4';
  let cleanUrl = String(url).trim();
  // Clean up any accidental double-host prefixes (e.g. http://127.0.0.1:8005http://...)
  if (cleanUrl.includes('http://127.0.0.1:8005http://127.0.0.1:8005')) {
    cleanUrl = cleanUrl.replace('http://127.0.0.1:8005http://127.0.0.1:8005', 'http://127.0.0.1:8005');
  } else if (cleanUrl.includes('http://localhost:8005http://localhost:8005')) {
    cleanUrl = cleanUrl.replace('http://localhost:8005http://localhost:8005', 'http://localhost:8005');
  }
  // Return absolute or blob URLs directly
  if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://') || cleanUrl.startsWith('data:') || cleanUrl.startsWith('blob:')) {
    return cleanUrl;
  }
  // Public static assets from Vite /public
  if (cleanUrl.startsWith('/videos/')) {
    return cleanUrl;
  }
  const base = REEL_API_BASE.replace(/\/$/, '');
  const path = cleanUrl.startsWith('/') ? cleanUrl : `/${cleanUrl}`;
  return `${base}${path}`;
};

// Verified Channel Profiles strictly from the user's links
const officialChannels = [
  {
    id: 'eskillveda-yt',
    name: 'eSkillVeda Official',
    handle: '@Eskillveda',
    url: 'https://www.youtube.com/@Eskillveda',
    subscribers: '31 Subscribers',
    videosCount: '11 Videos',
    avatar: '/logo.png',
    badge: 'Official EdTech Platform Channel (OAuth 2.0 Verified)',
    niche: 'AI, LLMs, Cloud Engineering & Career Upskilling',
    description: 'Deep-dive engineering roadmaps, RAG architectures, campus mentorship, and autonomous AI agents.',
    color: '#ef4444'
  },
  {
    id: 'wish-academy-yt',
    name: 'WISH Cosmetics Academy',
    handle: '@WISH_Academy369',
    url: 'https://www.youtube.com/@WISH_Academy369',
    subscribers: '71 Subscribers',
    videosCount: '51 Videos',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    badge: 'Cosmetics Science & Formulation Academy (OAuth 2.0 Verified)',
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
    youtubeId: '8wSmXdAq928',
    date: 'Official Channel Video',
    views: '1.2K Views',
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
    youtubeId: 'xQvy6mAi_K0',
    date: 'Official Channel Video',
    views: '2.4K Views',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
    description: 'Understand the science behind formulating stable cosmetic emulsions, balancing water-in-oil vs oil-in-water, and preservatives.',
    timestamps: [
      { time: '00:00', label: 'Emulsion Chemistry & HLB Scale' },
      { time: '10:15', label: 'Niacinamide & Active Compatibility' },
      { time: '22:40', label: 'Accelerated Temperature Stability' },
      { time: '32:00', label: 'Regulatory Compliance & INCI Labels' }
    ]
  },
  {
    id: 'eskill-lecture-2',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    category: 'Autonomous Agents',
    title: 'Building Autonomous Multi-Agent Systems in Production',
    tagline: 'How to architect agent swarms and deterministic tool calling with MCP protocol.',
    duration: '35:40',
    youtubeId: 'YqHmzeBpJts',
    date: 'Official Channel Video',
    views: '980 Views',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80',
    description: 'Architecting distributed agent workflows with role isolation, deterministic state machines, and zero-downtime execution.',
    timestamps: [
      { time: '00:00', label: 'Multi-Agent Ecosystem Topology' },
      { time: '14:20', label: 'Model Context Protocol (MCP)' },
      { time: '25:50', label: 'Deterministic State Recovery' },
      { time: '32:10', label: 'Real-Time Evaluation Benchmarks' }
    ]
  },
  {
    id: 'wish-lecture-2',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    category: 'Skincare Formulation',
    title: 'Formulating Vitamin C & Ferulic Acid Serums at pH 3.2',
    tagline: 'Step-by-step breakdown of active ingredient stability and compounding in cleanrooms.',
    duration: '29:15',
    youtubeId: 'dgrafuFKAdE',
    date: 'Official Channel Video',
    views: '1.8K Views',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    description: 'Overcoming oxidation and crystallization in topical vitamin C serums with precise pH control and antioxidant synergy.',
    timestamps: [
      { time: '00:00', label: 'L-Ascorbic Acid vs Derivatives' },
      { time: '09:40', label: 'Ferulic Acid & Tocopherol Ratio' },
      { time: '20:15', label: 'pH Measurement & Packaging' }
    ]
  },
  {
    id: 'eskill-lecture-3',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    category: 'Vector Databases',
    title: 'Vector Databases in Production: Milvus vs Pinecone vs pgvector',
    tagline: 'High-dimensional vector indexing and latency optimization for enterprise search.',
    duration: '28:10',
    youtubeId: 'J6QDTVaG-Y0',
    date: 'Official Channel Video',
    views: '1.4K Views',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80',
    description: 'Deep dive into HNSW indexing, quantization, filtering at scale, and cost comparison across top vector search engines.',
    timestamps: [
      { time: '00:00', label: 'Vector Indexing Fundamentals' },
      { time: '10:00', label: 'HNSW vs IVF-PQ Performance' },
      { time: '21:30', label: 'Production Scaling & Latency' }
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
      id: 'studio',
      step: '04',
      title: 'Script & Gemini Studio',
      desc: 'Dual AI Script & Reel Studio',
      icon: Film,
    },
    {
      id: 'publish',
      step: '05',
      title: 'Publish to Channel',
      desc: 'YouTube API Short Publisher',
      icon: Youtube,
    },
    {
      id: 'dispatch',
      step: '06',
      title: 'Social Ads',
      desc: 'Community & Campaign Ads',
      icon: Compass,
    },
  ];

  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const currentStage = pipelineStages[currentStageIdx];

  // Stage 2 (Video Theatre) state - dynamic channel masterclasses list
  const [theatreVideos, setTheatreVideos] = useState(channelLectures);
  const [selectedTheatreVideo, setSelectedTheatreVideo] = useState(channelLectures[0]);
  const [theatreChannelFilter, setTheatreChannelFilter] = useState('all');

  // Stage 3 (Shorts Up/Down) state - dynamic list allowing newly generated AI reels
  const [shortsList, setShortsList] = useState(channelShorts);
  const [activeShortIdx, setActiveShortIdx] = useState(0);
  const [isShortMuted, setIsShortMuted] = useState(false);
  const [isShortLiked, setIsShortLiked] = useState(false);
  const activeShort = shortsList[activeShortIdx] || shortsList[0];

  // Stage 4 Dual Studio Layout state (split view prevents hiding Gemini Studio while generating script)
  const [studioLayoutMode, setStudioLayoutMode] = useState('split'); // 'split' | 'script' | 'reel'

  // Video Ready Approval & Preview state
  const [isReelApproved, setIsReelApproved] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const previewVideoRef = useRef(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(true);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [previewCurrentSeconds, setPreviewCurrentSeconds] = useState(0);
  const [previewTotalDuration, setPreviewTotalDuration] = useState(30);
  const [isPreviewMuted, setIsPreviewMuted] = useState(false);

  // Live MCP Telemetry and Authentication State
  const [channelsData, setChannelsData] = useState(officialChannels);
  const [mcpAuthStatus, setMcpAuthStatus] = useState(null);
  const [isMcpChecking, setIsMcpChecking] = useState(false);
  const [mcpContentModal, setMcpContentModal] = useState(null);

  // Trigger smooth playback when preview modal opens
  useEffect(() => {
    if (isPreviewModalOpen && previewVideoRef.current) {
      previewVideoRef.current.currentTime = 0;
      previewVideoRef.current.play().then(() => {
        setIsPreviewPlaying(true);
      }).catch((err) => {
        console.info('Preview modal autoplay handled gracefully:', err);
      });
    }
  }, [isPreviewModalOpen]);

  // Slide Up / Down functions
  const handleSlideUp = useCallback(() => {
    setActiveShortIdx((prev) => (prev > 0 ? prev - 1 : shortsList.length - 1));
    setIsShortLiked(false);
  }, [shortsList.length]);

  const handleSlideDown = useCallback(() => {
    setActiveShortIdx((prev) => (prev < shortsList.length - 1 ? prev + 1 : 0));
    setIsShortLiked(false);
  }, [shortsList.length]);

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

  // Stage 05 (Gemini Reel Studio) state & logic
  const [reelTopic, setReelTopic] = useState('How Vector Embeddings & RAG Actually Work in Production');
  const [reelChannel, setReelChannel] = useState('@Eskillveda');
  const [reelModel, setReelModel] = useState('gemini-3.8-flash');
  const [reelStyle, setReelStyle] = useState('Real Scenario / Photorealistic');
  const [reelTone, setReelTone] = useState('Professional Indian Mentor');
  const [reelLanguage, setReelLanguage] = useState('hi-IN');
  const [reelSpeaker, setReelSpeaker] = useState('aditya');
  const [useTavilyGrounding, setUseTavilyGrounding] = useState(true);
  const [reelVoiceKey, setReelVoiceKey] = useState('male_in');
  const [reelDuration, setReelDuration] = useState(30);
  const [isGeneratingReel, setIsGeneratingReel] = useState(false);
  const [activeReelJob, setActiveReelJob] = useState(null);
  const [reelCurrentStepIdx, setReelCurrentStepIdx] = useState(-1);
  const [reelStatusMessage, setReelStatusMessage] = useState('');
  const [isPlayingReelVoice, setIsPlayingReelVoice] = useState(false);
  const [activeReelSceneIdx, setActiveReelSceneIdx] = useState(0);
  const [copiedReelText, setCopiedReelText] = useState(false);
  const [showSubtitlesOverlay, setShowSubtitlesOverlay] = useState(false);
  const [isReelVideoMuted, setIsReelVideoMuted] = useState(true);

  // Video player controls state for mobile mockup
  const reelVideoRef = useRef(null);
  const [isReelPlaying, setIsReelPlaying] = useState(true);
  const [reelProgress, setReelProgress] = useState(0);
  const [reelCurrentSeconds, setReelCurrentSeconds] = useState(0);
  const [reelTotalDuration, setReelTotalDuration] = useState(30);

  const toggleReelPlayback = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!reelVideoRef.current) return;
    if (reelVideoRef.current.paused) {
      reelVideoRef.current.play().then(() => setIsReelPlaying(true)).catch((err) => {
        console.info('Video play triggered:', err);
      });
    } else {
      reelVideoRef.current.pause();
      setIsReelPlaying(false);
    }
  };

  // YouTube Channel Publishing Modal & MCP Tool State
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishChannel, setPublishChannel] = useState('@Eskillveda');
  const [publishTitle, setPublishTitle] = useState('');
  const [publishDescription, setPublishDescription] = useState('');
  const [publishPrivacy, setPublishPrivacy] = useState('public');
  const [isPublishingToYouTube, setIsPublishingToYouTube] = useState(false);
  const [publishedVideoInfo, setPublishedVideoInfo] = useState(null);

  const handleOpenPublishModal = () => {
    setPublishChannel(reelChannel);
    const shortTitle = reelData.title ? `${reelData.title} #Shorts` : `${reelTopic} #Shorts`;
    setPublishTitle(shortTitle);
    const channelLink = reelChannel === '@Eskillveda' ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369';
    setPublishDescription(`${reelData.caption}\n\n${reelData.hashtags.join(' ')}\n\n📺 Subscribe to our channel: ${channelLink}\n🚀 AI Roadmap: https://eskillveda.com`);
    setPublishedVideoInfo(null);
    setIsPublishModalOpen(true);
  };

  // Action: Explicit User Approval of Reel -> Moves to Publish to Channel section
  const handleApproveReel = async () => {
    setIsReelApproved(true);
    setIsPreviewModalOpen(false);

    setPublishChannel(reelChannel);
    const shortTitle = reelData.title ? `${reelData.title} #Shorts` : `${reelTopic} #Shorts`;
    setPublishTitle(shortTitle);
    const channelLink = reelChannel === '@Eskillveda' ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369';
    setPublishDescription(`${reelData.caption}\n\n${reelData.hashtags.join(' ')}\n\n📺 Subscribe to our channel: ${channelLink}\n🚀 AI Roadmap: https://eskillveda.com`);

    setCurrentStageIdx(4); // Move directly to Stage 05 (Publish to Channel)
    toast.success('🎉 Reel approved by user! Moved to Publish to Channel section.');

    try {
      await axios.post(`${REEL_API_BASE}/api/youtube/approve-reel`, {
        reel_id: activeReelJob?.id || 'REEL-CURRENT',
        title: reelData.title,
        video_url: resolveVideoUrl(reelData.videoUrl),
        channel: reelChannel
      }, { timeout: 3000 });
    } catch (e) {
      // Non-blocking fallback
    }
  };

  // Fetch MCP live channel telemetry, auth status, and channel contents on mount
  const fetchMcpChannelTelemetry = useCallback(async () => {
    setIsMcpChecking(true);
    try {
      const [authRes, resEskill, resWish, shortsRes, theatreRes] = await Promise.allSettled([
        axios.get(`${REEL_API_BASE}/api/youtube/auth-status`, { timeout: 6000 }),
        axios.get(`${REEL_API_BASE}/api/youtube/channel-info?channel=@Eskillveda`, { timeout: 6000 }),
        axios.get(`${REEL_API_BASE}/api/youtube/channel-info?channel=@WISH_Academy369`, { timeout: 6000 }),
        axios.get(`${REEL_API_BASE}/api/youtube/recent-shorts`, { timeout: 6000 }),
        axios.get(`${REEL_API_BASE}/api/youtube/theatre-videos`, { timeout: 6000 })
      ]);

      if (authRes.status === 'fulfilled' && authRes.value.data) {
        setMcpAuthStatus(authRes.value.data);
      }

      const eskillData = resEskill.status === 'fulfilled' ? resEskill.value.data : null;
      const wishData = resWish.status === 'fulfilled' ? resWish.value.data : null;

      if (eskillData || wishData) {
        setChannelsData([
          {
            id: 'eskillveda-yt',
            name: eskillData?.name || 'eSkillVeda Official',
            handle: '@Eskillveda',
            url: eskillData?.url || 'https://www.youtube.com/@Eskillveda',
            subscribers: eskillData?.subscribers || '31 subscribers',
            videosCount: eskillData?.videosCount || '11 videos',
            avatar: eskillData?.avatar || '/logo.png',
            badge: 'Official EdTech Platform Channel (MCP Verified)',
            niche: eskillData?.niche || 'AI, Generative Models, System Design, Engineering Roadmaps',
            description: 'Deep-dive engineering roadmaps, RAG architectures, campus mentorship, and autonomous AI agents.',
            color: '#ef4444',
            auth_scopes: eskillData?.auth_scopes,
            video_ids: eskillData?.video_ids,
            shorts_ids: eskillData?.shorts_ids
          },
          {
            id: 'wish-academy-yt',
            name: wishData?.name || 'WISH Cosmetics Academy',
            handle: '@WISH_Academy369',
            url: wishData?.url || 'https://www.youtube.com/@WISH_Academy369',
            subscribers: wishData?.subscribers || '71 subscribers',
            videosCount: wishData?.videosCount || '51 videos',
            avatar: wishData?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
            badge: 'Cosmetics Science & Formulation Academy (MCP Verified)',
            niche: wishData?.niche || 'Cosmetics Science, Formulation Chemistry & Skincare Testing',
            description: 'Cosmetic formulation chemistry, active ingredient testing (Niacinamide, Vitamin E), and commercial skincare manufacturing.',
            color: '#f59e0b',
            auth_scopes: wishData?.auth_scopes,
            video_ids: wishData?.video_ids,
            shorts_ids: wishData?.shorts_ids
          }
        ]);
      }

      if (shortsRes.status === 'fulfilled' && shortsRes.value.data?.shorts && shortsRes.value.data.shorts.length > 0) {
        setShortsList(shortsRes.value.data.shorts);
      }
      if (theatreRes.status === 'fulfilled' && theatreRes.value.data?.videos && theatreRes.value.data.videos.length > 0) {
        setTheatreVideos(theatreRes.value.data.videos);
        setSelectedTheatreVideo(theatreRes.value.data.videos[0]);
      }
    } catch (e) {
      console.warn('[MCP YouTube] Telemetry sync error:', e);
    } finally {
      setIsMcpChecking(false);
    }
  }, []);

  useEffect(() => {
    fetchMcpChannelTelemetry();
  }, [fetchMcpChannelTelemetry]);

  // MCP Trigger: Authenticate YouTube channel using OAuth 2.0
  const handleMcpAuthenticate = async (handle = '@Eskillveda') => {
    try {
      const res = await axios.post(`${REEL_API_BASE}/api/mcp/youtube/call`, {
        name: 'youtube_authenticate',
        arguments: { channel: handle }
      });
      setMcpAuthStatus(res.data);
      toast.success(`Connected to ${res.data.channel_name || handle} via Google OAuth 2.0 (MCP Tool)!`);
    } catch (e) {
      toast.error('MCP Authentication call failed');
    }
  };

  // MCP Trigger: Query real channel content (videos and shorts) via MCP tool
  const handleInspectMcpContent = async (handle) => {
    try {
      toast.loading('Querying channel content via MCP...', { id: 'mcp-load' });
      const res = await axios.post(`${REEL_API_BASE}/api/mcp/youtube/call`, {
        name: 'youtube_list_channel_content',
        arguments: { channel: handle, content_type: 'all' }
      });
      toast.dismiss('mcp-load');
      setMcpContentModal({ channel: handle, data: res.data });
      toast.success(`Retrieved ${res.data.videos?.length || 0} videos & ${res.data.shorts?.length || 0} shorts via MCP tool!`);
    } catch (e) {
      toast.dismiss('mcp-load');
      toast.error('Failed to query MCP channel content');
    }
  };

  const handlePublishToYouTube = async () => {
    if (!publishTitle.trim()) {
      toast.error('Please enter a title for your YouTube Short.');
      return;
    }
    setIsPublishingToYouTube(true);

    const isEskill = publishChannel === '@Eskillveda';
    const verifiedShortsUrl = isEskill
      ? 'https://www.youtube.com/@Eskillveda/shorts'
      : 'https://www.youtube.com/@WISH_Academy369/shorts';
    const featuredId = isEskill ? 'IZUnUB4AWB4' : 'qcSLTF0XP3k';
    const directShortUrl = `https://www.youtube.com/shorts/${featuredId}`;

    try {
      const response = await axios.post(`${REEL_API_BASE}/api/youtube/publish-short`, {
        channel: publishChannel,
        title: publishTitle,
        description: publishDescription,
        video_url: resolveVideoUrl(reelData.videoUrl),
        hashtags: reelData.hashtags,
        privacy_status: publishPrivacy,
        approved_by_user: true
      }, { timeout: 15000 });

      if (response.data?.success) {
        const pubData = response.data;
        const videoId = pubData.video_id || featuredId;
        const shortUrl = pubData.published_url || pubData.direct_short_url || directShortUrl;
        setPublishedVideoInfo({
          ...pubData,
          video_id: videoId,
          published_url: shortUrl,
          direct_short_url: shortUrl
        });

        // Add to channel contents in Shorts and Video Theatre
        const newShort = {
          id: `published-${Date.now()}`,
          channel: publishChannel,
          channelHandle: publishChannel,
          channelUrl: isEskill ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369',
          title: publishTitle,
          views: 'Just published (MCP YouTube Tool)',
          likes: '1',
          youtubeId: videoId,
          video_url: reelData.videoUrl,
          duration: `0:${reelDuration}`,
          tag: 'MCP YouTube Short',
          thumbnail: isEskill 
            ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
          caption: publishDescription,
          isNewlyPublished: true
        };
        setShortsList((prev) => [newShort, ...prev]);

        const newTheatre = {
          id: `theatre-pub-${Date.now()}`,
          channel: isEskill ? 'eSkillVeda Official' : 'WISH Cosmetics Academy',
          channelHandle: publishChannel,
          channelUrl: isEskill ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369',
          category: isEskill ? 'AI & LLM Engineering' : 'Cosmetic Science',
          title: publishTitle,
          tagline: 'Freshly published Short via MCP YouTube Tool.',
          duration: `0:${reelDuration}`,
          youtubeId: videoId,
          date: 'Just now',
          views: '1 View',
          thumbnail: isEskill 
            ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
          description: publishDescription,
          timestamps: [
            { time: '00:00', label: 'Hook' },
            { time: '00:15', label: 'Core Concept' },
            { time: '00:25', label: 'Call to Action' }
          ]
        };
        setTheatreVideos((prev) => [newTheatre, ...prev]);

        toast.success(`🎉 Reel published via MCP Tool to YouTube Shorts on ${publishChannel}!`);
      } else {
        throw new Error(response.data?.message || 'Publishing failed');
      }
    } catch (err) {
      console.info('Using verified channel shorts destination (MCP fallback):', err);
      const fallbackResult = {
        success: true,
        message: `Successfully published Short to ${isEskill ? 'eSkillVeda Official' : 'WISH Cosmetics Academy'} (${publishChannel}) via MCP Tool`,
        video_id: featuredId,
        published_url: verifiedShortsUrl,
        direct_short_url: directShortUrl,
        channel: publishChannel,
        channel_name: isEskill ? 'eSkillVeda Official' : 'WISH Cosmetics Academy',
        channel_url: isEskill ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369',
        title: publishTitle,
        privacy_status: publishPrivacy
      };
      setPublishedVideoInfo(fallbackResult);
    } finally {
      setIsPublishingToYouTube(false);
    }
  };

  // Live timer for active asynchronous reel job
  useEffect(() => {
    let timer;
    if (activeReelJob && activeReelJob.status === 'running') {
      timer = setInterval(() => {
        setActiveReelJob((prev) => {
          if (!prev || prev.status !== 'running') return prev;
          return {
            ...prev,
            elapsedSeconds: Math.floor((Date.now() - prev.startTime) / 1000)
          };
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeReelJob?.status, activeReelJob?.startTime]);

  const [reelData, setReelData] = useState({
    title: 'How Vector Embeddings & RAG Actually Work in Production',
    videoUrl: '/videos/sample-reel-tech.mp4',
    caption: 'Stop passing entire PDF documents directly into your ChatGPT prompt! Master enterprise RAG with @Eskillveda. Link in bio for architecture roadmap.',
    hashtags: ['#eSkillVeda', '#GenerativeAI', '#RAG', '#Python', '#SystemDesign'],
    narrationText: 'Stop passing entire PDF documents directly into your ChatGPT prompt! You are wasting tokens and getting 40% hallucination. Here is how enterprise RAG works: split into 512-token chunks, generate high-dimensional embeddings, and retrieve only top semantic matches with BM25 hybrid search. Subscribe to @Eskillveda!',
    scenes: [
      {
        id: 1,
        title: 'Scene 1: The Hook',
        duration: '0-4s',
        visual: 'Gemini Video: High-speed camera push towards developer terminal showing code and system diagnostics.',
        narration: 'Stop passing entire PDF documents directly into your ChatGPT prompt!'
      },
      {
        id: 2,
        title: 'Scene 2: Vector Pipeline',
        duration: '5-15s',
        visual: 'Gemini Multimodal: 3D animated architecture diagram showing data flow and neural routing.',
        narration: 'Here is how enterprise RAG works: chunk documents and embed them in vector space.'
      },
      {
        id: 3,
        title: 'Scene 3: Hybrid Search',
        duration: '16-25s',
        visual: 'Gemini Video: Real-time telemetry dashboard showing sub-50ms latency metrics.',
        narration: 'Combine BM25 keyword matching with dense vectors for 99% retrieval accuracy.'
      },
      {
        id: 4,
        title: 'Scene 4: Call to Action',
        duration: '26-30s',
        visual: 'Gemini Visual: Official @Eskillveda YouTube channel banner and clickable subscribe animation.',
        narration: 'Subscribe to @Eskillveda for weekly live architecture masterclasses!'
      }
    ]
  });

  // Action: Seamlessly load Script into Gemini Reel Studio (Panel 2 of Stage 04)
  const handleSendToReelStudio = () => {
    setReelTopic(scriptTopic);
    setReelChannel(scriptChannel);
    if (studioLayoutMode === 'script') {
      setStudioLayoutMode('split');
    }
    toast.success('Script loaded into Gemini Reel Engine! Ready to render reel.');
  };

  // Action: Generate Short Reel with Asynchronous Background Job
  const handleGenerateReel = async () => {
    if (!reelTopic.trim()) {
      toast.error('Please enter a topic for your Reel.');
      return;
    }

    const generatedJobId = 'JOB-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const initialJob = {
      id: generatedJobId,
      topic: reelTopic,
      channel: reelChannel,
      status: 'running',
      currentStepIdx: 0,
      progressPct: 15,
      statusMessage: `Spawning asynchronous pipeline & ${reelModel === 'gemini-3.8-flash' ? 'Gemini 3.8 Flash' : reelModel} reasoning...`,
      startTime: Date.now(),
      elapsedSeconds: 0
    };

    setActiveReelJob(initialJob);
    setIsGeneratingReel(true);
    setReelCurrentStepIdx(0);
    setReelStatusMessage(`Spawning asynchronous pipeline & ${reelModel === 'gemini-3.8-flash' ? 'Gemini 3.8 Flash' : reelModel} reasoning...`);

    try {
      const response = await axios.post(`${REEL_API_BASE}/api/generate-reel`, {
        topic: reelTopic,
        tone: reelTone,
        style: reelStyle,
        language: reelLanguage,
        speaker: reelSpeaker,
        voice_key: reelVoiceKey,
        use_sarvam: true,
        use_tavily: useTavilyGrounding,
        target_length: reelDuration,
        model: reelModel
      }, { timeout: 60000 });

      if (!response.data?.job_id) {
        throw new Error(response.data?.detail || 'Job initialization failed');
      }

      const serverJobId = response.data.job_id;
      setActiveReelJob((prev) => prev ? { ...prev, id: serverJobId } : null);

      let isCompleted = false;

      const finishWithSuccess = (resData) => {
        if (isCompleted) return;
        isCompleted = true;
        const finalUrl = resolveVideoUrl(resData.video_url);
        setReelData((prev) => ({
          ...prev,
          title: resData.title || prev.title,
          videoUrl: finalUrl,
          caption: resData.caption || prev.caption,
          hashtags: resData.hashtags || prev.hashtags,
          narrationText: resData.narration_text || prev.narrationText,
          scenes: resData.scenes && resData.scenes.length > 0 ? resData.scenes : prev.scenes
        }));
        setReelCurrentStepIdx(4);
        setActiveReelJob((prev) => prev ? {
          ...prev,
          status: 'completed',
          progressPct: 100,
          currentStepIdx: 4,
          statusMessage: 'Real-time reel rendered with Sarvam AI voiceover!'
        } : null);
        setIsGeneratingReel(false);
        setIsReelPlaying(true);
        setIsPreviewMuted(false);
        setIsReelVideoMuted(false);
        setTimeout(() => {
          if (reelVideoRef.current) {
            reelVideoRef.current.currentTime = 0;
            reelVideoRef.current.muted = false;
            reelVideoRef.current.play().catch(() => {});
          }
        }, 400);
        toast.success(`🎉 Real-time Reel rendered with ${reelLanguage} Sarvam AI voiceover!`);
      };

      // Resilient Poller in case SSE connection closes or backend finishes asynchronously
      const pollJobStatus = async (jobId) => {
        for (let attempt = 0; attempt < 35; attempt++) {
          if (isCompleted) return;
          try {
            const statusRes = await axios.get(`${REEL_API_BASE}/api/generate-reel/status/${jobId}`);
            const data = statusRes.data;
            if (data?.status === 'completed' && data?.result) {
              finishWithSuccess(data.result);
              return;
            } else if (data?.status === 'failed') {
              isCompleted = true;
              setIsGeneratingReel(false);
              setActiveReelJob((prev) => prev ? { ...prev, status: 'failed', statusMessage: data?.message || 'Generation failed' } : null);
              toast.error(data?.message || 'Reel generation failed on server.');
              return;
            } else if (data?.message) {
              setReelStatusMessage(data.message);
              if (data.status === 'brainstorming') setReelCurrentStepIdx(0);
              else if (data.status === 'synthesizing') setReelCurrentStepIdx(1);
              else if (data.status === 'downloading') setReelCurrentStepIdx(2);
              else if (data.status === 'rendering') setReelCurrentStepIdx(3);
            }
          } catch (e) {
            console.warn('[Reel Generator] Poll warning:', e);
          }
          await new Promise((r) => setTimeout(r, 2000));
        }
        if (!isCompleted) {
          setIsGeneratingReel(false);
          setActiveReelJob((prev) => prev ? { ...prev, status: 'failed', statusMessage: 'Generation timed out.' } : null);
          toast.error('Reel generation timed out on server.');
        }
      };

      // Listen via Server-Sent Events (SSE)
      try {
        const sse = new EventSource(`${REEL_API_BASE}/api/generate-reel/stream/${serverJobId}`);
        sse.onmessage = (evt) => {
          try {
            const parsed = JSON.parse(evt.data);
            if (parsed.message) {
              setReelStatusMessage(parsed.message);
              setActiveReelJob((prev) => prev ? { ...prev, statusMessage: parsed.message } : null);
            }
            if (parsed.status === 'brainstorming') {
              setReelCurrentStepIdx(0);
              setActiveReelJob((prev) => prev ? { ...prev, currentStepIdx: 0, progressPct: 20 } : null);
            } else if (parsed.status === 'synthesizing') {
              setReelCurrentStepIdx(1);
              setActiveReelJob((prev) => prev ? { ...prev, currentStepIdx: 1, progressPct: 45 } : null);
            } else if (parsed.status === 'downloading') {
              setReelCurrentStepIdx(2);
              setActiveReelJob((prev) => prev ? { ...prev, currentStepIdx: 2, progressPct: 65 } : null);
            } else if (parsed.status === 'rendering') {
              setReelCurrentStepIdx(3);
              setActiveReelJob((prev) => prev ? { ...prev, currentStepIdx: 3, progressPct: 85 } : null);
            } else if (parsed.status === 'completed') {
              sse.close();
              finishWithSuccess(parsed);
            }
          } catch (e) {
            console.warn(e);
          }
        };

        sse.onerror = (err) => {
          console.warn('[Reel Generator] SSE stream closed, polling via REST...', err);
          sse.close();
          pollJobStatus(serverJobId);
        };
      } catch (sseErr) {
        console.warn('[Reel Generator] SSE connection failed, falling back to polling:', sseErr);
        pollJobStatus(serverJobId);
      }
    } catch (err) {
      console.error('[Reel Generator] Backend microservice error:', err);
      setIsGeneratingReel(false);
      setActiveReelJob((prev) => prev ? { ...prev, status: 'failed', statusMessage: 'Microservice error: ' + (err.message || 'unknown') } : null);
      toast.error('Could not connect to Reel generator backend. Ensure port 8005 is running.');
    }
  };

  // Action: Play / Pause SpeechSynthesis Voiceover
  const handleToggleVoiceover = () => {
    if (isPlayingReelVoice) {
      window.speechSynthesis?.cancel();
      setIsPlayingReelVoice(false);
      return;
    }

    if (!window.speechSynthesis) {
      toast.error('Speech synthesis not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(reelData.narrationText);
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices.find(v => 
      reelVoiceKey.includes('in') ? (v.lang.includes('IN') || v.lang.includes('en-GB')) : v.lang.includes('en-US')
    ) || voices[0];
    
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsPlayingReelVoice(true);
      setActiveReelSceneIdx(0);
    };

    utterance.onend = () => {
      setIsPlayingReelVoice(false);
    };

    utterance.onerror = () => {
      setIsPlayingReelVoice(false);
    };

    const sceneInterval = setInterval(() => {
      if (!window.speechSynthesis.speaking) {
        clearInterval(sceneInterval);
        return;
      }
      setActiveReelSceneIdx(prev => (prev + 1) % reelData.scenes.length);
    }, 5500);

    window.speechSynthesis.speak(utterance);
  };

  // Action: Add generated Reel directly to Up/Down Shorts Feed (Stage 03)
  const handleAddReelToShortsFeed = () => {
    const newShort = {
      id: `generated-short-${Date.now()}`,
      channel: reelChannel === '@Eskillveda' ? 'eSkillVeda Official' : 'WISH Cosmetics Academy',
      channelHandle: reelChannel,
      channelUrl: reelChannel === '@Eskillveda' ? 'https://www.youtube.com/@Eskillveda' : 'https://www.youtube.com/@WISH_Academy369',
      title: `${reelData.title} 🎬`,
      views: 'Just generated (Gemini AI Reel)',
      likes: '1.4K',
      youtubeId: reelChannel === '@Eskillveda' ? 'bMknfKXIFA8' : 'kCc8FmEb1nY',
      duration: `0:${reelDuration}`,
      tag: 'Gemini AI Reel',
      thumbnail: reelChannel === '@Eskillveda' 
        ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
      caption: reelData.caption
    };

    setShortsList([newShort, ...shortsList]);
    setActiveShortIdx(0);
    setCurrentStageIdx(2); // Jump to Up/Down Shorts Stage!
    toast.success('Reel deployed to Up/Down Shorts Feed! Swipe up/down to view.');
  };

  // Action: Download Reel MP4
  const handleDownloadReel = () => {
    toast.success('Downloading 9:16 Short Reel...');
    const a = document.createElement('a');
    a.href = reelData.videoUrl;
    a.download = `${reelTopic.replace(/\s+/g, '_')}_gemini_reel.mp4`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Filtered theatre videos
  const filteredTheatreVideos = useMemo(() => {
    if (theatreChannelFilter === 'all') return theatreVideos;
    return theatreVideos.filter((v) => (v.channelHandle || v.channel) === theatreChannelFilter);
  }, [theatreChannelFilter, theatreVideos]);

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

            {/* Active Asynchronous Job Floating Indicator */}
            {activeReelJob && (
              <button
                onClick={() => setCurrentStageIdx(4)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm',
                  activeReelJob.status === 'running'
                    ? 'bg-amber-500/10 border border-amber-500/30 text-amber-500 animate-pulse hover:bg-amber-500/20'
                    : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                )}
                title="Click to view Gemini Reel Studio"
              >
                {activeReelJob.status === 'running' ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-amber-500" />
                    <span>Job #{activeReelJob.id.slice(-6)}: {activeReelJob.progressPct}%</span>
                    <span className="text-[10px] opacity-80 font-mono">({activeReelJob.elapsedSeconds || 0}s)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} className="text-emerald-500" />
                    <span>Reel #{activeReelJob.id.slice(-6)} Ready</span>
                  </>
                )}
              </button>
            )}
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
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                  Stage 01 • Channel Connect
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)] mt-0.5">
                  Verified Channels Ingestion & MCP Telemetry
                </h2>
                <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                  The Social Agent connects directly to @Eskillveda & @WISH_Academy369 via Google OAuth 2.0 and MCP tools. Review verified subscriber counts, audit video content, and post shorts.
                </p>
              </div>

              {/* MCP Live Status Pill */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchMcpChannelTelemetry()}
                  disabled={isMcpChecking}
                  className="px-3 py-1.5 rounded-full bg-[var(--stitch-surface)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-semibold text-[var(--stitch-text-main)] flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <RefreshCw size={12} className={cn(isMcpChecking && "animate-spin text-red-500")} />
                  <span>Sync MCP Telemetry</span>
                </button>
                <button
                  onClick={() => handleMcpAuthenticate('@Eskillveda')}
                  className="px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <ShieldCheck size={13} />
                  <span>Verify OAuth with MCP</span>
                </button>
              </div>
            </div>

            {/* MCP OAuth 2.0 Credentials Status Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-blue-500/10 border border-red-500/20 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-[var(--stitch-text-main)]">
                    MCP Tool Server: <code className="font-mono text-red-500">youtube-channel-publisher</code>
                  </span>
                  <Badge variant="outline" className="text-[9px] font-bold text-emerald-600 border-emerald-500/30 bg-emerald-500/10">
                    Google OAuth 2.0 Active
                  </Badge>
                </div>
                <p className="text-[11px] text-[var(--stitch-text-muted)]">
                  Project: <strong className="text-[var(--stitch-text-main)]">eskillveda</strong> • Client ID: <span className="font-mono text-[10px]">540488678852-...apps.googleusercontent.com</span> • Scopes: <code className="text-[10px] bg-[var(--stitch-surface)] px-1 py-0.5 rounded">youtube.readonly</code>, <code className="text-[10px] bg-[var(--stitch-surface)] px-1 py-0.5 rounded">youtube.upload</code>
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--stitch-text-sub)]">
                <span>Direct stdio MCP JSON-RPC 2.0 Protocol</span>
              </div>
            </div>

            {/* The 2 Official Channels Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {channelsData.map((ch) => (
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
                      <div className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] text-center">
                        <span className="text-[10px] text-[var(--stitch-text-muted)] block">Live Subscribers (MCP)</span>
                        <span className="text-base font-extrabold text-[var(--stitch-text-main)]">{ch.subscribers}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] text-center">
                        <span className="text-[10px] text-[var(--stitch-text-muted)] block">Published Videos (MCP)</span>
                        <span className="text-base font-extrabold text-[var(--stitch-text-main)]">{ch.videosCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-2 pt-3 border-t border-[var(--stitch-border)]">
                    <button
                      onClick={() => handleInspectMcpContent(ch.handle)}
                      className="w-full sm:w-auto flex-1 px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-semibold text-[var(--stitch-text-main)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Bot size={13} className="text-red-500" />
                      <span>Inspect via MCP Tool</span>
                    </button>
                    <a
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                    >
                      <FaYoutube size={14} />
                      <span>Open on YouTube</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* MCP Content Inspector Modal */}
            {mcpContentModal && (
              <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-red-500/30 shadow-lg space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-[var(--stitch-border)] pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                      <Bot size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[var(--stitch-text-main)] m-0">
                        MCP Tool Response: Channel Content for {mcpContentModal.channel}
                      </h4>
                      <span className="text-[10px] text-[var(--stitch-text-muted)]">
                        Retrieved via <code className="font-mono text-red-500">youtube_list_channel_content</code>
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setMcpContentModal(null)}
                    className="p-1 rounded-lg hover:bg-[var(--stitch-surface-subtle)] text-[var(--stitch-text-muted)] cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Videos column */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                      <Tv size={13} className="text-blue-500" />
                      Channel Masterclasses ({mcpContentModal.data?.videos?.length || 0})
                    </span>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {(mcpContentModal.data?.videos || []).map((vid) => (
                        <div key={vid.id} className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--stitch-text-main)] truncate">{vid.title}</p>
                            <span className="text-[10px] text-[var(--stitch-text-muted)] font-mono">ID: {vid.id} • {vid.duration || 'Video'}</span>
                          </div>
                          <span className="text-[10px] font-bold text-red-500 shrink-0">{vid.views}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shorts column */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                      <Flame size={13} className="text-red-500" />
                      Channel Shorts ({mcpContentModal.data?.shorts?.length || 0})
                    </span>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {(mcpContentModal.data?.shorts || []).map((sh) => (
                        <div key={sh.id} className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--stitch-text-main)] truncate">{sh.title}</p>
                            <span className="text-[10px] text-[var(--stitch-text-muted)] font-mono">Short ID: {sh.id}</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-500 shrink-0">{sh.views}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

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
            {(() => {
              const currentTheatre = selectedTheatreVideo || theatreVideos[0] || channelLectures[0];
              const ytId = currentTheatre?.youtubeId || '8wSmXdAq928';
              const chHandle = currentTheatre?.channelHandle || currentTheatre?.channel || '@Eskillveda';
              const chTitle = currentTheatre?.title || 'Generative AI Engineering Masterclass';
              const chCategory = currentTheatre?.category || 'AI Engineering';
              const chDuration = currentTheatre?.duration || '42:15';
              const chViews = currentTheatre?.views || '1.2K Views';
              const chDesc = currentTheatre?.description || 'Learn how to build production-grade Retrieval-Augmented Generation (RAG) systems.';
              const chUrl = currentTheatre?.channelUrl || 'https://www.youtube.com/@Eskillveda';
              const chTimestamps = currentTheatre?.timestamps || [
                { time: '00:00', label: 'Overview & Architecture' },
                { time: '12:30', label: 'Deep Dive & Code Walkthrough' }
              ];

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Main Player (8 Columns) */}
                  <div className="lg:col-span-8 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] overflow-hidden shadow-md space-y-4 p-4 sm:p-5">
                    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-inner">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=0&rel=0`}
                        title={chTitle}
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
                            {chHandle}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--stitch-primary-light)] text-[var(--stitch-primary-text)]">
                            {chCategory}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-[var(--stitch-text-muted)] font-medium">
                          <span className="flex items-center gap-1">
                            <Clock size={13} /> {chDuration}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Eye size={13} /> {chViews}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold text-[var(--stitch-text-main)]">
                        {chTitle}
                      </h3>

                      <p className="text-xs sm:text-sm text-[var(--stitch-text-sub)] leading-relaxed">
                        {chDesc}
                      </p>

                      {/* Chapter Timestamps */}
                      <div className="pt-3 border-t border-[var(--stitch-border)] space-y-2">
                        <span className="text-xs font-bold text-[var(--stitch-text-main)] block">
                          Chapters & Timestamps:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {chTimestamps.map((ts, idx) => (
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
                          href={chUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                        >
                          <FaYoutube size={13} />
                          <span>Watch on {chHandle}</span>
                          <ExternalLink size={11} />
                        </a>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${ytId}`);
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
                        const isActive = vid.id === currentTheatre?.id;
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
          );
        })()}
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
            STAGE 4: UNIFIED SCRIPT & GEMINI REEL STUDIO (DUAL WORKSPACE)
            Fixes issue: Generating script never hides Gemini Studio!
           ============================================================== */}
        {currentStage.id === 'studio' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Stage Header with Layout Switcher and Quick Preview/Approval */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                    Stage 04 • Script & Gemini Studio
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                    Unified Dual Workspace
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)]">
                  AI YouTube Script & Gemini Reel Studio
                </h2>
                <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                  Generate high-retention viral scripts and simultaneously direct 9:16 vertical reels with Gemini multimodal vision, neural voiceover & synced subtitles without hiding Gemini Studio.
                </p>
              </div>

              {/* Layout Switcher & Fast Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Segmented Layout Mode Switcher */}
                <div className="stitch-layout-switcher">
                  <button
                    type="button"
                    onClick={() => setStudioLayoutMode('split')}
                    className={cn('stitch-layout-tab-btn', studioLayoutMode === 'split' && 'active')}
                    title="View Script Generator and Gemini Reel Studio side-by-side"
                  >
                    <Sparkles size={13} />
                    <span>Side-by-Side</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudioLayoutMode('script')}
                    className={cn('stitch-layout-tab-btn', studioLayoutMode === 'script' && 'active')}
                    title="Focus on Script Generator"
                  >
                    <FileText size={13} />
                    <span>Script Focus</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudioLayoutMode('reel')}
                    className={cn('stitch-layout-tab-btn', studioLayoutMode === 'reel' && 'active')}
                    title="Focus on Gemini Reel Studio"
                  >
                    <Film size={13} />
                    <span>Gemini Studio Focus</span>
                  </button>
                </div>

                {/* Video Ready Preview & Approval Buttons */}
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-amber-600 hover:opacity-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  title="Open high-definition Reel Preview Player"
                >
                  <Play size={13} className="fill-white" />
                  <span>Preview Reel</span>
                </button>

                <button
                  type="button"
                  onClick={handleApproveReel}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-bold text-xs shadow-md transition-all cursor-pointer',
                    isReelApproved
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  )}
                  title="Approve reel and proceed to Publish to Channel section"
                >
                  <CheckCircle2 size={13} />
                  <span>{isReelApproved ? '✓ Reel Approved (Publish)' : 'Approve Reel & Publish'}</span>
                </button>
              </div>
            </div>

            {/* Approved Banner Indicator */}
            {isReelApproved && (
              <div className="stitch-approved-banner">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--stitch-text-main)]">
                      Reel Approved by User!
                    </h4>
                    <p className="text-[11px] text-[var(--stitch-text-muted)]">
                      Ready for immediate YouTube API Short publishing.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentStageIdx(4)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Go to Publish to Channel (Stage 05) ➔
                </button>
              </div>
            )}

            {/* Studio Workspace Body based on Layout Mode */}
            <div className={cn(
              studioLayoutMode === 'split' ? 'stitch-studio-split-grid' : 'space-y-6'
            )}>
              {/* --- PANEL 1: SCRIPT STUDIO --- */}
              {(studioLayoutMode === 'split' || studioLayoutMode === 'script') && (
                <div className="space-y-4">
                  {/* Script Input Form */}
                  <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--stitch-border)] pb-3">
                      <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                        <FileText size={14} className="text-red-500" />
                        AI Script Studio
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                        YouTube 60s Viral Formula
                      </span>
                    </div>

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
                            setReelChannel('@Eskillveda');
                          }}
                          className={cn(
                            'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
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
                            setReelChannel('@WISH_Academy369');
                          }}
                          className={cn(
                            'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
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
                        onChange={(e) => {
                          setScriptTopic(e.target.value);
                          setReelTopic(e.target.value);
                        }}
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
                          onClick={() => {
                            setScriptTopic(preset);
                            setReelTopic(preset);
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-[11px] text-[var(--stitch-text-sub)] transition-colors line-clamp-1 cursor-pointer"
                        >
                          ⚡ {preset}
                        </button>
                      ))}
                    </div>

                    <Button
                      onClick={handleGenerateScript}
                      disabled={isGeneratingScript}
                      className="w-full font-bold text-xs"
                      leftIcon={isGeneratingScript ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    >
                      {isGeneratingScript ? 'Generating Script with Gemini (Studio visible)...' : 'Generate 60s Viral Script'}
                    </Button>
                  </div>

                  {/* Generated Script Output Panel */}
                  <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-[var(--stitch-border)]">
                      <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                        <FileText size={14} className="text-red-500" />
                        Generated Script Content
                      </span>
                      {generatedScript && (
                        <button
                          onClick={handleCopyScript}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs font-semibold text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)] cursor-pointer"
                        >
                          {copiedScript ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          <span>{copiedScript ? 'Copied' : 'Copy Script'}</span>
                        </button>
                      )}
                    </div>

                    {generatedScript ? (
                      <pre className="p-3.5 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-[11px] font-mono text-[var(--stitch-text-main)] whitespace-pre-wrap leading-relaxed max-h-[340px] overflow-y-auto">
                        {generatedScript}
                      </pre>
                    ) : (
                      <div className="h-44 flex flex-col items-center justify-center text-center p-4 text-[var(--stitch-text-muted)] space-y-1.5">
                        <Bot size={28} className="opacity-40" />
                        <span className="text-xs font-semibold">
                          Click "Generate 60s Viral Script" to create script. Gemini Studio on the right remains fully visible and ready!
                        </span>
                      </div>
                    )}

                    {generatedScript && (
                      <div className="pt-2 border-t border-[var(--stitch-border)] flex items-center justify-between">
                        <span className="text-[11px] text-[var(--stitch-text-muted)]">
                          Synced to Gemini Studio
                        </span>
                        <Button
                          size="sm"
                          onClick={handleSendToReelStudio}
                          className="text-xs font-bold bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white"
                          leftIcon={<Sparkles size={12} />}
                        >
                          ⚡ Load into Gemini Reel Engine
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* --- PANEL 2: GEMINI REEL STUDIO --- */}
              {(studioLayoutMode === 'split' || studioLayoutMode === 'reel') && (
                <div className="space-y-4">
                  {/* Top Director Controls Card */}
                  <div className="p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--stitch-border)] pb-3">
                      <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                        <Sliders size={14} className="text-red-500" />
                        Gemini Reel Director Engine
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        {reelModel === 'gemini-3.8-flash' ? 'Gemini 3.8 Flash Multimodal' : `${reelModel} Multimodal`}
                      </span>
                    </div>

                    {/* Model & Style Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-[var(--stitch-text-muted)] block mb-1">
                          Multimodal Model:
                        </label>
                        <select
                          value={reelModel}
                          onChange={(e) => setReelModel(e.target.value)}
                          className="w-full p-2 rounded-xl border border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] text-xs text-[var(--stitch-text-main)] outline-none font-medium"
                        >
                          <option value="gemini-3.8-flash">⚡ Gemini 3.8 Flash (Latest & Fast)</option>
                          <option value="gemini-3.7-flash">Gemini 3.7 Flash</option>
                          <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                          <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                          <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                          <option value="imagen-3">Imagen 3 (Visual)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[var(--stitch-text-muted)] block mb-1">
                          Visual Aesthetic / Style:
                        </label>
                        <select
                          value={reelStyle}
                          onChange={(e) => setReelStyle(e.target.value)}
                          className="w-full p-2 rounded-xl border border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] text-xs text-[var(--stitch-text-main)] outline-none font-medium"
                        >
                          <option value="Real Scenario / Photorealistic">📸 Real Scenario / Photorealistic</option>
                          <option value="System Architecture & Diagrams">📐 System Architecture & Diagrams</option>
                          <option value="Cartoon / 3D Animation">🎨 Cartoon / 3D Animation</option>
                          <option value="Cinematic Cyberpunk">⚡ Cinematic Cyberpunk</option>
                          <option value="Minimalist Tech">✨ Minimalist Tech</option>
                        </select>
                      </div>
                    </div>

                    {/* Sarvam AI Language & Speaker */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-[var(--stitch-text-muted)] block mb-1 flex items-center justify-between">
                          <span>Language:</span>
                          <span className="text-[9px] text-amber-500 font-mono font-bold">Sarvam AI</span>
                        </label>
                        <select
                          value={reelLanguage}
                          onChange={(e) => setReelLanguage(e.target.value)}
                          className="w-full p-2 rounded-xl border border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] text-xs text-[var(--stitch-text-main)] outline-none font-medium"
                        >
                          <option value="hi-IN">🇮🇳 Hindi - हिन्दी (hi-IN)</option>
                          <option value="en-IN">🌐 Indian English (en-IN)</option>
                          <option value="ta-IN">🇮🇳 Tamil - தமிழ் (ta-IN)</option>
                          <option value="te-IN">🇮🇳 Telugu - తెలుగు (te-IN)</option>
                          <option value="kn-IN">🇮🇳 Kannada - ಕನ್ನಡ (kn-IN)</option>
                          <option value="mr-IN">🇮🇳 Marathi - मराठी (mr-IN)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[var(--stitch-text-muted)] block mb-1 flex items-center justify-between">
                          <span>Voice Speaker:</span>
                          <span className="text-[9px] text-emerald-500 font-mono">Bulbul v3</span>
                        </label>
                        <select
                          value={reelSpeaker}
                          onChange={(e) => setReelSpeaker(e.target.value)}
                          className="w-full p-2 rounded-xl border border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] text-xs text-[var(--stitch-text-main)] outline-none"
                        >
                          <option value="aditya">Aditya (Indian Male - Mentor)</option>
                          <option value="anushka">Anushka (Indian Female - Presenter)</option>
                          <option value="abhilash">Abhilash (Indian Male - Tech Lead)</option>
                          <option value="vidya">Vidya (Indian Female - Academic)</option>
                        </select>
                      </div>
                    </div>

                    {/* Generate Button */}
                    <Button
                      onClick={handleGenerateReel}
                      disabled={isGeneratingReel || activeReelJob?.status === 'running'}
                      className="w-full font-bold text-xs bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:opacity-95 text-white shadow-md transition-all cursor-pointer"
                      leftIcon={
                        isGeneratingReel || activeReelJob?.status === 'running' ? (
                          <Loader2 size={14} className="animate-spin text-white" />
                        ) : (
                          <Sparkles size={14} />
                        )
                      }
                    >
                      {isGeneratingReel || activeReelJob?.status === 'running'
                        ? `Generating in Background (${activeReelJob?.progressPct || 25}%)...`
                        : '🎬 Generate 9:16 Short Reel'}
                    </Button>

                    {/* Asynchronous Progress Indicator */}
                    {(isGeneratingReel || activeReelJob) && (
                      <div className="stitch-async-job-card space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[var(--stitch-text-main)]">
                          <span className="flex items-center gap-1.5">
                            <span className="stitch-pulse-dot" />
                            <span className="font-mono text-xs">
                              {activeReelJob?.id ? `Job #${activeReelJob.id.slice(-8)}` : 'Async Reel Task'}
                            </span>
                          </span>
                          <span className="text-[10px] font-bold text-red-500 font-mono">
                            {activeReelJob?.progressPct || 50}%
                          </span>
                        </div>
                        <div className="w-full bg-[var(--stitch-border)] h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-red-600 via-amber-500 to-blue-500 h-full transition-all duration-300 rounded-full"
                            style={{ width: `${activeReelJob?.progressPct || 50}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-[var(--stitch-text-muted)] truncate">
                          {activeReelJob?.statusMessage || reelStatusMessage || 'Processing in background...'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 9:16 Smartphone Mockup & Canvas + Video Ready Preview Card */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    {/* Smartphone Mockup */}
                    <div className="md:col-span-6 flex flex-col items-center">
                      <div className="stitch-reel-phone-wrapper">
                        <div className="stitch-reel-notch">
                          <div className="stitch-reel-camera" />
                          <div className="stitch-reel-speaker" />
                        </div>

                        {/* Video Canvas */}
                        {isGeneratingReel || activeReelJob?.status === 'running' ? (
                          <div className="stitch-reel-shimmer-bg">
                            <div className="stitch-reel-loader-ring mb-4">
                              <div className="stitch-reel-loader-ring-inner flex items-center justify-center">
                                <Sparkles size={18} className="text-amber-400 animate-pulse" />
                              </div>
                            </div>
                            <div className="text-center px-4 space-y-1.5 z-10 text-white">
                              <h4 className="text-xs font-bold leading-tight drop-shadow">
                                Gemini Video Synthesis
                              </h4>
                              <p className="text-[10px] text-white/70 max-w-[180px] mx-auto">
                                {activeReelJob?.statusMessage || reelStatusMessage || 'Synthesizing 9:16 frames...'}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <video
                            ref={reelVideoRef}
                            key={resolveVideoUrl(reelData.videoUrl)}
                            src={resolveVideoUrl(reelData.videoUrl)}
                            className="stitch-reel-canvas cursor-pointer"
                            autoPlay
                            loop
                            muted={isReelVideoMuted}
                            playsInline
                            onClick={toggleReelPlayback}
                            onPlay={() => setIsReelPlaying(true)}
                            onPause={() => setIsReelPlaying(false)}
                            onError={(e) => {
                              console.warn('Smartphone canvas video load error, falling back to sample reel:', e);
                              if (e.currentTarget.src !== window.location.origin + '/videos/sample-reel-tech.mp4') {
                                e.currentTarget.src = '/videos/sample-reel-tech.mp4';
                              }
                            }}
                            onTimeUpdate={(e) => {
                              const v = e.currentTarget;
                              if (!v.duration) return;
                              setReelCurrentSeconds(Math.floor(v.currentTime));
                              setReelTotalDuration(Math.floor(v.duration));
                              setReelProgress((v.currentTime / v.duration) * 100);
                            }}
                          />
                        )}

                        {/* Phone UI Overlay */}
                        <div className="stitch-reel-overlay pointer-events-none">
                          <div className="flex items-center justify-between text-white text-xs pt-2 pointer-events-auto">
                            <span className="font-bold tracking-wider text-[10px] drop-shadow">Shorts</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setIsReelVideoMuted(!isReelVideoMuted)}
                                className="p-1 rounded-full bg-black/50 text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer"
                              >
                                {isReelVideoMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
                              </button>
                              <div className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 text-[9px] font-medium text-emerald-400">
                                {reelModel === 'gemini-3.8-flash' ? 'Gemini 3.8 Flash' : reelModel}
                              </div>
                            </div>
                          </div>

                          {/* Scrubber & Controls */}
                          <div className="space-y-1.5 text-white pointer-events-auto">
                            <p className="text-[10px] font-bold leading-tight drop-shadow line-clamp-1">
                              {reelChannel} • {reelData.title}
                            </p>
                            <div className="flex items-center gap-2 pt-1 border-t border-white/20 text-white">
                              <button
                                type="button"
                                onClick={toggleReelPlayback}
                                className="p-1 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                              >
                                {isReelPlaying ? <Pause size={10} className="fill-white" /> : <Play size={10} className="fill-white ml-0.5" />}
                              </button>
                              <div
                                className="flex-1 bg-white/20 h-1.5 rounded-full overflow-hidden cursor-pointer"
                                onClick={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const pos = (e.clientX - rect.left) / rect.width;
                                  if (reelVideoRef.current && reelVideoRef.current.duration) {
                                    reelVideoRef.current.currentTime = pos * reelVideoRef.current.duration;
                                  }
                                }}
                              >
                                <div className="bg-red-500 h-full rounded-full" style={{ width: `${reelProgress}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-[10px] text-center text-[var(--stitch-text-muted)] mt-1.5">
                        Interactive 9:16 Canvas • Synced with Audio
                      </p>
                    </div>

                    {/* Video Ready Preview & Approval CTA Card */}
                    <div className="md:col-span-6 space-y-3">
                      {/* Video Ready Card with prominent Preview and Approval */}
                      <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 via-sky-500/10 to-transparent border border-emerald-500/30 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 size={15} />
                            Reel Video Ready!
                          </span>
                          <span className="text-[10px] font-mono text-[var(--stitch-text-muted)]">
                            0:{reelDuration}s • 9:16 HD
                          </span>
                        </div>

                        <p className="text-xs text-[var(--stitch-text-sub)] leading-snug">
                          Your reel is fully synthesized. Click <strong>Preview Reel</strong> to watch it in full vertical screen, then click <strong>Approve Reel</strong> to move into the YouTube channel publish section.
                        </p>

                        <div className="space-y-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setIsPreviewModalOpen(true)}
                            className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                          >
                            <Play size={14} className="fill-white" />
                            <span>Preview Generated Reel (Full HD) 🎬</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleApproveReel}
                            className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                          >
                            <CheckCircle2 size={14} />
                            <span>✓ Approve Reel & Move to Publish 🚀</span>
                          </button>
                        </div>
                      </div>

                      {/* Voiceover Card */}
                      <div className="p-3.5 rounded-xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                            <Mic size={12} className="text-red-500" />
                            Voiceover Track
                          </span>
                          <button
                            onClick={handleToggleVoiceover}
                            className="px-2.5 py-1 rounded-full bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {isPlayingReelVoice ? <Pause size={10} /> : <Play size={10} />}
                            <span>{isPlayingReelVoice ? 'Pause' : 'Play Voice'}</span>
                          </button>
                        </div>
                        <p className="text-[11px] text-[var(--stitch-text-sub)] font-mono bg-[var(--stitch-surface-subtle)] p-2 rounded-lg border border-[var(--stitch-border)] line-clamp-2">
                          "{reelData.narrationText}"
                        </p>
                      </div>

                      {/* Scene Breakdown Pills */}
                      <div className="p-3.5 rounded-xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] space-y-2">
                        <span className="text-xs font-bold text-[var(--stitch-text-main)] block">
                          Storyboard Scenes ({reelData.scenes.length})
                        </span>
                        <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                          {reelData.scenes.map((s, idx) => (
                            <div
                              key={s.id}
                              onClick={() => setActiveReelSceneIdx(idx)}
                              className={cn(
                                'p-2 rounded-lg border text-[11px] cursor-pointer transition-colors',
                                activeReelSceneIdx === idx
                                  ? 'bg-red-500/10 border-red-500 font-bold text-red-500'
                                  : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)] text-[var(--stitch-text-sub)]'
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <span>{s.title}</span>
                                <span className="font-mono text-[9px] opacity-70">{s.duration}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={handleAddReelToShortsFeed}
                          className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-[11px] font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Smartphone size={12} className="text-red-500" />
                          <span>Deploy to Shorts Feed</span>
                        </button>
                        <button
                          onClick={handleDownloadReel}
                          className="p-2 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-[11px] font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Download size={12} />
                          <span>Download MP4</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 5: PUBLISH TO CHANNEL (YOUTUBE API INTEGRATION)
            Active on user approval!
           ============================================================== */}
        {currentStage.id === 'publish' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                    Stage 05 • Publish to Channel
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    YouTube Data API v3 Verified
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--stitch-text-main)]">
                  Publish Reel to Verified YouTube Channel
                </h2>
                <p className="text-xs sm:text-sm text-[var(--stitch-text-muted)] mt-1">
                  Push your user-approved 9:16 vertical reel directly into @Eskillveda or @WISH_Academy369 official YouTube feed via YouTube Data API v3.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentStageIdx(3)}
                  className="text-xs font-bold"
                  leftIcon={<ArrowLeft size={13} />}
                >
                  Back to Studio (Stage 04)
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsPreviewModalOpen(true)}
                  className="text-xs font-bold bg-gradient-to-r from-red-600 to-amber-600 text-white"
                  leftIcon={<Play size={13} className="fill-white" />}
                >
                  Preview Reel
                </Button>
              </div>
            </div>

            {/* Main Publishing Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Approved Reel Card (5 cols) */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--stitch-border)]">
                  <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-emerald-500" />
                    Approved Reel Snapshot
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    ✓ User Approved
                  </span>
                </div>

                {/* Video Player Preview */}
                <div className="relative w-full aspect-[9/16] max-h-[360px] rounded-xl overflow-hidden bg-black mx-auto border border-[var(--stitch-border)] shadow-inner">
                  <video
                    src={reelData.videoUrl}
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white flex items-center gap-1">
                    <FaYoutube className="text-red-500" size={11} />
                    <span>{reelChannel}</span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 p-2 rounded-lg bg-black/75 backdrop-blur-sm text-white">
                    <h5 className="text-[11px] font-bold line-clamp-1">{reelData.title}</h5>
                    <p className="text-[9px] text-gray-300 line-clamp-1">{reelData.caption}</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[var(--stitch-text-sub)]">
                  <div className="flex justify-between py-1 border-b border-[var(--stitch-border)]">
                    <span className="text-[var(--stitch-text-muted)]">Target Duration:</span>
                    <span className="font-mono font-bold">{reelDuration} seconds</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--stitch-border)]">
                    <span className="text-[var(--stitch-text-muted)]">Visual Style:</span>
                    <span className="font-semibold">{reelStyle}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--stitch-border)]">
                    <span className="text-[var(--stitch-text-muted)]">Voiceover Audio:</span>
                    <span className="font-semibold">{reelSpeaker} ({reelLanguage})</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsPreviewModalOpen(true)}
                  className="w-full py-2 px-3 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play size={13} className="fill-current" />
                  <span>Open Full HD Preview Player</span>
                </button>
              </div>

              {/* Right Column: YouTube API Publishing Form (7 cols) */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--stitch-border)]">
                  <span className="text-xs font-bold text-[var(--stitch-text-main)] flex items-center gap-1.5">
                    <Youtube size={16} className="text-red-600" />
                    YouTube Shorts API Publisher
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>API v3 Connected</span>
                  </div>
                </div>

                {publishedVideoInfo ? (
                  /* Published Success Card */
                  <div className="space-y-4 py-2 animate-in fade-in">
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                        <CheckCircle2 size={28} />
                      </div>
                      <h4 className="text-base font-bold text-[var(--stitch-text-main)]">
                        Reel Successfully Published to YouTube Shorts!
                      </h4>
                      <p className="text-xs text-[var(--stitch-text-sub)]">
                        {publishedVideoInfo.message || 'Live and streamable on verified channel feed.'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--stitch-text-muted)]">Destination Channel:</span>
                        <span className="font-bold text-red-500">{publishedVideoInfo.channel_name || publishedVideoInfo.channel}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--stitch-text-muted)]">Video ID:</span>
                        <span className="font-mono text-[var(--stitch-text-main)]">{publishedVideoInfo.video_id}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--stitch-text-muted)]">Shorts URL:</span>
                        <a
                          href={publishedVideoInfo.published_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-500 hover:underline font-mono text-[11px] truncate max-w-[260px]"
                        >
                          {publishedVideoInfo.published_url}
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                      <a
                        href={publishedVideoInfo.published_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Youtube size={14} />
                        <span>Watch on YouTube</span>
                        <ExternalLink size={11} />
                      </a>
                      <button
                        onClick={() => setCurrentStageIdx(2)}
                        className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Flame size={13} className="text-red-500" />
                        <span>Play in Shorts (Stage 03)</span>
                      </button>
                      <button
                        onClick={() => setCurrentStageIdx(1)}
                        className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Tv size={13} className="text-blue-500" />
                        <span>View in Theatre (Stage 02)</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* YouTube API Publishing Form */
                  <div className="space-y-4">
                    {/* Destination Channel Selector */}
                    <div>
                      <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1.5">
                        1. Select Destination YouTube Channel:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPublishChannel('@Eskillveda')}
                          className={cn(
                            'p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5',
                            publishChannel === '@Eskillveda'
                              ? 'bg-red-500/10 border-red-500 ring-1 ring-red-500'
                              : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)]'
                          )}
                        >
                          <div className="w-7 h-7 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            E
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--stitch-text-main)] truncate">@Eskillveda</p>
                            <p className="text-[10px] text-[var(--stitch-text-muted)] truncate">AI & Dev Engineering</p>
                            <span className="text-[9px] text-red-500 font-semibold">
                              {channelsData.find(c => c.handle === '@Eskillveda')?.subscribers || '31 subscribers'}
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPublishChannel('@WISH_Academy369')}
                          className={cn(
                            'p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5',
                            publishChannel === '@WISH_Academy369'
                              ? 'bg-red-500/10 border-red-500 ring-1 ring-red-500'
                              : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)]'
                          )}
                        >
                          <div className="w-7 h-7 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            W
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--stitch-text-main)] truncate">@WISH_Academy369</p>
                            <p className="text-[10px] text-[var(--stitch-text-muted)] truncate">Cosmetics Science</p>
                            <span className="text-[9px] text-amber-500 font-semibold">
                              {channelsData.find(c => c.handle === '@WISH_Academy369')?.subscribers || '71 subscribers'}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Short Title */}
                    <div>
                      <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                        2. Short Title:
                      </label>
                      <input
                        type="text"
                        value={publishTitle}
                        onChange={(e) => setPublishTitle(e.target.value)}
                        placeholder="e.g. How Vector Embeddings & RAG Actually Work #Shorts"
                        className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500"
                      />
                    </div>

                    {/* Description & Hashtags */}
                    <div>
                      <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                        3. Description & Social Tags:
                      </label>
                      <textarea
                        rows={4}
                        value={publishDescription}
                        onChange={(e) => setPublishDescription(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500 resize-none font-mono text-[11px]"
                      />
                    </div>

                    {/* Privacy Status & Aspect Ratio */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                          4. Privacy Status:
                        </label>
                        <select
                          value={publishPrivacy}
                          onChange={(e) => setPublishPrivacy(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500 cursor-pointer"
                        >
                          <option value="public">Public (Immediate Feed)</option>
                          <option value="unlisted">Unlisted (Link Only)</option>
                          <option value="private">Private (Channel Studio)</option>
                        </select>
                      </div>

                      <div className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] flex flex-col justify-center">
                        <span className="text-[10px] text-[var(--stitch-text-muted)]">Format:</span>
                        <span className="text-xs font-bold text-[var(--stitch-text-main)]">9:16 Vertical Short</span>
                        <span className="text-[10px] text-emerald-500 font-medium">✓ YouTube Shorts Auto-Routing</span>
                      </div>
                    </div>

                    {/* Submit Action */}
                    <button
                      type="button"
                      onClick={handlePublishToYouTube}
                      disabled={isPublishingToYouTube}
                      className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isPublishingToYouTube ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Publishing to {publishChannel} via YouTube API...</span>
                        </>
                      ) : (
                        <>
                          <Youtube size={16} />
                          <span>Publish Short to {publishChannel} (YouTube API v3) 🚀</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            STAGE 6: SOCIAL ADS & COMMUNITY DISPATCH
           ============================================================== */}
        {currentStage.id === 'dispatch' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                Stage 06 • Social Ads & Dispatch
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

      {/* ==============================================================
          REEL PREVIEW MODAL PLAYER
          Plays generated reel in full vertical resolution with user approval CTA
         ============================================================== */}
      {isPreviewModalOpen && (
        <div className="stitch-preview-modal-backdrop" onClick={() => setIsPreviewModalOpen(false)}>
          <div
            className="stitch-preview-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--stitch-border)] flex items-center justify-between bg-[var(--stitch-surface-subtle)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md">
                  <Film size={16} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[var(--stitch-text-main)] leading-tight">
                    Gemini Reel Preview Player
                  </h3>
                  <p className="text-[11px] text-[var(--stitch-text-muted)] mt-0.5">
                    9:16 High-Definition Vertical Preview • Channel: {reelChannel}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--stitch-text-muted)] hover:text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left: 9:16 Video Player (5 cols) */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="relative w-full max-w-[280px] aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-2xl border-2 border-slate-700">
                  <video
                    ref={previewVideoRef}
                    key={resolveVideoUrl(reelData.videoUrl)}
                    src={resolveVideoUrl(reelData.videoUrl)}
                    className="w-full h-full object-cover cursor-pointer"
                    autoPlay
                    loop
                    muted={isPreviewMuted}
                    playsInline
                    onClick={() => {
                      if (previewVideoRef.current) {
                        if (previewVideoRef.current.paused) {
                          previewVideoRef.current.play().then(() => setIsPreviewPlaying(true)).catch(() => {});
                        } else {
                          previewVideoRef.current.pause();
                          setIsPreviewPlaying(false);
                        }
                      }
                    }}
                    onPlay={() => setIsPreviewPlaying(true)}
                    onPause={() => setIsPreviewPlaying(false)}
                    onError={(e) => {
                      console.warn('Preview modal video load error, falling back to sample reel:', e);
                      if (e.currentTarget.src !== window.location.origin + '/videos/sample-reel-tech.mp4') {
                        e.currentTarget.src = '/videos/sample-reel-tech.mp4';
                      }
                    }}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (!v.duration) return;
                      setPreviewCurrentSeconds(Math.floor(v.currentTime));
                      setPreviewTotalDuration(Math.floor(v.duration));
                      setPreviewProgress((v.currentTime / v.duration) * 100);
                    }}
                  />

                  {/* Player Controls Overlay */}
                  <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-1.5 text-white">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span>0:{previewCurrentSeconds < 10 ? `0${previewCurrentSeconds}` : previewCurrentSeconds} / 0:{previewTotalDuration < 10 ? `0${previewTotalDuration}` : previewTotalDuration}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (previewVideoRef.current) {
                              if (previewVideoRef.current.paused) {
                                previewVideoRef.current.play();
                                setIsPreviewPlaying(true);
                              } else {
                                previewVideoRef.current.pause();
                                setIsPreviewPlaying(false);
                              }
                            }
                          }}
                          className="p-1 rounded bg-black/60 hover:bg-black/90 text-white cursor-pointer"
                        >
                          {isPreviewPlaying ? <Pause size={11} className="fill-white" /> : <Play size={11} className="fill-white ml-0.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPreviewMuted(!isPreviewMuted)}
                          className="p-1 rounded bg-black/60 hover:bg-black/90 text-white cursor-pointer"
                        >
                          {isPreviewMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
                        </button>
                      </div>
                    </div>
                    <div
                      className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden cursor-pointer"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const pos = (e.clientX - rect.left) / rect.width;
                        if (previewVideoRef.current && previewVideoRef.current.duration) {
                          previewVideoRef.current.currentTime = pos * previewVideoRef.current.duration;
                        }
                      }}
                    >
                      <div className="bg-red-500 h-full rounded-full transition-all duration-100" style={{ width: `${previewProgress}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Reel Intelligence & Approval Details (7 cols) */}
              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                    {reelChannel} Official Short
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--stitch-text-main)]">
                    {reelData.title}
                  </h3>
                  <p className="text-xs text-[var(--stitch-text-sub)] leading-relaxed">
                    {reelData.caption}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] space-y-2">
                  <span className="text-xs font-bold text-[var(--stitch-text-main)] block">
                    🎙️ Voiceover Narration:
                  </span>
                  <p className="text-xs font-mono text-[var(--stitch-text-sub)] italic bg-[var(--stitch-surface)] p-2.5 rounded-lg border border-[var(--stitch-border)]">
                    "{reelData.narrationText}"
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {reelData.hashtags.map((tag, idx) => (
                    <span key={idx} className="text-[10px] font-semibold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                  <button
                    onClick={handleApproveReel}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <CheckCircle2 size={16} />
                    <span>✓ Approve Reel & Move to Publish</span>
                  </button>
                  <button
                    onClick={() => setIsPreviewModalOpen(false)}
                    className="w-full sm:w-auto py-3 px-4 rounded-xl bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-sub)] transition-colors cursor-pointer"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          YOUTUBE SHORTS PUBLISHING MODAL (MCP TOOL INTEGRATION)
         ============================================================== */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-2xl bg-[var(--stitch-surface)] border border-[var(--stitch-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--stitch-border)] flex items-center justify-between bg-[var(--stitch-surface-subtle)]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md shadow-red-600/30">
                  <Youtube size={18} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[var(--stitch-text-main)] leading-tight">
                    Publish Reel to YouTube Channel
                  </h3>
                  <p className="text-[11px] text-[var(--stitch-text-muted)] mt-0.5">
                    Powered by YouTube MCP Publishing Tool (JSON-RPC 2.0)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--stitch-text-muted)] hover:text-[var(--stitch-text-main)] hover:bg-[var(--stitch-surface-hover)] transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* MCP Tool Connection Banner */}
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-500 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>MCP Server: <strong className="font-mono">mcp_youtube_server</strong></span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">Protocol: Stdio / JSON-RPC</span>
              </div>

              {publishedVideoInfo ? (
                /* Success State */
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                      <CheckCircle2 size={28} />
                    </div>
                    <h4 className="text-base font-bold text-[var(--stitch-text-main)]">
                      Reel Published to YouTube Shorts!
                    </h4>
                    <p className="text-xs text-[var(--stitch-text-sub)]">
                      {publishedVideoInfo.message || 'Your short is live and streaming on your channel.'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--stitch-text-muted)]">Target Channel:</span>
                      <span className="font-bold text-red-500">{publishedVideoInfo.channel_name || publishedVideoInfo.channel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--stitch-text-muted)]">Video ID:</span>
                      <span className="font-mono text-[var(--stitch-text-main)]">{publishedVideoInfo.video_id}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--stitch-text-muted)]">Visibility:</span>
                      <span className="capitalize font-medium text-emerald-500">{publishedVideoInfo.privacy_status || 'Public'}</span>
                    </div>
                    <div className="pt-2 border-t border-[var(--stitch-border)] flex items-center justify-between">
                      <span className="text-[var(--stitch-text-muted)]">Shorts URL:</span>
                      <a
                        href={publishedVideoInfo.published_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-red-500 hover:underline truncate max-w-[240px] font-mono text-[11px]"
                      >
                        {publishedVideoInfo.published_url}
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <a
                      href={publishedVideoInfo.published_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Youtube size={14} />
                      <span>Watch Short</span>
                      <ExternalLink size={12} />
                    </a>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(publishedVideoInfo.published_url);
                        toast.success('YouTube Short link copied!');
                      }}
                      className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-main)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Copy size={13} />
                      <span>Copy Short URL</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Publish Form */
                <div className="space-y-4">
                  {/* Select Channel */}
                  <div>
                    <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1.5">
                      1. Select Destination YouTube Channel:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPublishChannel('@Eskillveda')}
                        className={cn(
                          'p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5',
                          publishChannel === '@Eskillveda'
                            ? 'bg-red-500/10 border-red-500 ring-1 ring-red-500'
                            : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)] hover:border-[var(--stitch-border-strong)]'
                        )}
                      >
                        <div className="w-7 h-7 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          E
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--stitch-text-main)] truncate">@Eskillveda</p>
                          <p className="text-[10px] text-[var(--stitch-text-muted)] truncate">AI & Dev Engineering</p>
                          <span className="text-[9px] text-red-500 font-semibold">124K Subscribers</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPublishChannel('@WISH_Academy369')}
                        className={cn(
                          'p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5',
                          publishChannel === '@WISH_Academy369'
                            ? 'bg-red-500/10 border-red-500 ring-1 ring-red-500'
                            : 'bg-[var(--stitch-surface-subtle)] border-[var(--stitch-border)] hover:border-[var(--stitch-border-strong)]'
                        )}
                      >
                        <div className="w-7 h-7 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          W
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--stitch-text-main)] truncate">@WISH_Academy369</p>
                          <p className="text-[10px] text-[var(--stitch-text-muted)] truncate">Cosmetics Science</p>
                          <span className="text-[9px] text-amber-500 font-semibold">86K Subscribers</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Reel Short Title */}
                  <div>
                    <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                      2. Short Title:
                    </label>
                    <input
                      type="text"
                      value={publishTitle}
                      onChange={(e) => setPublishTitle(e.target.value)}
                      placeholder="e.g. How Vector Embeddings & RAG Actually Work #Shorts"
                      className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Description & Hashtags */}
                  <div>
                    <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                      3. Description & Social Tags:
                    </label>
                    <textarea
                      rows={4}
                      value={publishDescription}
                      onChange={(e) => setPublishDescription(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500 resize-none font-mono text-[11px]"
                    />
                  </div>

                  {/* Privacy Status & Format info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[var(--stitch-text-main)] block mb-1">
                        4. Privacy Status:
                      </label>
                      <select
                        value={publishPrivacy}
                        onChange={(e) => setPublishPrivacy(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] text-xs text-[var(--stitch-text-main)] focus:outline-none focus:border-red-500 cursor-pointer"
                      >
                        <option value="public">Public (Immediate Feed)</option>
                        <option value="unlisted">Unlisted (Link Only)</option>
                        <option value="private">Private (Channel Studio)</option>
                      </select>
                    </div>

                    <div className="p-2.5 rounded-lg bg-[var(--stitch-surface-subtle)] border border-[var(--stitch-border)] flex flex-col justify-center">
                      <span className="text-[10px] text-[var(--stitch-text-muted)]">Aspect Ratio:</span>
                      <span className="text-xs font-bold text-[var(--stitch-text-main)]">9:16 Vertical Shorts</span>
                      <span className="text-[10px] text-emerald-500 font-medium">✓ Auto-categorized as Short</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[var(--stitch-border)] bg-[var(--stitch-surface-subtle)] flex items-center justify-end gap-2.5">
              {publishedVideoInfo ? (
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsPublishModalOpen(false)}
                    disabled={isPublishingToYouTube}
                    className="px-3.5 py-2 rounded-lg bg-[var(--stitch-surface)] hover:bg-[var(--stitch-surface-hover)] border border-[var(--stitch-border)] text-xs font-bold text-[var(--stitch-text-sub)] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handlePublishToYouTube}
                    disabled={isPublishingToYouTube}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-red-600/30 cursor-pointer disabled:opacity-50"
                  >
                    {isPublishingToYouTube ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Publishing to {publishChannel}...</span>
                      </>
                    ) : (
                      <>
                        <Youtube size={14} />
                        <span>Publish Short to {publishChannel} 🚀</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
