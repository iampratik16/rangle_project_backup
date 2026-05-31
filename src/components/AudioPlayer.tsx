import { useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { mmss, shortId } from '../lib/utils';

interface Props { src: string; callId: string; score?: number; }

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white ml-0.5">
      <polygon points="5,3 19,12 5,21" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
      <rect x="5" y="3" width="4" height="18" rx="1"/>
      <rect x="15" y="3" width="4" height="18" rx="1"/>
    </svg>
  );
}

export default function AudioPlayer({ src, callId, score }: Props) {
  const { audioRef, currentTime, duration, isPlaying, setCurrentTime, setPlaying, setDuration } = usePlayer();

  // Reset on call change
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [callId]);

  const pct = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;
  const scoreColor = score == null ? '' : score >= 8 ? 'text-emerald-400' : score >= 6 ? 'text-green-400' : score >= 4 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="bg-zinc-950 select-none">
      {/* hidden audio element */}
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setCurrentTime(0); }}
      />

      <div className="flex items-center gap-4 px-4 py-2.5">
        {/* play/pause */}
        <button
          onClick={() => {
            const el = audioRef.current;
            if (!el) return;
            if (isPlaying) { el.pause(); }
            else { el.play().catch(() => {}); }
          }}
          className="w-9 h-9 flex-shrink-0 rounded-full bg-white/10 hover:bg-white/20 active:scale-95
                     flex items-center justify-center transition-all duration-100 border border-white/10"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        {/* call id + progress */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-mono text-zinc-500 tracking-wide">{shortId(callId)}</span>
            <div className="flex items-center gap-2">
              {score != null && <span className={`text-sm font-bold ${scoreColor}`}>{score}/10</span>}
              <span className="text-[11px] font-mono text-zinc-500">
                {mmss(currentTime)} / {duration > 0 ? mmss(duration) : '--:--'}
              </span>
            </div>
          </div>

          {/* progress track */}
          <div
            className="relative h-1 bg-white/10 rounded-full cursor-pointer group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              const el = audioRef.current;
              if (el && duration > 0) { el.currentTime = ratio * duration; }
            }}
          >
            <div
              className="absolute inset-y-0 left-0 bg-white/60 group-hover:bg-white rounded-full transition-colors duration-100"
              style={{ width: `${pct}%` }}
            />
            {/* scrubber thumb */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ left: `${pct}%`, transform: 'translate(-50%,-50%)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
