// src/services/tavilyVideoService.js
// Dynamic YouTube video discovery powered by Tavily Search API

export const TAVILY_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_TAVILY_API_KEY) ||
  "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";

// Domain-curated fallback videos in case of rate limits or offline
const DOMAIN_FALLBACK_VIDEOS = {
  'life-science-cosmetics': [
    { title: "Cosmetics Formulation Chemistry & Organic Techniques", youtubeId: "K077QLu-YCM", duration: "4h 15m" },
    { title: "Emulsion Chemistry, Surfactants & Preservatives", youtubeId: "XD4g_9DKO0g", duration: "5h 20m" },
    { title: "Natural Skincare Serum & Cream Formulation", youtubeId: "wRSe1dSff0M", duration: "6h 10m" },
    { title: "Cosmetic Safety, Testing & EU/FDA Regulatory Compliance", youtubeId: "m_umaRj-sfo", duration: "4h 45m" }
  ],
  'life-science-clinical': [
    { title: "Clinical Research & Drug Development Masterclass", youtubeId: "u_sN-02u4gA", duration: "5h 00m" },
    { title: "Clinical Trial Phases (Phase 0, I, II, III, IV) Explained", youtubeId: "e9V-4p_pP1k", duration: "4h 30m" },
    { title: "Good Clinical Practice (GCP) & Protocol Design", youtubeId: "o5Y9dE2d2B8", duration: "6h 15m" },
    { title: "Electronic Data Capture (EDC) & Pharmacovigilance", youtubeId: "7qJ_82qEw6A", duration: "5h 40m" }
  ],
  'ai': [
    { title: "Generative AI & LLM Engineering Masterclass", youtubeId: "aircAruvnKk", duration: "6h 15m" },
    { title: "RAG Systems, Vector Databases & Embeddings", youtubeId: "kCc8FmEb1nY", duration: "5h 45m" },
    { title: "Autonomous AI Agents with LangGraph & CrewAI", youtubeId: "bMknfKXIFA8", duration: "7h 10m" },
    { title: "Fine-Tuning Llama-3 & Deploying to Production", youtubeId: "PkZNo7MFNFg", duration: "6h 30m" }
  ],
  'robotics': [
    { title: "ROS 2 Full Course for Beginners to Advanced", youtubeId: "Gg25GfA456o", duration: "5h 30m" },
    { title: "Autonomous Navigation with SLAM & Nav2", youtubeId: "4_9y_5Y_1e4", duration: "6h 00m" },
    { title: "Computer Vision & Sensor Fusion for Mobile Robots", youtubeId: "qz0aGYrrlhU", duration: "5h 15m" },
    { title: "Robot Kinematics, Dynamics & Control in Gazebo", youtubeId: "aircAruvnKk", duration: "7h 00m" }
  ],
  'quantum': [
    { title: "Quantum Computing from the Ground Up with Qiskit", youtubeId: "a1NZC5ETQD8", duration: "5h 45m" },
    { title: "Quantum Algorithms: Deutsch-Jozsa, Grover & Shor", youtubeId: "QuR969uMICM", duration: "6h 15m" },
    { title: "Quantum Error Correction & Hardware Architectures", youtubeId: "F_Riqjdh28M", duration: "4h 50m" },
    { title: "Quantum Machine Learning & Variational Circuits", youtubeId: "aircAruvnKk", duration: "6h 30m" }
  ],
  'default': [
    { title: "Foundations & Architectural Overview", youtubeId: "bMknfKXIFA8", duration: "4h 15m" },
    { title: "Core Implementation & Practical Hands-on", youtubeId: "kCc8FmEb1nY", duration: "6h 30m" },
    { title: "Advanced Optimization & Performance Scaling", youtubeId: "aircAruvnKk", duration: "5h 45m" },
    { title: "Capstone Project & Production Deployment", youtubeId: "qz0aGYrrlhU", duration: "7h 10m" }
  ]
};

// Extract standard YouTube 11-char video ID from URL
export function extractYouTubeId(urlOrText) {
  if (!urlOrText || typeof urlOrText !== 'string') return null;
  
  const regExp = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
  const match = urlOrText.match(regExp);
  if (match && match[1]) {
    return match[1];
  }
  return null;
}

// Search Tavily specifically for relevant YouTube videos for a given course & topic
export async function searchYouTubeVideoWithTavily(courseTitle, topicTitle, weekNumber = 1) {
  const primaryQuery = `${courseTitle} ${topicTitle} ${weekNumber ? `week ${weekNumber}` : ''} youtube lecture tutorial`.trim();
  
  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query: primaryQuery,
        search_depth: "basic",
        max_results: 6,
        include_domains: ["youtube.com", "youtu.be"]
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data?.results && Array.isArray(data.results)) {
        for (const item of data.results) {
          const ytId = extractYouTubeId(item.url) || extractYouTubeId(item.content);
          if (ytId) {
            return {
              youtubeId: ytId,
              title: item.title?.replace(/ - YouTube$/, '') || topicTitle,
              sourceUrl: item.url,
              snippet: item.content || ''
            };
          }
        }
      }
    }

    // Fallback search without domain restriction
    const fallbackResponse = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query: `${topicTitle} full lecture video youtube.com`,
        search_depth: "basic",
        max_results: 5
      })
    });

    if (fallbackResponse.ok) {
      const fbData = await fallbackResponse.json();
      if (fbData?.results && Array.isArray(fbData.results)) {
        for (const item of fbData.results) {
          const ytId = extractYouTubeId(item.url) || extractYouTubeId(item.content);
          if (ytId) {
            return {
              youtubeId: ytId,
              title: item.title?.replace(/ - YouTube$/, '') || topicTitle,
              sourceUrl: item.url,
              snippet: item.content || ''
            };
          }
        }
      }
    }
  } catch (err) {
    console.warn(`[Tavily] Search failed for "${topicTitle}":`, err.message);
  }

  return null;
}

// Resolve whole playlist for a course using Tavily + local storage caching
export async function resolveCoursePlaylistWithTavily(course) {
  if (!course) return DOMAIN_FALLBACK_VIDEOS.default;

  const cacheKey = `tavily_videos_${course.id}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }

  // Determine domain
  let domainKey = 'default';
  const cTitle = (course.title || '').toLowerCase();
  const cCat = (course.category || '').toLowerCase();

  if (cTitle.includes('cosmetic') || cCat.includes('cosmetic')) {
    domainKey = 'life-science-cosmetics';
  } else if (cTitle.includes('clinical') || cCat.includes('clinical')) {
    domainKey = 'life-science-clinical';
  } else if (cTitle.includes('robot') || cCat.includes('robot')) {
    domainKey = 'robotics';
  } else if (cTitle.includes('quantum') || cCat.includes('quantum')) {
    domainKey = 'quantum';
  } else if (cTitle.includes('ai') || cCat.includes('ai') || cTitle.includes('llm')) {
    domainKey = 'ai';
  }

  const baseModules = course.modules && course.modules.length > 0
    ? course.modules
    : (DOMAIN_FALLBACK_VIDEOS[domainKey] || DOMAIN_FALLBACK_VIDEOS.default);

  const playlist = [];

  for (let i = 0; i < baseModules.length; i++) {
    const mod = baseModules[i];
    const episodeNum = mod.episode || i + 1;
    const topicTitle = mod.title || `Episode ${episodeNum}`;

    let videoId = mod.youtubeId;

    // If no existing valid youtubeId or using repetitive default, ask Tavily
    if (!videoId || videoId === "bMknfKXIFA8" || videoId === "kCc8FmEb1nY") {
      try {
        const searchResult = await searchYouTubeVideoWithTavily(course.title, topicTitle, episodeNum);
        if (searchResult && searchResult.youtubeId) {
          videoId = searchResult.youtubeId;
        }
      } catch {
        // fallback
      }
    }

    // Fallback if still empty
    if (!videoId) {
      const fallbackList = DOMAIN_FALLBACK_VIDEOS[domainKey] || DOMAIN_FALLBACK_VIDEOS.default;
      videoId = fallbackList[i % fallbackList.length].youtubeId;
    }

    playlist.push({
      episode: episodeNum,
      title: mod.title || `Module ${episodeNum}: ${course.title}`,
      duration: mod.duration || "4h 30m",
      youtubeId: videoId,
      isCompleted: i === 0,
      description: mod.description || `Comprehensive industry-grade lecture on ${topicTitle}.`
    });
  }

  // Cache in localStorage
  try {
    localStorage.setItem(cacheKey, JSON.stringify(playlist));
  } catch (e) {
    console.error(e);
  }

  return playlist;
}
