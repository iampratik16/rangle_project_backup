import { usePlayer } from '../../context/PlayerContext';
import { mmss } from '../../lib/utils';

interface Props {
  /** Short label shown above the controls, e.g. the call id. */
  title?: string;
  subtitle?: string;
}

/**
 * Floating mini audio player, fixed to the bottom-right of the viewport so it
 * stays visible while scrolling. Reflects the shared PlayerContext, so clicking
 * any seek/play button in the page is mirrored here — play, pause, scrub.
 */
export default function AtelierPlayerBar({ title, subtitle }: Props) {
  const { audioRef, currentTime, duration, isPlaying, seekTo, setPlaying } = usePlayer();

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
    else { el.pause(); setPlaying(false); }
  };

  const skip = (delta: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(duration || el.duration || 0, el.currentTime + delta));
  };

  const onScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / rect.width;
    seekTo(Math.max(0, Math.min(duration, frac * duration)));
  };

  const pct = duration ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        zIndex: 50,
        width: 320,
        background: '#FFFDF8',
        border: '1px solid #E8DABD',
        borderRadius: 16,
        boxShadow: '0 8px 28px rgba(70,38,15,0.16)',
        padding: '14px 16px',
        fontFamily: 'Inter Tight, sans-serif',
      }}
    >
      {(title || subtitle) && (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10, minWidth: 0 }}>
          {title && (
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600, color: '#1A0F08', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title}
            </span>
          )}
          {subtitle && (
            <span style={{ fontSize: 11, color: '#8F7354', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {subtitle}
            </span>
          )}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Back 10s */}
        <button
          onClick={() => skip(-10)}
          title="Back 10s"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#8F7354', fontSize: 11, fontFamily: 'Inter Tight, sans-serif', fontWeight: 600, padding: 0, lineHeight: 1 }}
        >
          −10
        </button>

        {/* Play / pause */}
        <button
          onClick={toggle}
          title={isPlaying ? 'Pause' : 'Play'}
          style={{
            width: 40, height: 40, flexShrink: 0, borderRadius: '50%',
            background: '#1A0F08', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#E6B740', boxShadow: '0 2px 6px rgba(70,38,15,0.2)',
          }}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z" /></svg>
          )}
        </button>

        {/* Forward 10s */}
        <button
          onClick={() => skip(10)}
          title="Forward 10s"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#8F7354', fontSize: 11, fontFamily: 'Inter Tight, sans-serif', fontWeight: 600, padding: 0, lineHeight: 1 }}
        >
          +10
        </button>

        {/* Progress + time */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            onClick={onScrub}
            style={{ height: 6, borderRadius: 3, background: '#EFE3CB', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
          >
            <div style={{ position: 'absolute', inset: 0, width: `${pct}%`, background: '#E08A2A', borderRadius: 3, transition: 'width 80ms linear' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8F7354' }}>
            <span>{mmss(currentTime)}</span>
            <span>{mmss(duration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
