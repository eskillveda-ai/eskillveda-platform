import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Tv,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  ExternalLink,
  Bot,
  X
} from 'lucide-react';
import { FaYoutube } from 'react-icons/fa6';
import { cn } from '../../../lib/utils';

// Official Channel Videos Only (@Eskillveda & @WISH_Academy369)
const channelLectures = [
  {
    id: 'eskill-lecture-1',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    courseTitle: 'Generative AI & LLM Engineering',
    title: 'Foundations of Transformers & LLM Architectures',
    tagline: 'Deep-dive into Self-Attention mechanisms, Multi-Head Attention, and Tokenization.',
    duration: '42:15',
    youtubeId: 'bMknfKXIFA8',
    instructor: 'eSkillVeda AI Architect',
    instructorRole: 'Lead AI Engineer',
    tag: 'Transformers & LLMs',
    views: '45.2K Views',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'wish-lecture-1',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    courseTitle: 'Cosmetic Science Formulation',
    title: 'Cosmetics Science Formulation: Emulsions, HLB & Stability',
    tagline: 'Laboratory guide to formulation chemistry, HLB values, and stability testing for face creams.',
    duration: '38:50',
    youtubeId: 'kCc8FmEb1nY',
    instructor: 'WISH Academy Mentor',
    instructorRole: 'Principal Chemist',
    tag: 'Cosmetic Science',
    views: '38.6K Views',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'eskill-lecture-2',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    courseTitle: 'Enterprise RAG Systems',
    title: 'Hands-on Enterprise RAG with LangChain & Hybrid Search',
    tagline: 'Implement Reciprocal Rank Fusion (RRF), BM25 keyword matching, and dense vector embeddings.',
    duration: '48:10',
    youtubeId: 'aircAruvnKk',
    instructor: 'eSkillVeda AI Architect',
    instructorRole: 'Lead AI Engineer',
    tag: 'LangChain & RAG',
    views: '52.1K Views',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'wish-lecture-2',
    channel: 'WISH Cosmetics Academy',
    channelHandle: '@WISH_Academy369',
    channelUrl: 'https://www.youtube.com/@WISH_Academy369',
    courseTitle: 'Skincare Manufacturing',
    title: 'Manufacturing Sunscreens & Face Serums: SPF & Lab Batches',
    tagline: 'Step-by-step breakdown of mineral vs chemical UV filters and compounding in GMP cleanrooms.',
    duration: '31:25',
    youtubeId: 'qz0aGYrrlhU',
    instructor: 'WISH Academy Mentor',
    instructorRole: 'Formulation Lead',
    tag: 'Skincare Labs',
    views: '29.4K Views',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'eskill-lecture-3',
    channel: 'eSkillVeda Official',
    channelHandle: '@Eskillveda',
    channelUrl: 'https://www.youtube.com/@Eskillveda',
    courseTitle: 'Cloud Architecture & DevOps',
    title: 'Microservices with Docker & Kubernetes Canary Deployments',
    tagline: 'Configure container networking, Helm charts, ingress controllers, and zero-downtime rolling updates.',
    duration: '39:40',
    youtubeId: 'PkZNo7MFNFg',
    instructor: 'eSkillVeda Cloud Architect',
    instructorRole: 'DevOps Lead',
    tag: 'Docker & K8s',
    views: '34.8K Views',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80'
  }
];

const AICourseVideoSlider = () => {
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [modalVideo, setModalVideo] = useState(null);
  const trackRef = useRef(null);

  const filteredLectures = useMemo(() => {
    if (selectedChannel === 'all') return channelLectures;
    return channelLectures.filter((l) => l.channelHandle === selectedChannel);
  }, [selectedChannel]);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!trackRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-4 sm:py-6 w-full" aria-label="Official YouTube Channel Video Stream">
      <div className="container-fluid">
        {/* OTT Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-red-500 flex items-center gap-1.5">
                <FaYoutube size={14} className="text-red-500" />
                Official Channel OTT Stream
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">•</span>
              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                @Eskillveda & @WISH_Academy369
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)] m-0 flex items-center gap-2 mt-0.5">
              <Tv size={20} className="text-red-500" />
              Watch Official Course Lectures
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap">
            {/* Channel Filter Pills */}
            <div className="flex items-center gap-1 p-0.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-xs">
              <button
                onClick={() => setSelectedChannel('all')}
                className={cn(
                  'px-2.5 py-0.5 rounded-full font-semibold transition-all',
                  selectedChannel === 'all'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                )}
              >
                All
              </button>
              <button
                onClick={() => setSelectedChannel('@Eskillveda')}
                className={cn(
                  'px-2.5 py-0.5 rounded-full font-semibold transition-all',
                  selectedChannel === '@Eskillveda'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                )}
              >
                @Eskillveda
              </button>
              <button
                onClick={() => setSelectedChannel('@WISH_Academy369')}
                className={cn(
                  'px-2.5 py-0.5 rounded-full font-semibold transition-all',
                  selectedChannel === '@WISH_Academy369'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                )}
              >
                @WISH_Academy369
              </button>
            </div>

            {/* Scroll navigation buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleScroll('left')}
                disabled={!canScrollLeft}
                className="h-8 w-8 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Previous videos"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => handleScroll('right')}
                disabled={!canScrollRight}
                className="h-8 w-8 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Next videos"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <button
              onClick={() => navigate('/ai-tools/social-agent')}
              className="text-xs font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1 pl-2"
            >
              <Bot size={13} />
              Social Agent
            </button>
          </div>
        </div>

        {/* OTT Horizontal Slider Track */}
        <div
          ref={trackRef}
          onScroll={checkScroll}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {filteredLectures.map((video) => (
            <div
              key={video.id}
              onClick={() => setModalVideo(video)}
              className="flex-none w-[280px] sm:w-[320px] rounded-xl overflow-hidden bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] hover:border-red-500/60 shadow-sm transition-all duration-200 cursor-pointer group hover:-translate-y-1"
            >
              {/* 16:9 Thumbnail with OTT Hover Play Overlay */}
              <div className="relative aspect-video bg-black overflow-hidden">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                {/* Floating Channel Badge */}
                <span className="absolute top-2 left-2 text-[10px] font-bold text-white px-2 py-0.5 rounded-full bg-red-600 flex items-center gap-1 shadow-sm">
                  <FaYoutube size={10} />
                  {video.channelHandle}
                </span>

                {/* Duration Badge */}
                <span className="absolute bottom-2 right-2 text-[10px] font-mono text-white bg-black/80 px-1.5 py-0.5 rounded">
                  {video.duration}
                </span>

                {/* Center Hover Play Icon */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                    <Play size={20} className="fill-white translate-x-0.5" />
                  </div>
                </div>
              </div>

              {/* Video Info Card */}
              <div className="p-3 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-[var(--color-text-muted)]">
                  <span className="font-semibold text-[var(--color-primary)] truncate">
                    {video.courseTitle}
                  </span>
                  <span>{video.views}</span>
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)] line-clamp-2 leading-snug group-hover:text-red-500 transition-colors">
                  {video.title}
                </h3>
                <p className="text-[11px] text-[var(--color-text-muted)] line-clamp-1">
                  Instructor: {video.instructor}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instant OTT Cinema Video Player Modal */}
      {modalVideo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in"
          onClick={() => setModalVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[var(--color-bg-surface)] rounded-2xl overflow-hidden border border-[var(--color-border-subtle)] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setModalVideo(null)}
              className="absolute top-3 right-3 z-30 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors"
              aria-label="Close video player"
            >
              <X size={18} />
            </button>

            {/* Cinema 16:9 YouTube iframe */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${modalVideo.youtubeId}?autoplay=1&modestbranding=1&rel=0`}
                title={modalVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-none"
              />
            </div>

            {/* Video Meta in Modal */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--color-bg-surface)]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold text-red-500 uppercase px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
                    {modalVideo.channelHandle}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)] font-medium">
                    {modalVideo.duration} • {modalVideo.views}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)] m-0">
                  {modalVideo.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={modalVideo.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                >
                  <FaYoutube size={13} />
                  <span>Subscribe on YouTube</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AICourseVideoSlider;
