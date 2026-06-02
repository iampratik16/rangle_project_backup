import { scoreTone } from './atelierUtils';

interface Props {
  verdict: string;
  score: number;
  callId: string;
  // compact card fields
  repName?: string;
  customerName?: string;
  languages?: string[];
  callType?: string;
  outcome?: string;
  conversionPct?: number;
  nextAction?: string;
  repTalkPct?: number;
  strengths?: string[];
  improvements?: string[];
  buyingSignals?: string[];
}

function ScoreArc({ score }: { score: number }) {
  const tone = scoreTone(score);
  const size = 120;
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - score / 10);

  return (
    <div style={{ textAlign: 'center', flexShrink: 0 }}>
      <div style={{ position: 'relative', width: size, height: size, display: 'inline-block' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEDFBF" strokeWidth="3" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone.stroke} strokeWidth="3"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1, color: tone.stroke, fontVariationSettings: '"opsz" 80, "SOFT" 30' }}>
              {score}
            </div>
            <div style={{ fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8F7354', marginTop: 4, fontFamily: 'Inter Tight, sans-serif' }}>
              / 10
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const OUTCOME_LABEL: Record<string, string> = {
  won: 'Won', next_step_set: 'Next step set',
  stalled: 'Stalled', lost: 'Lost', unclear: 'Unclear',
};
const OUTCOME_COLOR: Record<string, string> = {
  won: '#4C8B3A', next_step_set: '#E08A2A',
  stalled: '#D89B1F', lost: '#C8371B', unclear: '#8F7354',
};

function Chip({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 999,
      border: '1px solid #E8DABD', background: '#F6EDD8',
      fontSize: 12, color: color ?? '#473120', fontWeight: 500,
      fontFamily: 'Inter Tight, sans-serif', whiteSpace: 'nowrap',
    }}>
      {color && <span style={{ width: 6, height: 6, borderRadius: 999, background: color, flexShrink: 0 }} />}
      {label}
    </span>
  );
}

export default function AtelierMasthead({
  verdict, score, callId,
  repName, languages, callType, outcome, conversionPct,
  nextAction, repTalkPct, strengths = [], improvements = [], buyingSignals = [],
}: Props) {
  const eyebrow: React.CSSProperties = {
    fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.18em',
    fontWeight: 600, color: '#C06E15', fontFamily: 'Inter Tight, sans-serif', marginBottom: 6,
  };
  const label: React.CSSProperties = {
    fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em',
    fontWeight: 600, color: '#8F7354', fontFamily: 'Inter Tight, sans-serif', marginBottom: 4,
  };
  const value: React.CSSProperties = {
    fontSize: 13, color: '#1A0F08', fontFamily: 'Inter Tight, sans-serif', fontWeight: 500,
  };

  return (
    <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>

      {/* Left: verdict + compact data */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={eyebrow}>Call review</p>

        {/* Verdict — compact, 2 lines max */}
        <h1 style={{
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 28, fontWeight: 500,
          letterSpacing: '-0.02em', lineHeight: 1.2,
          color: '#1A0F08', margin: '0 0 16px',
          fontVariationSettings: '"opsz" 80, "SOFT" 30',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        } as React.CSSProperties}>
          {verdict}
        </h1>

        {/* Chips row */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {outcome && <Chip label={OUTCOME_LABEL[outcome] ?? outcome.replace(/_/g, ' ')} color={OUTCOME_COLOR[outcome]} />}
          {conversionPct != null && <Chip label={`${conversionPct}% conversion`} />}
          {languages && languages.length > 0 && <Chip label={languages.join(' → ')} />}
          {callType && <Chip label={callType.replace(/_/g, ' ')} />}
          {repTalkPct != null && <Chip label={`Rep ${repTalkPct}% talk`} />}
        </div>

        {/* Data grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px 24px', marginBottom: 18 }}>
          {repName && (
            <div>
              <p style={label}>Caller</p>
              <p style={value}>{repName}</p>
            </div>
          )}
          {callId && (
            <div>
              <p style={label}>Call ID</p>
              <p style={{ ...value, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{callId.split('-').slice(-2).join('-')}</p>
            </div>
          )}
          {nextAction && (
            <div style={{ gridColumn: '1 / -1' }}>
              <p style={label}>Recommended next action</p>
              <p style={{ ...value, color: '#473120', lineHeight: 1.5, fontSize: 13 }}>{nextAction}</p>
            </div>
          )}
        </div>

        {/* Gist rows */}
        {strengths.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <p style={label}>Rep strengths</p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {strengths.slice(0, 3).map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#473120', alignItems: 'flex-start' }}>
                  <span style={{ color: '#4C8B3A', flexShrink: 0, marginTop: 1 }}>↑</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
        {improvements.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <p style={label}>Areas to improve</p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {improvements.slice(0, 2).map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#473120', alignItems: 'flex-start' }}>
                  <span style={{ color: '#C8371B', flexShrink: 0, marginTop: 1 }}>↓</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
        {buyingSignals.length > 0 && (
          <div>
            <p style={label}>Buying signals</p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {buyingSignals.slice(0, 2).map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#473120', alignItems: 'flex-start' }}>
                  <span style={{ color: '#E08A2A', flexShrink: 0, marginTop: 1 }}>◆</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Right: score arc */}
      <ScoreArc score={score} />
    </div>
  );
}
