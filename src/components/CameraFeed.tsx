import { useRef, useState, useEffect } from 'react';
import { Play, Pause, Maximize, Volume2, VolumeX, AlertCircle, CameraOff, Loader2, RefreshCw } from 'lucide-react';
import type { Camera } from '@/types';

export function CameraFeed({ camera, compact = false }: { camera: Camera; compact?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timestamp, setTimestamp] = useState(new Date());
  const [showOverlay, setShowOverlay] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTimestamp(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Reset error/loading state when retryKey changes or camera changes
  useEffect(() => {
    setVideoError(false);
    setLoading(true);
  }, [retryKey, camera.id]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
        setPlaying(false);
      } else {
        videoRef.current.play().catch(() => setVideoError(true));
        setPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  const goFullscreen = () => {
    const container = videoRef.current?.parentElement;
    if (container?.requestFullscreen) {
      container.requestFullscreen();
    }
  };

  const handleVideoError = () => {
    setVideoError(true);
    setLoading(false);
  };

  const handleLoadedData = () => {
    setLoading(false);
    setVideoError(false);
  };

  const handleRetry = () => {
    setVideoError(false);
    setLoading(true);
    setRetryKey((k) => k + 1);
    // Attempt to reload the video element
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play().catch(() => setVideoError(true));
      }
    }, 100);
  };

  const isHighRisk = camera.aiStatus === 'high_risk';
  const isMonitoring = camera.aiStatus === 'monitoring';
  const isPaused = camera.aiStatus === 'paused' || camera.status === 'disabled' || camera.status === 'offline';

  return (
    <div className="relative bg-slate-900 rounded-xl overflow-hidden group" style={{ aspectRatio: '16/9' }}>
      {/* Video element — always rendered when not paused, hidden if error */}
      {!isPaused && (
        <video
          key={`${camera.id}-${retryKey}`}
          ref={videoRef}
          src={camera.videoUrl}
          autoPlay
          loop
          muted={muted}
          playsInline
          onError={handleVideoError}
          onLoadedData={handleLoadedData}
          onWaiting={() => setLoading(true)}
          onPlaying={() => setLoading(false)}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ display: videoError ? 'none' : 'block' }}
        />
      )}

      {/* Loading state */}
      {loading && !isPaused && !videoError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <Loader2 size={32} className="animate-spin" />
            <p className="text-sm">Loading demo footage...</p>
          </div>
        </div>
      )}

      {/* Video error fallback with retry button */}
      {videoError && !isPaused && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
          <div className="flex flex-col items-center gap-3 text-slate-400 text-center px-4">
            <AlertCircle size={36} />
            <div>
              <p className="text-sm font-semibold text-slate-300">CAMERA DEMO FEED UNAVAILABLE</p>
              <p className="text-xs text-slate-500 mt-1">Demo footage could not be loaded.</p>
            </div>
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 px-4 py-2 mt-1 text-xs font-medium text-blue-300 bg-blue-900/40 hover:bg-blue-900/60 rounded-lg transition-colors border border-blue-700/40"
            >
              <RefreshCw size={14} /> Retry Video
            </button>
          </div>
        </div>
      )}

      {/* Camera disabled/offline */}
      {isPaused && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
          <div className="flex flex-col items-center gap-3 text-slate-400 text-center px-4">
            <CameraOff size={36} />
            <div>
              <p className="text-sm font-semibold text-slate-300">CAMERA FEED UNAVAILABLE</p>
              <p className="text-xs text-slate-500 mt-1">
                {camera.status === 'disabled'
                  ? `Disabled — ${camera.disabledReason || 'No reason provided'}`
                  : camera.status === 'offline'
                    ? 'Camera feed unavailable. The system could not determine whether it was manually disabled.'
                    : 'Camera is offline'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI Scan overlay */}
      {!isPaused && !videoError && showOverlay && (
        <>
          {/* Scan line */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute left-0 right-0 h-0.5 bg-blue-400/30 animate-scan-line" />
          </div>

          {/* Detection box */}
          {camera.detectionBox && (isHighRisk || isMonitoring) && (
            <div
              className={`absolute border-2 rounded-md animate-detection-box pointer-events-none ${
                isHighRisk ? 'border-red-500' : 'border-amber-500'
              }`}
              style={{
                left: `${camera.detectionBox.x}%`,
                top: `${camera.detectionBox.y}%`,
                width: `${camera.detectionBox.w}%`,
                height: `${camera.detectionBox.h}%`,
              }}
            >
              <div className={`absolute -top-6 left-0 text-xs font-bold px-2 py-0.5 rounded ${
                isHighRisk ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
              }`}>
                {isHighRisk ? 'RISK DETECTED' : 'MONITORING'}
              </div>
              {/* Corner markers */}
              <div className={`absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 ${isHighRisk ? 'border-red-400' : 'border-amber-400'}`} />
              <div className={`absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 ${isHighRisk ? 'border-red-400' : 'border-amber-400'}`} />
              <div className={`absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 ${isHighRisk ? 'border-red-400' : 'border-amber-400'}`} />
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 ${isHighRisk ? 'border-red-400' : 'border-amber-400'}`} />
            </div>
          )}
        </>
      )}

      {/* Top overlay bar */}
      <div className="absolute top-0 left-0 right-0 p-3 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-white bg-black/40 px-2 py-1 rounded-md">
            <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-slate-400' : isHighRisk ? 'bg-red-500 animate-pulse' : 'bg-green-500 animate-pulse'}`} />
            {isPaused ? 'OFFLINE' : 'LIVE'}
          </span>
          <span className="text-xs font-medium text-blue-200 bg-blue-900/60 px-2 py-1 rounded-md">
            DEMO CAMERA
          </span>
        </div>
        <div className="text-xs text-white/80 font-mono">
          {timestamp.toLocaleString('en-IN', { hour12: false })}
        </div>
      </div>

      {/* Bottom overlay bar */}
      {!isPaused && (
        <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10"
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={toggleMute}
              className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10"
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              onClick={() => setShowOverlay(!showOverlay)}
              className="text-xs text-white/80 hover:text-white px-2 py-1 rounded-md hover:bg-white/10 transition-colors"
            >
              {showOverlay ? 'Hide Overlay' : 'Show Overlay'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/60">{camera.currentViewers} viewing</span>
            <button
              onClick={goFullscreen}
              className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10"
            >
              <Maximize size={18} />
            </button>
          </div>
        </div>
      )}

      {/* AI Status badge */}
      <div className="absolute top-12 right-3 pointer-events-none">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
          isPaused ? 'bg-slate-600 text-slate-300' :
          isHighRisk ? 'bg-red-500 text-white animate-pulse' :
          isMonitoring ? 'bg-amber-500 text-white' :
          'bg-green-500 text-white'
        }`}>
          {isPaused ? 'AI PAUSED' : 'DEMO MODE / AI ANALYSIS ACTIVE'}
        </span>
      </div>
    </div>
  );
}
