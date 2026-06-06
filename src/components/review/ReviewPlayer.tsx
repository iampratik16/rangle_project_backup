import { usePlayer } from '../../context/PlayerContext';
import { mmss } from '../../lib/utils';
import Icon from './Icon';

/* Floating audio player — the approved design's player, wired to the real
   <audio> element through PlayerContext (so it actually plays the call). */
export default function ReviewPlayer({ id, lang }: { id: string; lang: string }) {
  const { audioRef, currentTime, duration, isPlaying, seekTo } = usePlayer();

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  const skip = (delta: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(duration || el.duration || 0, el.currentTime + delta));
  };

  const onTrack = (e: React.MouseEvent<HTMLDivElement>) => {
    const rc = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rc.left) / rc.width;
    if (duration) seekTo(Math.max(0, Math.min(1, frac)) * duration);
  };

  const pct = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player">
      <div className="player__id"><b>{id}</b><span>{lang}</span></div>
      <div className="player__row">
        <button className="player__play" onClick={toggle} title={isPlaying ? 'Pause' : 'Play'}>
          <Icon name={isPlaying ? 'pause' : 'play'} size={20} />
        </button>
        <button className="player__skip" onClick={() => skip(-10)} title="Back 10s">−10</button>
        <div className="player__track" onClick={onTrack}>
          <span className="player__fill" style={{ width: pct + '%' }} />
        </div>
        <button className="player__skip" onClick={() => skip(10)} title="Forward 10s">+10</button>
        <span className="player__time">{mmss(currentTime)} / {duration ? mmss(duration) : '--:--'}</span>
      </div>
    </div>
  );
}
