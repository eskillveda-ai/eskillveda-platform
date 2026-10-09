import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Video, Play, Download, Copy, Check, 
  RotateCcw, Sliders, Film, HelpCircle, AlertCircle, RefreshCw,
  Palette, Mic, Clock
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Select } from '../../../components/ui';
import './ReelGenerator.css';

// API base URL matching our backend server config
const BACKEND_URL = import.meta.env.VITE_REEL_API_BASE || 'http://127.0.0.1:8005';

const STEPS = [
  { key: 'brainstorming', label: 'Brainstorming Script (Gemini AI)' },
  { key: 'synthesizing', label: 'Synthesizing Narration Audio (TTS)' },
  { key: 'downloading', label: 'Acquiring Visual Assets (Pexels / Gradient)' },
  { key: 'rendering', label: 'Assembling Video & Subtitles (MoviePy)' },
  { key: 'completed', label: 'Finalizing Video Export' }
];

const MotionDiv = motion.div;
const MotionVideo = motion.video;

const ReelGenerator = () => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Energetic');
  const [style, setStyle] = useState('Vibrant');
  const [voiceKey, setVoiceKey] = useState('male_in');
  const [targetLength, setTargetLength] = useState(30);
  
  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Completed Results
  const [videoUrl, setVideoUrl] = useState(null);
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [generatedHashtags, setGeneratedHashtags] = useState([]);
  const [copied, setCopied] = useState(false);

  const eventSourceRef = useRef(null);
  const videoRef = useRef(null);

  // Close EventSource on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const handleCopyCaption = () => {
    const fullText = `${generatedCaption}\n\n${generatedHashtags.join(' ')}`;
    navigator.clipboard.writeText(fullText)
      .then(() => {
        setCopied(true);
        toast.success('Caption & Hashtags copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error('Failed to copy: ', err);
        toast.error('Failed to copy caption.');
      });
  };

  const handleStartGeneration = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error('Please input a topic or idea.');
      return;
    }

    // Reset previous states
    setIsGenerating(true);
    setCurrentStepIndex(0);
    setStatusMessage('Submitting request to automated agents...');
    setVideoUrl(null);
    setGeneratedCaption('');
    setGeneratedHashtags([]);

    try {
      loggerInfo('Kicking off generation request...');
      const response = await axios.post(`${BACKEND_URL}/api/generate-reel`, {
        topic,
        tone,
        style,
        voice_key: voiceKey,
        target_length: targetLength
      });

      const { job_id } = response.data;
      
      // Establish Server-Sent Events stream for live progress tracking
      connectToSSEStream(job_id);

    } catch (error) {
      console.error('Submission error:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to connect to generator backend.';
      toast.error(errorMsg);
      setIsGenerating(false);
      setCurrentStepIndex(-1);
    }
  };

  const connectToSSEStream = (jobId) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const sseUrl = `${BACKEND_URL}/api/generate-reel/stream/${jobId}`;
    const source = new EventSource(sseUrl);
    eventSourceRef.current = source;

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('SSE update:', data);

        if (data.status === 'ping') {
          // Keep alive, update intermediate sub-status if provided
          return;
        }

        // Find current step index matching stage
        const stepIdx = STEPS.findIndex(s => s.key === data.status);
        if (stepIdx !== -1) {
          setCurrentStepIndex(stepIdx);
          setStatusMessage(data.message || STEPS[stepIdx].label);
        }

        if (data.status === 'completed') {
          setVideoUrl(data.video_url);
          setGeneratedCaption(data.caption);
          setGeneratedHashtags(data.hashtags);
          setIsGenerating(false);
          toast.success('Instagram Reel rendered successfully!');
          source.close();
        } else if (data.status === 'failed') {
          toast.error(data.message || 'Generation failed.');
          setIsGenerating(false);
          setCurrentStepIndex(-1);
          source.close();
        }
      } catch (err) {
        console.error('Error parsing SSE event:', err);
      }
    };

    source.onerror = (err) => {
      console.error('SSE connection error:', err);
      toast.error('Lost connection to backend renderer. Checking progress...');
      setIsGenerating(false);
      source.close();
    };
  };

  const handleReset = () => {
    setTopic('');
    setVideoUrl(null);
    setGeneratedCaption('');
    setGeneratedHashtags([]);
    setCurrentStepIndex(-1);
    setIsGenerating(false);
  };

  // Helper logger
  const loggerInfo = (msg) => {
    console.log(`[ReelGenerator] ${msg}`);
  };

  return (
    <div className="reel-gen-container">
      {/* --- Left Panel: Controls --- */}
      <div className="reel-gen-controls">
        <div className="reel-gen-header">
          <h1 className="reel-gen-title">AI Reel Automation</h1>
          <p className="reel-gen-subtitle">
            Enter a text prompt, and watch our multi-agent pipeline compile vertical script concepts, 
            high-fidelity speech tracks, portrait stock footage, and burn word-by-word synced subtitles.
          </p>
        </div>

        <form onSubmit={handleStartGeneration} className="flex flex-col gap-5">
          <div className="form-group">
            <label className="form-label">Video Topic or Raw Idea</label>
            <textarea
              className="idea-textarea"
              placeholder="e.g. 3 financial hacks for Indian college students or habits of top Indian tech founders..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
            />
          </div>

          <div className="settings-grid">
            <div className="form-group">
              <label className="form-label">Visual Style</label>
              <Select 
                fullWidth
                size="md"
                leftIcon={<Palette />}
                value={style} 
                onChange={(e) => setStyle(e.target.value)}
                disabled={isGenerating}
              >
                <option value="Vibrant">Vibrant Neon</option>
                <option value="Minimalist">Minimalist Tech</option>
                <option value="Ambient">Ambient Flow</option>
                <option value="Cinematic">Epic Cinematic</option>
              </Select>
            </div>

            <div className="form-group">
              <label className="form-label">Voice Settings</label>
              <Select 
                fullWidth
                size="md"
                leftIcon={<Mic />}
                value={voiceKey} 
                onChange={(e) => setVoiceKey(e.target.value)}
                disabled={isGenerating}
              >
                <option value="male_in">Indian Male (Prabhat)</option>
                <option value="female_in">Indian Female (Neerja)</option>
                <option value="hindi_male_in">Hindi Male (Madhur)</option>
                <option value="hindi_female_in">Hindi Female (Swarara)</option>
                <option value="male_us">US Male (Guy)</option>
                <option value="female_us">US Female (Aria)</option>
                <option value="male_gb">UK Male (Ryan)</option>
                <option value="female_gb">UK Female (Sonia)</option>
                <option value="male_deep">Deep Bass (Christopher)</option>
              </Select>
            </div>

            <div className="form-group">
              <label className="form-label">Emotional Tone</label>
              <Select 
                fullWidth
                size="md"
                leftIcon={<Sparkles />}
                value={tone} 
                onChange={(e) => setTone(e.target.value)}
                disabled={isGenerating}
              >
                <option value="Energetic">Energetic & Hooky</option>
                <option value="Professional">Professional & Clean</option>
                <option value="Humorous">Humorous & Relaxed</option>
                <option value="Dramatic">Dramatic & Suspenseful</option>
                <option value="Mysterious">Intriguing & Deep</option>
              </Select>
            </div>

            <div className="form-group">
              <label className="form-label">Duration Limit</label>
              <Select 
                fullWidth
                size="md"
                leftIcon={<Clock />}
                value={targetLength} 
                onChange={(e) => setTargetLength(Number(e.target.value))}
                disabled={isGenerating}
              >
                <option value={15}>15 Seconds</option>
                <option value={30}>30 Seconds</option>
                <option value={60}>60 Seconds</option>
              </Select>
            </div>
          </div>

          {!isGenerating ? (
            <button 
              type="submit" 
              className="generate-btn w-full"
              disabled={!topic.trim()}
            >
              <div className="flex items-center justify-center gap-2">
                <Sparkles size={20} />
                <span>Generate Automated Reel</span>
              </div>
            </button>
          ) : (
            <div className="stepper-container">
              <div className="text-sm font-semibold text-teal-400 mb-2 animate-pulse flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin" />
                <span>{statusMessage}</span>
              </div>
              
              {STEPS.map((step, idx) => {
                const isActive = idx === currentStepIndex;
                const isCompleted = idx < currentStepIndex;
                
                return (
                  <div 
                    key={step.key} 
                    className={`step-row ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                  >
                    <div className="step-indicator flex items-center justify-center">
                      {isCompleted ? <Check size={12} className="shrink-0" /> : idx + 1}
                    </div>
                    <span className="step-text">{step.label}</span>
                    {isActive && <div className="loader-spinner" />}
                  </div>
                );
              })}
            </div>
          )}
        </form>

        {videoUrl && !isGenerating && (
          <button 
            onClick={handleReset} 
            className="generate-btn w-full !bg-none !bg-gray-800 border border-gray-700 hover:!bg-gray-700 flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} />
            <span>Create Another Reel</span>
          </button>
        )}
      </div>

      {/* --- Right Panel: Mock Preview Phone --- */}
      <div className="reel-gen-preview">
        <div className="phone-mockup">
          <div className="phone-notch" />
          
          <AnimatePresence mode="wait">
            {!isGenerating && !videoUrl && (
              <motion.div 
                key="placeholder"
                className="preview-placeholder"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <div className="preview-placeholder-icon">
                  <Film size={64} strokeWidth={1} />
                </div>
                <div className="preview-placeholder-text">
                  <p className="font-bold text-white mb-1">Live 9:16 Mock Video Player</p>
                  <p className="text-sm text-gray-500">
                    Input your ideas and style settings on the left. The fully stitched and styled MP4 export will display here.
                  </p>
                </div>
              </motion.div>
            )}

            {isGenerating && (
              <MotionDiv 
                key="rendering"
                className="preview-rendering-pulse"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="pulse-glow" />
                <div className="z-10 flex flex-col items-center gap-4 text-center">
                  <Film size={48} className="text-teal-400 animate-pulse" />
                  <div>
                    <h3 className="font-bold text-white mb-1">Agents Stitching Assets...</h3>
                    <p className="text-xs text-gray-400 max-w-[200px] mx-auto leading-relaxed">
                      Generative models are downloading background portrait clips, compiling audio tracks, and rendering word-by-word visual titles.
                    </p>
                  </div>
                </div>
              </MotionDiv>
            )}

            {videoUrl && !isGenerating && (
              <MotionVideo
                key="video"
                ref={videoRef}
                className="rendered-video"
                src={videoUrl}
                controls
                autoPlay
                loop
                playsInline
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Completing Details (Caption / Hashtags / Download) */}
        {videoUrl && !isGenerating && (
          <motion.div 
            className="output-details-container"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="caption-label-row">
              <span className="text-xs font-semibold text-gray-400">INSTAGRAM CAPTION</span>
              <button onClick={handleCopyCaption} className="copy-badge-btn">
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copied!' : 'Copy Info'}</span>
              </button>
            </div>
            
            <div className="caption-textbox">
              {generatedCaption}
            </div>

            <div className="hashtags-row">
              {generatedHashtags.map((h, i) => (
                <span key={i} className="hashtag-pill">{h}</span>
              ))}
            </div>

            <a 
              href={videoUrl} 
              download="automated_instagram_reel.mp4" 
              target="_blank" 
              rel="noreferrer" 
              className="download-link-btn"
            >
              <Download size={18} />
              <span>Download High-Definition MP4</span>
            </a>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ReelGenerator;
