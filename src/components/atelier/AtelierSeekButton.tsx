import { usePlayer } from '../../context/PlayerContext';
import { mmss } from '../../lib/utils';

interface Props {
  /** Timestamp to seek to, in seconds. Renders nothing if null/undefined. */
  sec: number | undefined | null;
  /** Optional text instead of the mm:ss timestamp. */
  label?: string;
}

/**
 * Cream/gold seek-and-play pill, matching the Atelier aesthetic. Clicking it
 * jumps the audio to `sec` and starts playing, so feedback can be checked
 * against the moment it refers to. Highlights while that moment is playing.
 */
export default function AtelierSeekButton({ sec, label }: Props) {
  const { currentTime, seekTo } = usePlayer();
  if (sec == null) return null;
  const active = Math.abs(currentTime - sec) < 3;

  return (
    <button
      onClick={(e) => { e.stopPropagation(); seekTo(sec); }}
      title={`Play from ${mmss(sec)}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 999,
        border: `1px solid ${active ? '#E08A2A' : '#E8DABD'}`,
        background: active ? '#F6E4C6' : '#FBF5EA',
        color: active ? '#9A5B12' : '#8F7354',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 11,
        fontWeight: 500,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background 120ms, border-color 120ms, color 120ms',
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#F6EDD8'; e.currentTarget.style.color = '#473120'; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = '#FBF5EA'; e.currentTarget.style.color = '#8F7354'; } }}
    >
      <span style={{ fontSize: active ? 9 : 8, lineHeight: 1 }}>{active ? '◉' : '▶'}</span>
      {label ?? mmss(sec)}
    </button>
  );
}
