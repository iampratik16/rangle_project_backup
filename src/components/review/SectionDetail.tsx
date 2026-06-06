import Icon from './Icon';
import type {
  Section, SectionDetailData, Meter, ScoreRow, CriteriaRow, StageRow,
  SentEvent, ObjRow, Turn,
} from './buildReview';

const scCls = (s: number | null) =>
  'score-chip ' + (s == null ? 'sc-mid' : s >= 7 ? 'sc-hi' : s >= 5 ? 'sc-mid' : 'sc-lo');

type Seek = (sec: number) => void;

/* Timestamp chip — a real seek button when a second + handler exist. */
function Stamp({ t, sec, onSeek, withPlay = false }: { t?: string; sec?: number; onSeek?: Seek; withPlay?: boolean }) {
  if (!t) return null;
  if (sec != null && sec > 0 && onSeek) {
    return (
      <button className="tstamp" onClick={() => onSeek(sec)} title="Jump to this moment">
        <Icon name="play" size={10} />{t}
      </button>
    );
  }
  return <span className="tstamp">{withPlay && <Icon name="play" size={10} />}{t}</span>;
}

/* ---------- skill radar ---------- */
export function Radar({ data, size = 220 }: { data: Meter[]; size?: number }) {
  const cx = size / 2, cy = size / 2, R = size / 2 - 34, n = data.length;
  const pt = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = data.map((d, i) => pt(i, R * (d.v / 10)).map(x => x.toFixed(1)).join(',')).join(' ');
  const rings = [0.33, 0.66, 1];
  return (
    <svg width={size} height={size} aria-hidden="true">
      {rings.map((rr, ri) => (
        <polygon key={ri} points={data.map((_, i) => pt(i, R * rr).map(x => x.toFixed(1)).join(',')).join(' ')}
          fill="none" stroke="var(--border-1)" />
      ))}
      {data.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border-1)" />; })}
      <polygon points={poly} fill="color-mix(in oklab, var(--saffron-500) 26%, transparent)" stroke="var(--saffron-500)" strokeWidth="2" />
      {data.map((d, i) => { const [x, y] = pt(i, R * (d.v / 10)); return <circle key={i} cx={x} cy={y} r="3" fill="var(--saffron-600)" />; })}
      {data.map((d, i) => {
        const [x, y] = pt(i, R + 16);
        return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
          fontSize="10" fontWeight="600" fill="var(--fg-3)" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{d.k}</text>;
      })}
    </svg>
  );
}

/* ---------- per-section detail renderers ---------- */
function OverviewDetail({ d }: { d: SectionDetailData }) {
  return (
    <>
      <div className="kpi-strip">
        {(d.kpis ?? []).map(([k, v], i) => (
          <div className="kpi-box" key={i} style={i === 0 ? { gridColumn: '1 / -1' } : {}}>
            <div className="k">{k}</div><div className="v">{v}</div>
          </div>
        ))}
      </div>
      <div className="d-sub">Skill radar</div>
      <div className="radar-wrap"><Radar data={d.radar ?? []} /></div>
      {d.note && <p className="drawer__intro" style={{ margin: 0 }}>{d.note}</p>}
    </>
  );
}

function ScorecardDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const rows = (d.rows ?? []) as ScoreRow[];
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      {rows.map((r, i) => (
        <div className="d-card" key={i}>
          <div className="d-card__top">
            <span className="d-card__dim">{r.dim}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Stamp t={r.t} sec={r.sec} onSeek={onSeek} withPlay />
              <span className={scCls(r.score)}>{r.score ?? '—'}</span>
            </span>
          </div>
          {r.note && <p className="d-card__note">{r.note}</p>}
          {r.quote && <p className="d-quote">“{r.quote}”</p>}
        </div>
      ))}
    </>
  );
}

function CriteriaDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const rows = (d.rows ?? []) as CriteriaRow[];
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      {rows.map((r, i) => (
        <div className="d-card" key={i} style={{ marginBottom: 14 }}>
          <div className="d-card__top">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="d-card__dim">{r.dim}</span>
              <span className="stat-pill t-neutral" style={{ margin: 0 }}>{r.weight}</span>
            </span>
            <span className={scCls(r.score)} style={{ fontSize: 'var(--fs-xl)' }}>
              {r.score ?? '—'}<span style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 500 }}> /10</span>
            </span>
          </div>
          <p className="d-card__note" style={{ marginTop: 10 }}>{r.q}</p>
          <div className="rubric">
            <div className="rubric__box rubric__good"><div className="lab">Good (7–10)</div>{r.good}</div>
            <div className="rubric__box rubric__bad"><div className="lab">Needs work (1–5)</div>{r.bad}</div>
          </div>
          {r.reason && (
            <p className="d-card__note" style={{ marginTop: 12 }}>
              <b style={{ color: 'var(--saffron-700)', textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.08em' }}>AI reasoning</b><br />{r.reason}
            </p>
          )}
          {r.quote && (
            <p className="d-quote" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Stamp t={r.t} sec={r.sec} onSeek={onSeek} withPlay />“{r.quote}”
            </p>
          )}
        </div>
      ))}
    </>
  );
}

function StructureDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const stages = (d.stages ?? []) as StageRow[];
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      {stages.map((s, i) => (
        <div className="d-card" key={i}>
          <div className="d-card__top">
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="d-card__dim">{s.name}</span>
              {s.ok && <span className="ok-tick" style={{ width: 18, height: 18 }}><Icon name="check" size={11} /></span>}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Stamp t={s.t} sec={s.sec} onSeek={onSeek} /><span className={scCls(s.score)}>{s.score ?? '—'}</span>
            </span>
          </div>
          {s.note && <p className="d-card__note">{s.note}</p>}
        </div>
      ))}
      {(d.warnings ?? []).length > 0 && <div className="d-sub">Watch-outs</div>}
      {(d.warnings ?? []).map((w, i) => (
        <div className="note-bar" key={i}><Icon name="alert" size={16} style={{ flexShrink: 0, color: 'var(--warning-500)' }} />{w}</div>
      ))}
    </>
  );
}

function TalktimeDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      <div className="split-legend">
        <span><i style={{ background: 'var(--saffron-500)' }} />Rep {d.repPct}% · {d.repTime}</span>
        <span>Customer {d.custPct}% · {d.custTime} <i style={{ background: 'var(--info-500)' }} /></span>
      </div>
      <div className="split"><span className="rep" style={{ width: (d.repPct ?? 0) + '%' }} /><span className="cust" style={{ width: (d.custPct ?? 0) + '%' }} /></div>
      <div className="kpi-strip" style={{ marginTop: 16 }}>
        {(d.stats ?? []).map(([k, v], i) => <div className="kpi-box" key={i}><div className="k">{k}</div><div className="v" style={{ fontSize: 'var(--fs-lg)' }}>{v}</div></div>)}
      </div>
      {d.timedNote && (
        <div className="note-bar" style={{ background: 'var(--bg-surface-2)', color: 'var(--fg-2)' }}>
          <Stamp t={d.timedNote.t} sec={d.timedNote.sec} onSeek={onSeek} />{d.timedNote.text}
        </div>
      )}
    </>
  );
}

function SentimentDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const events = (d.events ?? []) as SentEvent[];
  return (
    <>
      {d.intro && <div className="d-sub" style={{ marginTop: 0 }}>{d.intro}</div>}
      {d.body && <p className="drawer__intro">{d.body}</p>}
      {events.map((e, i) => (
        <div className="obj-card" key={i}>
          <div className="obj-card__t"><span className="ok-tick"><Icon name="check" size={12} /></span><Stamp t={e.t} sec={e.sec} onSeek={onSeek} /></div>
          <p className="obj-card__h" style={{ marginTop: 8 }}>{e.text}</p>
        </div>
      ))}
    </>
  );
}

function VoiceDetail({ d }: { d: SectionDetailData }) {
  const fillFor = (v: number) => {
    const mid = 50, w = Math.abs(v) * 50;
    const left = v >= 0 ? mid : mid - w;
    return { left: left + '%', width: w + '%', background: v >= 0 ? 'var(--success-500)' : 'var(--danger-500)' };
  };
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      {(d.meters ?? []).map((m, i) => (
        <div className="meter" key={i}>
          <div className="meter__top"><span>{m.k}</span><b style={{ fontFamily: 'var(--font-mono)', color: m.v >= 0 ? 'var(--success-500)' : 'var(--danger-500)' }}>{m.v >= 0 ? '+' : ''}{m.v.toFixed(2)}</b></div>
          <div className="meter__track"><span className="meter__mid" /><span className="meter__fill" style={fillFor(m.v)} /></div>
        </div>
      ))}
      {d.rep && (
        <div className="d-card" style={{ marginTop: 16 }}>
          <div className="d-card__top"><span className="d-card__dim">Rep</span><span className="stat-pill t-neutral" style={{ margin: 0 }}>{d.rep.tag}</span></div>
          <p className="d-card__note" style={{ fontWeight: 600, color: 'var(--fg-1)' }}>{d.rep.line}</p>
          {d.rep.note && <p className="d-quote" style={{ fontStyle: 'normal', fontFamily: 'var(--font-ui)' }}>{d.rep.note}</p>}
        </div>
      )}
    </>
  );
}

function ObjectionsDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const objs = (d.objections ?? []) as ObjRow[];
  return (
    <>
      {(d.chips ?? []).length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {(d.chips ?? []).map((c, i) => <span className="stat-pill t-neutral" style={{ margin: 0 }} key={i}>{c}</span>)}
        </div>
      )}
      {objs.map((r, i) => (
        <div className="obj-card" key={i}>
          <div className="obj-card__t"><span className="ok-tick"><Icon name="check" size={12} /></span><Stamp t={r.t} sec={r.sec} onSeek={onSeek} /><span className="obj-card__title">{r.title}</span></div>
          <p className="obj-card__h">{r.handled}</p>
        </div>
      ))}
    </>
  );
}

function WinbackDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  return (
    <>
      {d.intro && <p className="drawer__intro">{d.intro}</p>}
      {d.play && (
        <div className="obj-card">
          <div className="obj-card__t">
            <Stamp t={d.play.t} sec={d.play.sec} onSeek={onSeek} />
            <span className="obj-card__title" style={{ color: 'var(--fg-1)' }}>{d.play.title}</span>
            <span className="stat-pill t-good" style={{ margin: 0, marginLeft: 'auto' }}><i />{d.play.state}</span>
          </div>
          <div className="d-sub" style={{ marginTop: 14 }}>Customer said</div>
          <p className="d-card__note" style={{ margin: 0 }}>{d.play.customerSaid}</p>
          <div className="d-sub" style={{ marginTop: 12 }}>Rep said</div>
          <p className="d-card__note" style={{ margin: 0 }}>{d.play.repSaid}</p>
        </div>
      )}
    </>
  );
}

function CoachingDetail({ d }: { d: SectionDetailData }) {
  return (
    <>
      {d.oneThing && (
        <div className="coach-dark">
          <div className="lab"><Icon name="target" size={14} />One thing to change</div>
          <p>{d.oneThing}</p>
        </div>
      )}
      {(d.strengths ?? []).length > 0 && <div className="d-sub">Strengths</div>}
      {(d.strengths ?? []).map((s, i) => (
        <div className="d-card" key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span className="mk mk--up" style={{ fontSize: 16 }}>↑</span>
          <span style={{ fontSize: 'var(--fs-sm)', lineHeight: 'var(--lh-relaxed)', color: 'var(--fg-2)' }}>{s}</span>
        </div>
      ))}
    </>
  );
}

function TranscriptDetail({ d, onSeek }: { d: SectionDetailData; onSeek?: Seek }) {
  const turns = (d.turns ?? []) as Turn[];
  return (
    <>
      {d.meta && <div className="d-sub" style={{ marginTop: 0 }}>{d.meta}</div>}
      {d.summary && <p className="drawer__intro">{d.summary}</p>}
      <div className="d-sub">Turns</div>
      <div className="d-card">
        {turns.map((tn, i) => (
          <div className="turn" key={i}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
              <span className={'turn__who ' + tn.who}>{tn.who}</span>
              <Stamp t={tn.t} sec={tn.sec} onSeek={onSeek} />
            </span>
            <span className="turn__text">{tn.text}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function SectionDetail({ section, onSeek }: { section: Section; onSeek?: Seek }) {
  const d = section.detail;
  switch (section.id) {
    case 'overview':   return <OverviewDetail d={d} />;
    case 'scorecard':  return <ScorecardDetail d={d} onSeek={onSeek} />;
    case 'criteria':   return <CriteriaDetail d={d} onSeek={onSeek} />;
    case 'structure':  return <StructureDetail d={d} onSeek={onSeek} />;
    case 'talktime':   return <TalktimeDetail d={d} onSeek={onSeek} />;
    case 'sentiment':  return <SentimentDetail d={d} onSeek={onSeek} />;
    case 'voice':      return <VoiceDetail d={d} />;
    case 'objections': return <ObjectionsDetail d={d} onSeek={onSeek} />;
    case 'winback':    return <WinbackDetail d={d} onSeek={onSeek} />;
    case 'coaching':   return <CoachingDetail d={d} />;
    case 'transcript': return <TranscriptDetail d={d} onSeek={onSeek} />;
    default:           return null;
  }
}
