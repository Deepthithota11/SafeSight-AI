import { useRef, useState, useEffect } from 'react';
import { Play, Pause, Maximize, Volume2, VolumeX, AlertTriangle, ShieldCheck, ShieldAlert, Target, Activity, RefreshCw, Radio } from 'lucide-react';

export type DemoType = 'normal' | 'suspicious_high' | 'loitering' | 'suspicious_moderate';
type DemoPhase = 'normal' | 'person_detected' | 'loitering' | 'suspicious' | 'high_risk';

interface TimelineEvent {
  time: string;
  label: string;
  type: 'info' | 'warning' | 'critical';
}

interface PhaseConfig {
  badge: string;
  badgeClass: string;
  boxColor: string | null;
  riskLabel: string;
  riskColor: string;
  ringClass: string;
  confidence: number;
  boxLabel: string;
}

const PHASE_CONFIG: Record<DemoPhase, PhaseConfig> = {
  normal: {
    badge: 'NORMAL ACTIVITY',
    badgeClass: 'bg-green-500 text-white',
    boxColor: null,
    riskLabel: 'SAFE',
    riskColor: 'text-green-400',
    ringClass: 'ring-1 ring-slate-700',
    confidence: 0,
    boxLabel: '',
  },
  person_detected: {
    badge: 'PERSON DETECTED',
    badgeClass: 'bg-yellow-500 text-slate-900',
    boxColor: 'border-yellow-400',
    riskLabel: 'LOW',
    riskColor: 'text-yellow-400',
    ringClass: 'ring-1 ring-slate-700',
    confidence: 96,
    boxLabel: 'PERSON',
  },
  loitering: {
    badge: 'LOITERING DETECTED',
    badgeClass: 'bg-amber-500 text-white',
    boxColor: 'border-amber-500',
    riskLabel: 'MEDIUM',
    riskColor: 'text-amber-400',
    ringClass: 'ring-2 ring-amber-500/40',
    confidence: 85,
    boxLabel: 'LOITERING',
  },
  suspicious: {
    badge: 'SUSPICIOUS ACTIVITY',
    badgeClass: 'bg-amber-500 text-white',
    boxColor: 'border-amber-500',
    riskLabel: 'MEDIUM',
    riskColor: 'text-amber-400',
    ringClass: 'ring-2 ring-amber-500/40',
    confidence: 88,
    boxLabel: 'SUSPICIOUS',
  },
  high_risk: {
    badge: 'RISK DETECTED',
    badgeClass: 'bg-red-500 text-white animate-pulse',
    boxColor: 'border-red-500',
    riskLabel: 'HIGH',
    riskColor: 'text-red-400',
    ringClass: 'ring-4 ring-red-500/60 shadow-[0_0_40px_rgba(239,68,68,0.4)]',
    confidence: 94,
    boxLabel: 'RISK DETECTED',
  },
};

const DEMO_PHASES: Record<DemoType, { startSec: number; phase: DemoPhase; label: string; type: 'info' | 'warning' | 'critical' }[]> = {
  normal: [
    { startSec: 0, phase: 'normal', label: 'NORMAL ACTIVITY — SAFE', type: 'info' },
  ],
  suspicious_high: [
    { startSec: 0, phase: 'normal', label: 'NORMAL ACTIVITY — SAFE', type: 'info' },
    { startSec: 5, phase: 'person_detected', label: 'PERSON DETECTED', type: 'info' },
    { startSec: 10, phase: 'suspicious', label: 'SUSPICIOUS ACTIVITY DETECTED', type: 'warning' },
    { startSec: 15, phase: 'high_risk', label: 'HIGH RISK ALERT GENERATED', type: 'critical' },
  ],
  loitering: [
    { startSec: 0, phase: 'normal', label: 'NORMAL ACTIVITY — SAFE', type: 'info' },
    { startSec: 5, phase: 'person_detected', label: 'PERSON DETECTED', type: 'info' },
    { startSec: 10, phase: 'loitering', label: 'LOITERING DETECTED — MONITORING', type: 'warning' },
  ],
  suspicious_moderate: [
    { startSec: 0, phase: 'normal', label: 'NORMAL ACTIVITY — SAFE', type: 'info' },
    { startSec: 5, phase: 'person_detected', label: 'PERSON DETECTED', type: 'info' },
    { startSec: 10, phase: 'suspicious', label: 'SUSPICIOUS ACTIVITY DETECTED', type: 'warning' },
  ],
};

const getPhaseAt = (demoType: DemoType, elapsed: number): DemoPhase => {
  const phases = DEMO_PHASES[demoType];
  let current: DemoPhase = phases[0].phase;
  for (const p of phases) {
    if (elapsed >= p.startSec) current = p.phase;
  }
  return current;
};

export function CctvDemoPlayer({ videoSrc, demoType, cameraId, cameraName, cameraLocation }: {
  videoSrc: string;
  demoType: DemoType;
  cameraId: string;
  cameraName: string;
  cameraLocation: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevPhaseRef = useRef<DemoPhase>('normal');

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [phase, setPhase] = useState<DemoPhase>('normal');
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [timestamp, setTimestamp] = useState(new Date());
  const [retryKey, setRetryKey] = useState(0);

  const hasTimeline = demoType !== 'normal';
  const config = PHASE_CONFIG[phase];
  const showDetectionBox = config.boxColor !== null;
  const showAlertOverlay = phase === 'high_risk';
  const showOverlay = !videoError && !autoplayBlocked;

  useEffect(() => {
    const interval = setInterval(() => setTimestamp(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      setVideoError(false);
      setLoading(true);
      setTimeline([]);
      setPhase('normal');
      prevPhaseRef.current = 'normal';
      videoRef.current.load();
      videoRef.current.play()
        .then(() => { setPlaying(true); setLoading(false); setAutoplayBlocked(false); })
        .catch(() => { setAutoplayBlocked(true); setLoading(false); });
    }
  }, [retryKey]);

  useEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const onTimeUpdate = () => {
      const t = video.currentTime;
      setElapsed(t);
      const newPhase = getPhaseAt(demoType, t);
      if (prevPhaseRef.current !== newPhase) {
        prevPhaseRef.current = newPhase;
        setPhase(newPhase);
        if (demoType !== 'normal') {
          const phaseInfo = DEMO_PHASES[demoType].find((p) => p.phase === newPhase);
          if (phaseInfo) {
            const timeStr = new Date().toLocaleTimeString('en-GB', { hour12: false });
            setTimeline((tl) => [...tl, { time: timeStr, label: phaseInfo.label, type: phaseInfo.type }].slice(-8));
          }
        }
      }
    };
    video.addEventListener('timeupdate', onTimeUpdate);
    return () => video.removeEventListener('timeupdate', onTimeUpdate);
  }, [demoType, retryKey]);

  const startDemo = () => setRetryKey((k) => k + 1);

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
    if (containerRef.current?.requestFullscreen) {
      containerRef.current.requestFullscreen();
    }
  };

  const handleRetry = () => setRetryKey((k) => k + 1);

  const boxX = 30 + Math.sin(elapsed * 0.5) * 5;
  const boxY = 25 + Math.cos(elapsed * 0.3) * 3;

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className={`relative bg-slate-950 rounded-xl overflow-hidden group transition-all duration-500 ${config.ringClass}`}
        style={{ aspectRatio: '16/9' }}
      >
        <video
          key={retryKey}
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted={muted}
          playsInline
          onError={() => { setVideoError(true); setLoading(false); setAutoplayBlocked(false); }}
          onLoadedData={() => { setLoading(false); setVideoError(false); }}
          onPlaying={() => { setPlaying(true); setLoading(false); setAutoplayBlocked(false); }}
          onPause={() => setPlaying(false)}
          onWaiting={() => setLoading(true)}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ display: videoError || autoplayBlocked ? 'none' : 'block' }}
        />

        {loading && !videoError && !autoplayBlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm">Loading demo footage...</p>
            </div>
          </div>
        )}

        {autoplayBlocked && !videoError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 gap-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Radio size={20} />
              <span className="text-sm font-medium">AI Detection Demo — Ready</span>
            </div>
            <button
              onClick={startDemo}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-lg shadow-blue-900/50"
            >
              <Play size={18} /> START AI DEMO
            </button>
            <p className="text-xs text-slate-600 max-w-sm text-center">
              Click to start the CCTV demo video with simulated AI detection overlays.
            </p>
          </div>
        )}

        {videoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            <div className="flex flex-col items-center gap-3 text-slate-400 text-center px-4">
              <AlertTriangle size={36} />
              <div>
                <p className="text-sm font-semibold text-slate-300">CAMERA DEMO FEED UNAVAILABLE</p>
                <p className="text-xs text-slate-500 mt-1">
                  Place a video file at <code className="text-blue-400">{videoSrc}</code>
                </p>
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

        {showOverlay && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute left-0 right-0 h-0.5 bg-blue-400/20 animate-scan-line" />
          </div>
        )}

        {showDetectionBox && showOverlay && (
          <div
            className={`absolute border-2 rounded-md animate-detection-box pointer-events-none transition-all duration-500 ${config.boxColor}`}
            style={{ left: `${boxX}%`, top: `${boxY}%`, width: '28%', height: '50%' }}
          >
            <div className={`absolute -top-7 left-0 text-xs font-bold px-2 py-0.5 rounded whitespace-nowrap ${config.badgeClass}`}>
              {config.boxLabel} · {config.confidence}%
            </div>
            <div className={`absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 ${config.boxColor}`} />
            <div className={`absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 ${config.boxColor}`} />
            <div className={`absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 ${config.boxColor}`} />
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 ${config.boxColor}`} />
          </div>
        )}

        {showOverlay && (
          <div className="absolute top-0 left-0 right-0 p-3 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent pointer-events-none">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-white bg-red-600 px-2 py-1 rounded-md">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
              <span className="text-xs font-medium text-blue-200 bg-blue-900/70 px-2 py-1 rounded-md">
                AI ANALYSIS ACTIVE
              </span>
            </div>
            <div className="text-xs text-white/80 font-mono">
              {timestamp.toLocaleString('en-GB', { hour12: false })}
            </div>
          </div>
        )}

        {showOverlay && (
          <div className="absolute top-12 left-3 pointer-events-none">
            <p className="text-xs font-bold text-white/90 drop-shadow-lg">{cameraId.toUpperCase()} — {cameraName}</p>
            <p className="text-[10px] text-white/60 drop-shadow-lg">{cameraLocation}</p>
          </div>
        )}

        {showOverlay && (
          <div className="absolute top-12 right-3 pointer-events-none">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${config.badgeClass}`}>
              {config.badge}
            </span>
          </div>
        )}

        {showAlertOverlay && showOverlay && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-red-600/90 text-white px-6 py-3 rounded-lg flex items-center gap-3 shadow-2xl animate-pulse">
              <AlertTriangle size={24} />
              <div>
                <p className="text-sm font-bold">SUSPICIOUS ACTIVITY DETECTED</p>
                <p className="text-xs">Risk Level: HIGH · Confidence: 94% · Restricted Zone Intrusion</p>
              </div>
            </div>
          </div>
        )}

        {showOverlay && (
          <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10">
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={toggleMute} className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10">
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button onClick={startDemo} className="flex items-center gap-1.5 text-xs text-white/80 hover:text-white px-2 py-1 rounded-md hover:bg-white/10 transition-colors">
                <RefreshCw size={14} /> Restart Demo
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/60 font-mono">{elapsed.toFixed(1)}s</span>
              <button onClick={goFullscreen} className="text-white hover:text-blue-300 transition-colors p-1.5 rounded-lg hover:bg-white/10">
                <Maximize size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          {phase === 'high_risk' ? <ShieldAlert size={20} className="text-red-500" /> :
           phase === 'suspicious' || phase === 'loitering' ? <AlertTriangle size={20} className="text-amber-500" /> :
           <ShieldCheck size={20} className="text-green-500" />}
          <div>
            <p className="text-xs text-slate-500">Threat Level</p>
            <p className={`text-sm font-bold ${config.riskColor}`}>{config.riskLabel}</p>
          </div>
        </div>
        <div className="h-8 w-px bg-slate-200" />
        <div className="flex items-center gap-2">
          <Activity size={20} className="text-slate-400" />
          <div>
            <p className="text-xs text-slate-500">AI Status</p>
            <p className="text-sm font-semibold text-slate-700">AI Detection Demo — Active</p>
          </div>
        </div>
        {showDetectionBox && (
          <>
            <div className="h-8 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <Target size={20} className="text-slate-400" />
              <div>
                <p className="text-xs text-slate-500">Confidence</p>
                <p className="text-sm font-bold text-slate-700">{config.confidence}%</p>
              </div>
            </div>
          </>
        )}
        <div className="ml-auto">
          <button
            onClick={startDemo}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <RefreshCw size={16} /> Restart Demo
          </button>
        </div>
      </div>

      {hasTimeline && timeline.length > 0 && (
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700">
          <h4 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Activity size={14} /> EVENT TIMELINE
          </h4>
          <div className="space-y-2">
            {timeline.map((evt, i) => (
              <div key={i} className="flex items-center gap-3 text-xs">
                <span className="text-slate-500 font-mono w-20">{evt.time}</span>
                <span className={`w-2 h-2 rounded-full ${
                  evt.type === 'critical' ? 'bg-red-500' : evt.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />
                <span className={
                  evt.type === 'critical' ? 'text-red-400 font-semibold' :
                  evt.type === 'warning' ? 'text-amber-400 font-medium' :
                  'text-slate-300'
                }>
                  {evt.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <Radio size={16} className="text-blue-600 shrink-0" />
        <p className="text-xs text-blue-700">
          <span className="font-semibold">AI Detection Demo</span> — Detection overlays are simulated based on the video timeline, not by a real AI model.
        </p>
      </div>
    </div>
  );
}
