import Icon from './Icon';
import type { Review, Section, RowStatus } from './buildReview';

const scCls = (s: number | null) =>
  'score-chip ' + (s == null ? 'sc-mid' : s >= 7 ? 'sc-hi' : s >= 5 ? 'sc-mid' : 'sc-lo');

function SegBar({ scores }: { scores: number[] }) {
  const col = (s: number) => (s >= 7 ? 'var(--saffron-500)' : s >= 6 ? 'var(--saffron-400)' : 'var(--saffron-300)');
  return (
    <div className="segbar">
      {scores.map((s, i) => <span key={i} style={{ background: col(s) }} />)}
    </div>
  );
}

function RowInsight({ s, meta }: { s: Section; meta: Review['meta'] }) {
  const r = s.row;
  const d = s.detail;
  switch (s.id) {
    case 'overview': {
      const conv = meta.chips.find(c => /conversion/.test(c));
      return (
        <div>
          <div className="ri-title">{meta.title}</div>
          <div className="ri-chips">
            <span className="ri-chip ri-chip--live"><i />{meta.chips[0] ?? 'Reviewed'}</span>
            {conv && <span className="ri-chip">{conv}</span>}
          </div>
        </div>
      );
    }
    case 'scorecard':
      return (
        <div>
          <div className="ri-line">{r.line}</div>
          <div className="ri-split">
            <span className="rep" style={{ width: (r.rep ?? 0) + '%' }} />
            <span className="cust" style={{ width: (r.cust ?? 0) + '%' }} />
          </div>
          <div className="ri-legend">Rep {r.rep}% / Cust {r.cust}%</div>
        </div>
      );
    case 'criteria':
      return (
        <div className="ri-mini">
          {(d.rows ?? []).slice(0, 2).map((x, i) => (
            <div className="ri-mini__row" key={i}>
              <span>{x.dim}</span><b className={scCls(x.score)}>{x.score ?? '—'}/10</b>
            </div>
          ))}
        </div>
      );
    case 'structure':
      return (
        <div>
          <div className="ri-line">{r.line}</div>
          <SegBar scores={(d.stages ?? []).map(x => x.score ?? 0)} />
        </div>
      );
    case 'talktime':
      return (
        <div>
          <div className="ri-line">{r.line1}</div>
          <div className="ri-sub">{r.line2}</div>
        </div>
      );
    case 'sentiment':
      return <div className="ri-line">{r.line}</div>;
    case 'voice':
      return (
        <div className="ri-meters">
          {(d.meters ?? []).map((m, i) => {
            const w = Math.abs(m.v) * 50;
            const left = m.v >= 0 ? 50 : 50 - w;
            return (
              <div className="ri-meter" key={i}>
                <span className="ri-meter__k">{m.k.replace('Customer', 'Cust')}</span>
                <span className="ri-meter__track"><i style={{ left: left + '%', width: w + '%', background: m.v >= 0 ? 'var(--success-500)' : 'var(--ink-500)' }} /></span>
                <b style={{ color: m.v >= 0 ? 'var(--success-500)' : 'var(--fg-2)' }}>{m.v >= 0 ? '+' : ''}{m.v.toFixed(2)}</b>
              </div>
            );
          })}
        </div>
      );
    case 'objections':
      return (
        <div className="ri-checks">
          {(r.items ?? []).map((it, i) => <div className="ri-check" key={i}><Icon name="check" size={14} />{it}</div>)}
        </div>
      );
    case 'winback':
      return (
        <div>
          <div className="ri-quote">“{r.quote}”</div>
          <div className="ri-sub">{r.line}</div>
        </div>
      );
    case 'coaching':
      return <div className="ri-coach">{r.line}</div>;
    case 'transcript':
      return <div className="ri-trans">{r.line}</div>;
    default:
      return null;
  }
}

function MetricCell({ s, meta }: { s: Section; meta: Review['meta'] }) {
  if (s.id === 'overview') {
    return <span className="metric"><b style={{ color: 'var(--saffron-700)' }}>{meta.score}</b><span className="metric__u">/10</span></span>;
  }
  return <span className="metric" style={{ whiteSpace: 'pre-line' }}>{s.row.metric}</span>;
}

function StatusCell({ st }: { st: RowStatus }) {
  if (st.kind === 'tick') return <span className="st-tick">✓</span>;
  if (st.kind === 'good') return <span className="st-good"><Icon name="check" size={14} />{st.label}</span>;
  if (st.kind === 'bad') return <span className="st-pill st-pill--bad">{st.label}</span>;
  if (st.kind === 'warn') return <span className="st-warn">{st.label}</span>;
  if (st.kind === 'muted') return <span className="st-muted">{st.label}</span>;
  return <span className="st-pill">{st.label}</span>;
}

interface Props {
  review: Review;
  activeId: string | null;
  onSelect: (id: string) => void;
}

export default function SummaryMatrix({ review, activeId, onSelect }: Props) {
  const { meta, sections } = review;
  return (
    <table className="stable">
      <colgroup>
        <col style={{ width: '16%' }} /><col /><col style={{ width: 132 }} /><col style={{ width: 150 }} />
      </colgroup>
      <thead>
        <tr><th>Parameter</th><th>Summary insights</th><th>Metric</th><th>Status</th></tr>
      </thead>
      <tbody>
        {sections.map(s => (
          <tr key={s.id} data-active={activeId === s.id} onClick={() => onSelect(s.id)}>
            <td className="param">{s.name}</td>
            <td><RowInsight s={s} meta={meta} /></td>
            <td><MetricCell s={s} meta={meta} /></td>
            <td><StatusCell st={s.row.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
