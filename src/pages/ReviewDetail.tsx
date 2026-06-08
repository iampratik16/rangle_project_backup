import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { audioUrl } from '../lib/utils';
import { PlayerProvider, usePlayer } from '../context/PlayerContext';
import { buildReview } from '../components/review/buildReview';
import SummaryMatrix from '../components/review/SummaryMatrix';
import SectionDetail from '../components/review/SectionDetail';
import ReviewPlayer from '../components/review/ReviewPlayer';
import Icon from '../components/review/Icon';
import logo from '../assets/logo.png';
import '../styles/review.css';

const calls = callsRaw as unknown as Call[];

/* circular score gauge for the header (0–10) — saffron ring per design */
function GaugeRing({ value, max = 10, size = 132 }: { value: number; max?: number; size?: number }) {
  const r = (size - 14) / 2, c = 2 * Math.PI * r, frac = Math.max(0, Math.min(1, value / max));
  return (
    <div className="gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ivory-200)" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--saffron-500)" strokeWidth="5"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 900ms var(--ease-emphasis)' }} />
      </svg>
      <div className="gauge__t"><div className="gauge__v">{value}</div><div className="gauge__d">/ {max}</div></div>
    </div>
  );
}

function AudioMount({ src }: { src: string }) {
  const { audioRef, setCurrentTime, setDuration, setPlaying } = usePlayer();
  return (
    <audio
      ref={audioRef}
      src={src}
      preload="metadata"
      style={{ display: 'none' }}
      onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
      onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); setCurrentTime(0); }}
    />
  );
}

function ReviewInner({ call }: { call: Call }) {
  const { seekTo } = usePlayer();
  const review = useMemo(() => buildReview(call), [call]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = review.sections.find(s => s.id === activeId) ?? null;
  const onSelect = (id: string) => setActiveId(cur => (cur === id ? null : id));
  const close = () => setActiveId(null);

  const m = review.meta;

  return (
    <div className="review-root">
      <AudioMount src={audioUrl(call.id)} />
      <div className="shell" data-open={!!active}>
        {/* ── icon rail ── */}
        <nav className="rail">
          <Link to="/" className="rail__logo" title="Radlabs"><img src={logo} alt="Radlabs" /></Link>
          <Link to="/" className="rail__btn" aria-current="true" title="Calls"><Icon name="phone" size={20} /></Link>
          <div className="rail__sp" />
          <button className="rail__btn" title="Settings"><Icon name="settings" size={20} /></button>
          <div className="rail__me">RL</div>
        </nav>

        {/* ── main scroll column ── */}
        <main className="main">
          <div className="topbar">
            <div className="topbar__crumb">
              <Link to="/">All calls</Link><span>—</span>
              <span className="topbar__id">{m.id}</span>
              {m.lang && <><span>·</span><span>{m.lang}</span></>}
              <span>·</span>
              <span className={call.asr_aligned ? 'topbar__asr' : undefined}>{m.source}</span>
            </div>
            <div className="topbar__actions">
              <button className="btn"><Icon name="share" size={16} />Share</button>
              <button className="btn btn--dark">Set next step</button>
            </div>
          </div>

          {/* review header — Call review topic: title + chips + gauge (top of page) */}
          <div className="review">
            <div className="review__top">
              <div className="review__main">
                <span className="eyebrow">Call review</span>
                <h1 className="review__title">{m.title}</h1>
                <div className="chips">
                  {m.chips.map((c, i) => (
                    <span className={'chip' + (i === 0 ? ' chip--live' : '')} key={i}>{i === 0 && <i className="chip__dot" />}{c}</span>
                  ))}
                </div>
              </div>
              <GaugeRing value={m.score} />
            </div>
            <hr className="review__sep" />
          </div>

          {/* section matrix — table view */}
          <div className="matrix-head">
            <h2>Section breakdown</h2>
            <span className="hint">Every parameter at a glance — click any row for the full analysis →</span>
          </div>
          <div className="matrix-wrap">
            <SummaryMatrix review={review} activeId={activeId} onSelect={onSelect} />
          </div>

          {/* call details — Call ID, next action, strengths, improve, signals (below the table) */}
          <div className="review review--details">
            <hr className="review__sep" style={{ margin: '0 0 8px' }} />
            <div className="field">
              <div className="field__label">Call ID</div>
              <div className="field__id">{m.idShort}</div>
            </div>
            {m.nextAction && m.nextAction !== '—' && (
              <div className="field">
                <div className="field__label">Recommended next action</div>
                <p>{m.nextAction}</p>
              </div>
            )}
            {m.strengths.length > 0 && (
              <div className="field">
                <div className="field__label">Rep strengths</div>
                <ul className="bullets">{m.strengths.map((s, i) => <li key={i}><span className="mk mk--up">↑</span>{s}</li>)}</ul>
              </div>
            )}
            {m.improve.length > 0 && (
              <div className="field">
                <div className="field__label">Areas to improve</div>
                <ul className="bullets">{m.improve.map((s, i) => <li key={i}><span className="mk mk--down">↓</span>{s}</li>)}</ul>
              </div>
            )}
            {m.signals.length > 0 && (
              <div className="field">
                <div className="field__label">Buying signals</div>
                <ul className="bullets">{m.signals.map((s, i) => <li key={i}><span className="mk mk--dot">◆</span>{s}</li>)}</ul>
              </div>
            )}
          </div>
        </main>

        {/* ── detail drawer ── */}
        {active && (
          <aside className="drawer">
            <div className="drawer__head">
              <div className="drawer__title">
                <h3>{active.name}</h3>
                <span className={'stat-pill t-' + active.status.tone}><i />{active.status.label}</span>
              </div>
              <button className="drawer__close" onClick={close} title="Collapse"><Icon name="close" size={18} /></button>
            </div>
            <div className="drawer__body"><SectionDetail section={active} onSeek={seekTo} /></div>
          </aside>
        )}

        <ReviewPlayer id={m.id} lang={m.lang} />
      </div>
    </div>
  );
}

export default function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const call = calls.find(c => c.id === id);

  if (!call) {
    return (
      <div className="review-root" style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p className="empty-note" style={{ marginBottom: 16 }}>Call not found: {id}</p>
          <Link to="/" style={{ color: 'var(--accent)' }}>← All calls</Link>
        </div>
      </div>
    );
  }

  return (
    <PlayerProvider>
      <ReviewInner call={call} />
    </PlayerProvider>
  );
}
