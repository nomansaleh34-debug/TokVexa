import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Download, 
  Search, 
  Globe, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Cpu, 
  ExternalLink, 
  Sparkles, 
  RefreshCw, 
  Code, 
  Check, 
  Play, 
  Music, 
  Image as ImageIcon, 
  Layers, 
  Share2, 
  Trash2, 
  FileCheck, 
  BookOpen, 
  Compass, 
  Save, 
  Link2, 
  Copy, 
  Sparkle,
  Sliders,
  ChevronRight,
  Info
} from "lucide-react";
import { SEOConfig, AuditResult, AuditIssue } from "./types";

// Helper for formatting large numbers
function formatCount(num: number): string {
  if (!num) return "0";
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

// Custom SVG Logo recreating the attached neon play button & music note
function TokVexaLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <div className={`relative ${className} flex items-center justify-center`} id="tokvexa-logo-svg">
      <svg viewBox="0 0 500 500" className="w-full h-full drop-shadow-[0_0_15px_rgba(0,242,254,0.4)]">
        <defs>
          <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#090d16" />
            <stop offset="100%" stopColor="#020408" />
          </radialGradient>
          <linearGradient id="cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="100%" stopColor="#4facfe" />
          </linearGradient>
          <linearGradient id="pink-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff007f" />
            <stop offset="100%" stopColor="#7f00ff" />
          </linearGradient>
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Black Circular Background */}
        <circle cx="250" cy="250" r="230" fill="url(#bg-grad)" stroke="#1e293b" strokeWidth="6" />
        
        {/* Outer glowing ring */}
        <circle cx="250" cy="250" r="220" fill="none" stroke="#00f2fe" strokeWidth="2" strokeDasharray="15 30" className="animate-[spin_120s_linear_infinite]" opacity="0.4" />
        <circle cx="250" cy="250" r="224" fill="none" stroke="#ff007f" strokeWidth="2" strokeDasharray="30 15" className="animate-[spin_90s_linear_infinite_reverse]" opacity="0.3" />

        {/* The Glow Play shape */}
        <g filter="url(#neon-glow)">
          {/* Cyan glow slice (Left half of play button) */}
          <path 
            d="M 180,120 L 260,180 L 260,320 L 180,380 Z" 
            fill="url(#cyan-grad)" 
            opacity="0.9"
          />
          {/* Pink/Magenta glow slice (Right half of play button) */}
          <path 
            d="M 260,180 L 370,250 L 260,320 Z" 
            fill="url(#pink-grad)" 
            opacity="0.95"
          />
        </g>
        
        {/* Overlay Music Note Shape in pure high-contrast black */}
        <g fill="#000000">
          {/* Double Note Stem & Flag */}
          <path d="M 235,160 L 235,280 C 235,310 205,310 195,295 C 185,280 200,260 220,265 L 220,185 L 290,165 L 290,225 C 290,255 260,255 250,240 C 240,225 255,205 275,210 L 275,175 Z" />
        </g>
      </svg>
    </div>
  );
}

interface RecentDownload {
  id: string;
  url: string;
  title: string;
  cover: string;
  authorName: string;
  authorId: string;
  downloadUrl: string;
  musicUrl?: string;
  downloadedAt: string;
}

export default function App() {
  const [config, setConfig] = useState<SEOConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Downloader input & output state
  const [inputUrl, setInputUrl] = useState<string>("");
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [videoData, setVideoData] = useState<any | null>(null);
  const [history, setHistory] = useState<RecentDownload[]>([]);
  
  const [gscVerCode, setGscVerCode] = useState<string>("");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // App URL setup
  const currentAppUrl = window.location.origin;

  // Load configuration and download history on mount
  useEffect(() => {
    fetchConfig();
    const storedHistory = localStorage.getItem("tokvexa_history");
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error("Failed to parse download history", e);
      }
    }
  }, []);

  const fetchConfig = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/seo/config");
      const data = await res.json();
      setConfig(data);
      setGscVerCode(data.verificationCode || "");
    } catch (err) {
      console.error("Failed to load SEO config:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync React page metadata tags dynamically with Active SEO Config
  useEffect(() => {
    if (!config) return;

    // 1. Update Title
    document.title = config.title;

    // 2. Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", config.description);

    // 3. Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement("meta");
      metaKeywords.setAttribute("name", "keywords");
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute("content", config.keywords);
  }, [config]);

  // Handle TikTok Video Download Resolution
  const handleResolveVideo = async (e: FormEvent) => {
    e.preventDefault();
    setResolveError(null);
    setVideoData(null);

    const url = inputUrl.trim();
    if (!url) {
      setResolveError("Please enter a valid TikTok URL.");
      return;
    }

    if (!url.includes("tiktok.com")) {
      setResolveError("This does not look like a valid TikTok URL. Please check the URL.");
      return;
    }

    try {
      setIsResolving(true);
      const res = await fetch(`/api/tiktok/download?url=${encodeURIComponent(url)}`);
      if (!res.ok) {
        throw new Error("Server response was not ok");
      }
      
      const responseData = await res.json();
      
      if (responseData.code !== 0 || !responseData.data) {
        setResolveError(responseData.msg || "Failed to fetch video data. Please check your link and try again.");
        return;
      }

      const parsedData = responseData.data;
      setVideoData(parsedData);

      // Save to recent download history
      const newHistoryItem: RecentDownload = {
        id: parsedData.id || Date.now().toString(),
        url: url,
        title: parsedData.title || "Untitled TikTok Video",
        cover: parsedData.cover || parsedData.origin_cover || "",
        authorName: parsedData.author?.nickname || "TikTok Creator",
        authorId: parsedData.author?.unique_id || "creator",
        downloadUrl: parsedData.play || "",
        musicUrl: parsedData.music || "",
        downloadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const updatedHistory = [newHistoryItem, ...history.filter(item => item.id !== newHistoryItem.id)].slice(0, 10);
      setHistory(updatedHistory);
      localStorage.setItem("tokvexa_history", JSON.stringify(updatedHistory));

    } catch (err) {
      console.error("TikTok resolution failed:", err);
      setResolveError("Server connection error. Please try again later.");
    } finally {
      setIsResolving(false);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.includes("tiktok.com")) {
        setInputUrl(text);
      }
    } catch (e) {
      console.warn("Clipboard access denied", e);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem("tokvexa_history");
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };



  if (isLoading || !config) {
    return (
      <div className="min-h-screen bg-black text-slate-100 flex flex-col items-center justify-center p-6" id="loading-container">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative flex items-center justify-center">
            <div className="w-20 h-20 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
            <TokVexaLogo className="w-12 h-12 absolute" />
          </div>
          <p className="font-mono text-xs tracking-widest text-cyan-400">WARMING UP TOKVEXA DOWNLOADING CODES...</p>
          <p className="text-[11px] text-slate-500 max-w-xs text-center">Configuring sitemaps, robots.txt, and proxy routing wrappers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black relative overflow-x-hidden" id="main-app">
      
      {/* Absolute Decorative Glow elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-pink-500/5 blur-[120px] pointer-events-none"></div>

      {/* Modern High-End Top Navigation Bar */}
      <header className="border-b border-slate-900 bg-black/70 backdrop-blur-md sticky top-0 z-50 px-4 py-3" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Logo & Brand Details */}
          <div className="flex items-center space-x-3">
            <TokVexaLogo className="w-10 h-10" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tighter text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-pink-500">
                  TokVexa
                </span>
                <span className="text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-cyan-400/10 text-cyan-400 font-mono font-medium border border-cyan-400/20">
                  v2.5
                </span>
              </div>
              <p className="text-[10px] text-slate-400">TikTok without watermark video downloader</p>
            </div>
          </div>

          {/* Nav Links / Mode Indicator */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-900">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Fast HD Servers Active
            </span>
          </div>

        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col relative z-10" id="main-container">
        
        <div className="space-y-8 flex-grow flex flex-col">
          
          {/* Giant Glowing Hero Input Area */}
          <div className="text-center py-8 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs text-slate-300">
              <Sparkle className="w-3 h-3 text-cyan-400 animate-pulse" />
              <span>Free • HD MP4 Video • Direct MP3 Extract</span>
              <Sparkle className="w-3 h-3 text-pink-400 animate-pulse" />
            </div>
            
            <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-none text-white font-sans">
              Download TikTok Videos <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-pink-400">Without Watermark</span>
            </h2>
            
            <p className="text-xs md:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed font-mono">
              Enter any TikTok video URL to save high-definition video files, audio MP3 tracks, or image slideshow galleries immediately.
            </p>

                {/* Main Link Input Box */}
                <form onSubmit={handleResolveVideo} className="mt-8 relative max-w-xl mx-auto" id="downloader-form">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Link2 className="w-5 h-5 text-slate-500" />
                  </div>
                  <input 
                    type="text"
                    required
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    placeholder="Paste TikTok Link Here (e.g., https://www.tiktok.com/@user/video/73...)"
                    className="w-full text-xs md:text-sm pl-11 pr-32 py-4 bg-slate-950 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 rounded-2xl text-slate-200 placeholder-slate-500 focus:outline-none transition-all font-mono"
                  />
                  <div className="absolute inset-y-1.5 right-1.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePasteFromClipboard}
                      title="Paste from clipboard"
                      className="px-2.5 py-2 hover:bg-slate-900 border border-slate-900 rounded-xl text-slate-400 hover:text-white transition-all text-xs flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">Paste</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isResolving}
                      className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-black font-black px-4 py-2 rounded-xl text-xs font-mono transition-all flex items-center gap-1 shadow-lg shadow-cyan-500/10 cursor-pointer h-full"
                    >
                      {isResolving ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Fetch</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Error Banner */}
                {resolveError && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 max-w-xl mx-auto rounded-xl bg-pink-500/5 border border-pink-500/20 text-pink-400 text-xs flex items-center gap-2 font-mono text-left"
                  >
                    <AlertCircle className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>{resolveError}</span>
                  </motion.div>
                )}
              </div>

              {/* Dynamic Loading Resolving State */}
              {isResolving && (
                <div className="bg-slate-950 border border-slate-900 rounded-2xl p-8 max-w-md mx-auto text-center space-y-4 shadow-xl">
                  <div className="relative flex items-center justify-center mx-auto w-16 h-16">
                    <div className="absolute w-full h-full border-2 border-cyan-400/10 border-t-cyan-400 rounded-full animate-spin"></div>
                    <div className="absolute w-12 h-12 border-2 border-pink-400/10 border-t-pink-400 rounded-full animate-[spin_1.5s_linear_infinite_reverse]"></div>
                    <Download className="w-5 h-5 text-cyan-400 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-bold text-white tracking-widest uppercase">FETCHING TIKTOK ASSETS...</p>
                    <p className="text-[11px] text-slate-500 font-mono">Bypassing watermark streams & audio layers</p>
                  </div>
                </div>
              )}

              {/* Resolved Video Output Result */}
              {videoData && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="max-w-4xl mx-auto w-full bg-slate-950/60 border border-slate-900 rounded-3xl p-4 md:p-6 shadow-2xl relative overflow-hidden"
                  id="resolved-download-card"
                >
                  {/* Highlight Glow Border */}
                  <div className="absolute top-0 left-0 w-24 h-0.5 bg-gradient-to-r from-cyan-400 to-pink-500"></div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* LEFT COLUMN: Visual Media (Embedded Player or Slideshow) (5 Cols) */}
                    <div className="md:col-span-5 space-y-3">
                      
                      {/* Live Media Box Container */}
                      <div className="relative aspect-[9/16] max-h-[480px] bg-black rounded-2xl overflow-hidden border border-slate-900 flex items-center justify-center group shadow-inner">
                        {videoData.play ? (
                          <video 
                            src={videoData.play} 
                            controls 
                            poster={videoData.cover || videoData.origin_cover}
                            className="w-full h-full object-contain relative z-10"
                            playsInline
                          />
                        ) : (
                          <img 
                            src={videoData.cover || videoData.origin_cover} 
                            alt="TikTok Cover" 
                            className="w-full h-full object-cover" 
                          />
                        )}
                        
                        {/* Overlay duration */}
                        {videoData.duration && (
                          <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono font-bold text-slate-300 border border-slate-800 z-20">
                            {Math.floor(videoData.duration / 60)}:{(videoData.duration % 60).toString().padStart(2, "0")} Sec
                          </div>
                        )}
                      </div>

                      {/* Video Stats view */}
                      <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono text-slate-400 bg-slate-950 p-2 rounded-xl border border-slate-900">
                        <div>
                          <p className="font-bold text-white text-[11px]">{formatCount(videoData.play_count)}</p>
                          <span>Views</span>
                        </div>
                        <div>
                          <p className="font-bold text-pink-400 text-[11px]">{formatCount(videoData.digg_count)}</p>
                          <span>Likes</span>
                        </div>
                        <div>
                          <p className="font-bold text-cyan-400 text-[11px]">{formatCount(videoData.comment_count)}</p>
                          <span>Replies</span>
                        </div>
                        <div>
                          <p className="font-bold text-teal-400 text-[11px]">{formatCount(videoData.share_count)}</p>
                          <span>Shares</span>
                        </div>
                      </div>

                    </div>

                    {/* RIGHT COLUMN: Download Buttons & Details (7 Cols) */}
                    <div className="md:col-span-7 flex flex-col justify-between space-y-6">
                      
                      {/* Creator Info */}
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 bg-slate-950 p-3 rounded-2xl border border-slate-900">
                          <img 
                            src={videoData.author?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
                            alt={videoData.author?.nickname} 
                            className="w-11 h-11 rounded-full border border-slate-800 object-cover"
                          />
                          <div className="flex-grow min-w-0">
                            <div className="flex items-center gap-1">
                              <h4 className="font-bold text-white text-xs truncate">{videoData.author?.nickname || "TikTok Creator"}</h4>
                              <span className="w-3.5 h-3.5 rounded-full bg-cyan-400 text-black text-[8px] font-bold flex items-center justify-center">✓</span>
                            </div>
                            <p className="text-[10px] font-mono text-slate-500 truncate">@{videoData.author?.unique_id || "tiktok_user"}</p>
                          </div>
                          <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-2.5 py-1 rounded-xl border border-slate-850">
                            Creator Profile
                          </span>
                        </div>

                        {/* Title Caption Description */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block">Caption / Description</span>
                          <p className="text-xs text-slate-200 leading-relaxed font-sans bg-slate-950 p-3 rounded-xl border border-slate-900 max-h-24 overflow-y-auto">
                            {videoData.title || "No description provided for this video."}
                          </p>
                        </div>
                      </div>

                      {/* DOWNLOAD BUTTONS PANEL */}
                      <div className="space-y-3 pt-4 border-t border-slate-900">
                        <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block">AVAILABLE DOWNLOAD LINKS</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          
                          {/* 1. Direct No Watermark Video (Preferred) */}
                          {videoData.play && (
                            <a 
                              href={videoData.play}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:brightness-110 text-black font-extrabold text-xs flex items-center justify-between gap-2 shadow-lg shadow-cyan-500/5 transition-all"
                            >
                              <span className="flex items-center gap-1.5 font-mono">
                                <Download className="w-4 h-4" />
                                MP4 No Watermark (HD)
                              </span>
                              <span className="bg-black/15 text-[9px] uppercase px-1.5 py-0.5 rounded font-bold font-mono">FAST</span>
                            </a>
                          )}

                          {/* Copy Link Button */}
                          {videoData.play && (
                            <button 
                              onClick={() => handleCopyText(videoData.play, "Direct Video Link")}
                              className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-cyan-400 font-bold text-xs flex items-center justify-between gap-2 transition-all cursor-pointer"
                              id="btn-copy-direct-link"
                            >
                              <span className="flex items-center gap-1.5 font-mono">
                                <Copy className="w-4 h-4 text-cyan-400" />
                                Copy Direct Link
                              </span>
                              <span className="bg-cyan-500/10 text-cyan-400 text-[9px] uppercase px-1.5 py-0.5 rounded font-bold font-mono">COPY</span>
                            </button>
                          )}

                          {/* 2. Audio Only MP3 */}
                          {videoData.music && (
                            <a 
                              href={videoData.music}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-white font-bold text-xs flex items-center justify-between gap-2 transition-all"
                            >
                              <span className="flex items-center gap-1.5 font-mono">
                                <Music className="w-4 h-4 text-pink-400" />
                                Extract MP3 Audio
                              </span>
                              <span className="bg-pink-500/10 text-pink-400 text-[9px] uppercase px-1.5 py-0.5 rounded font-bold font-mono">AUDIO</span>
                            </a>
                          )}

                          {/* 3. Watermarked Video Fallback */}
                          {videoData.wmplay && (
                            <a 
                              href={videoData.wmplay}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-3 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-850 text-slate-300 text-xs flex items-center gap-1.5 transition-all font-mono"
                            >
                              <Layers className="w-4 h-4 text-slate-400" />
                              Standard MP4 (With Watermark)
                            </a>
                          )}

                          {/* 4. HD Cover Art Thumbnail */}
                          {(videoData.origin_cover || videoData.cover) && (
                            <a 
                              href={videoData.origin_cover || videoData.cover}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-3 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-850 text-slate-300 text-xs flex items-center gap-1.5 transition-all font-mono"
                            >
                              <ImageIcon className="w-4 h-4 text-teal-400" />
                              Download Cover Image
                            </a>
                          )}

                        </div>

                        {/* Helper Tip for browsers */}
                        <div className="p-2 bg-slate-950 border border-slate-900 rounded-xl flex items-start gap-2 text-[10px] text-slate-500 leading-relaxed font-mono">
                          <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>Tip: On mobile devices, tap and hold the video and select "Save Link", or click the download button and tap the triple dots to choose "Download".</span>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* GALLERY: Multi-Image Slideshow Slides support (if available) */}
                  {videoData.images && videoData.images.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-slate-900 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-pink-400" />
                          TikTok Image Slideshow Posts ({videoData.images.length} Photos)
                        </span>
                        <span className="text-[10px] font-mono bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded">All Slides Detected</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 overflow-x-auto pb-2">
                        {videoData.images.map((imgUrl: string, idx: number) => (
                          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-900 bg-black group shadow-md flex items-center justify-center">
                            <img src={imgUrl} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                              <a 
                                href={imgUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="p-2 rounded-full bg-cyan-400 text-black font-bold text-xs"
                                title="Download image"
                              >
                                <Download className="w-4 h-4" />
                              </a>
                            </div>
                            <span className="absolute bottom-2 left-2 bg-black/80 backdrop-blur px-1.5 py-0.5 rounded text-[9px] font-mono text-slate-300">
                              #{idx + 1}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </motion.div>
              )}

              {/* History / Queue Grid */}
              {history.length > 0 && (
                <div className="space-y-4" id="recent-history-section">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-cyan-400" /> Your Recent Downloads ({history.length})
                    </span>
                    <button 
                      onClick={handleClearHistory}
                      className="text-[10px] font-mono text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear History
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {history.map((item, idx) => (
                      <div 
                        key={item.id + idx} 
                        className="bg-slate-950/60 border border-slate-900 rounded-2xl p-3 flex gap-3 items-center hover:border-slate-800 transition-all group"
                      >
                        <div className="relative w-12 h-20 bg-black rounded-lg overflow-hidden shrink-0 border border-slate-900">
                          <img src={item.cover} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-grow space-y-1">
                          <h4 className="text-xs text-white truncate font-semibold leading-tight">{item.title}</h4>
                          <p className="text-[10px] text-slate-500 truncate font-mono">@{item.authorId}</p>
                          <div className="flex items-center gap-1.5 pt-1">
                            <a 
                              href={item.downloadUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-[10px] text-cyan-400 font-mono hover:underline flex items-center gap-0.5"
                            >
                              <Download className="w-2.5 h-2.5" /> MP4
                            </a>
                            {item.musicUrl && (
                              <a 
                                href={item.musicUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-[10px] text-pink-400 font-mono hover:underline flex items-center gap-0.5"
                              >
                                <Music className="w-2.5 h-2.5" /> MP3
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Marketing features / FAQs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10" id="marketing-cards">
                {config.landingPageContent.features.map((feat, idx) => (
                  <div key={feat.id || idx} className="p-5 rounded-2xl bg-slate-950/40 border border-slate-900 hover:border-slate-800 transition-all space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-cyan-500/5 to-transparent rounded-bl-full"></div>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500/10 to-pink-500/10 text-white border border-cyan-500/20 flex items-center justify-center font-bold font-mono text-xs">
                      {idx + 1}
                    </div>
                    <h3 className="font-bold text-white text-sm">{feat.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                  </div>
                ))}
              </div>

              {/* Urdu FAQs Block */}
              <div className="p-6 bg-slate-950/40 border border-slate-900 rounded-3xl space-y-4">
                <h3 className="text-sm font-bold font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" /> TokVexa Questions & Answers
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {config.landingPageContent.faq.map((item, idx) => (
                    <div key={item.id || idx} className="p-4 bg-black/60 rounded-xl border border-slate-900 space-y-2">
                      <h4 className="text-xs font-bold text-white flex items-start gap-1.5">
                        <span className="text-pink-400 font-mono">Q.</span>
                        <span>{item.q}</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed pl-4 border-l border-slate-800">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

        </div>

      </main>

      {/* Aesthetic minimalistic dark Footer */}
      <footer className="bg-black border-t border-slate-950 text-slate-600 text-center py-10 px-4 mt-12 relative z-10" id="app-footer">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex justify-center items-center space-x-2">
            <TokVexaLogo className="w-6 h-6 opacity-60" />
            <span className="font-sans font-bold text-slate-300 text-sm">TokVexa</span>
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed font-mono">
            TikTok without watermark video downloader free companion tool. Fully indexable dynamically on Google Search Console.
          </p>
          
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-mono text-slate-600">
            <span>Sitemap: <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-slate-400">/sitemap.xml</a></span>
            <span>•</span>
            <span>Robots: <a href="/robots.txt" target="_blank" rel="noreferrer" className="hover:text-slate-400">/robots.txt</a></span>
            <span>•</span>
            <span>Verification: <span className="text-slate-500">/google{gscVerCode}.html</span></span>
          </div>

          <p className="text-[10px] text-slate-700">© 2026 TokVexa Media Labs. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
