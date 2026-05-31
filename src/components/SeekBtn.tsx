import { usePlayer } from '../context/PlayerContext';
import { mmss } from '../lib/utils';

interface Props {
  sec: number | undefined | null;
  label?: string;
}

export default function SeekBtn({ sec, label }: Props) {
  const { currentTime, seekTo } = usePlayer();
  if (sec == null) return null;
  const active = Math.abs(currentTime - sec) < 3;

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(e) => { e.stopPropagation(); seekTo(sec); }}
      onKeyDown={(e) => e.key === 'Enter' && seekTo(sec)}
      className={`ts ${active ? 'ts-active' : ''}`}
      title={`Jump to ${mmss(sec)}`}
    >
      {active ? '◉' : '▶'} {label ?? mmss(sec)}
    </span>
  );
}
