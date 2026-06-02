'use client';

import { Link } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { shortId } from '../lib/utils';
import { scoreTone, fmtTime } from '../components/atelier/atelierUtils';

const calls = callsRaw as unknown as Call[];

const OUTCOME_MAP: Record<string, { label: string; dot: string }> = {
  won:           { label: 'Won',       dot: '#4C8B3A' },
  next_step_set: { label: 'Next step', dot: '#E08A2A' },
  stalled:       { label: 'Stalled',   dot: '#D89B1F' },
  lost:          { label: 'Lost',      dot: '#C8371B' },
  unclear:       { label: 'Unclear',   dot: '#8F7354' },
};
const outcomeInfo = (key?: string) => key ? (OUTCOME_MAP[key] ?? { label: key, dot: '#8F7354' }) : null;

export default function CallList() {
  const analyzed = calls.filter(c => c.scorecard?.overall_score != null);
  const pending   = calls.filter(c => !c.scorecard?.overall_score);

  const avgScore = analyzed.length
    ? analyzed.reduce((s, c) => s + (c.scorecard?.overall_score ?? 0), 0) / analyzed.length
    : 0;
  const won = analyzed.filter(c =>
    c.objection?.outcome === 'won' || c.objection?.outcome === 'next_step_set'
  ).length;
  const successRate = analyzed.length ? Math.round((won / analyzed.length) * 100) : 0;

  const sorted = [...analyzed].sort(
    (a, b) => (b.scorecard?.overall_score ?? 0) - (a.scorecard?.overall_score ?? 0)
  );

  const eyebrow: React.CSSProperties = {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.18em',
    fontWeight: 600,
    color: '#C06E15',
    fontFamily: 'Inter Tight, sans-serif',
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: '#FBF5EA', fontFamily: 'Inter Tight, sans-serif', color: '#1A0F08' }}>
      <main style={{ padding: '40px 56px 64px' }}>

        {/* Header */}
        <div style={{ marginBottom: 44 }}>
          <div style={eyebrow}>Sales Intelligence</div>
          <h1 style={{
            fontFamily: 'Fraunces, Georgia, serif',
            fontSize: 42,
            fontWeight: 500,
            letterSpacing: '-0.025em',
            lineHeight: 1.05,
            margin: '12px 0 0',
            color: '#1A0F08',
            fontVariationSettings: '"opsz" 120, "SOFT" 40',
          }}>
            Call analytics
          </h1>
          <p style={{ marginTop: 10, fontSize: 15, color: '#6B4E35', lineHeight: 1.6 }}>
            {analyzed.length} sessions analyzed · powered by Gemini 2.5 Pro
          </p>
        </div>

        {/* KPI band */}
        {analyzed.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 0,
            marginBottom: 48,
            borderTop: '1px solid #E8DABD',
            borderBottom: '1px solid #E8DABD',
          }}>
            {[
              { label: 'Avg score',     value: avgScore.toFixed(1), unit: '/10' },
              { label: 'Success rate',  value: `${successRate}%`,   unit: '' },
              { label: 'Analyzed',      value: String(analyzed.length), unit: '' },
              { label: 'Pending',       value: String(pending.length),  unit: '' },
            ].map(({ label, value, unit }, i) => (
              <div key={label} style={{
                padding: '20px 24px 20px 0',
                borderRight: i < 3 ? '1px solid #E8DABD' : 'none',
                paddingLeft: i > 0 ? 24 : 0,
              }}>
                <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6B4E35', marginBottom: 6, fontWeight: 600 }}>
                  {label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{
                    fontFamily: 'Fraunces, Georgia, serif',
                    fontSize: 28,
                    fontWeight: 500,
                    letterSpacing: '-0.02em',
                    color: '#1A0F08',
                    fontVariationSettings: '"opsz" 80, "SOFT" 20',
                  }}>{value}</span>
                  {unit && <span style={{ fontSize: 13, color: '#8F7354' }}>{unit}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        {analyzed.length > 0 && (
          <section style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 22,
                fontWeight: 500,
                letterSpacing: '-0.01em',
                color: '#1A0F08',
              }}>
                Performance leaderboard
              </h2>
              <span style={{ fontSize: 11, letterSpacing: '0.1em', color: '#8F7354', textTransform: 'uppercase', fontFamily: 'Inter Tight, sans-serif' }}>
                {analyzed.length} records
              </span>
            </div>

            {/* Table header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '40px 1fr 72px 80px 120px 90px 80px',
              gap: '0 20px',
              padding: '10px 16px',
              borderTop: '1px solid #E8DABD',
              borderBottom: '1px solid #E8DABD',
            }}>
              {['#', 'Call', 'Score', 'Duration', 'Outcome', 'Conv.', 'Languages'].map((h, i) => (
                <span key={i} style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8F7354', fontWeight: 600 }}>
                  {h}
                </span>
              ))}
            </div>

            {/* Rows */}
            {sorted.map((call, i) => {
              const sc  = call.scorecard!;
              const ob  = call.objection;
              const out = outcomeInfo(ob?.outcome);
              const score = sc.overall_score;
              const tone = scoreTone(score);

              return (
                <Link
                  key={call.id}
                  to={`/call/${call.id}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 1fr 72px 80px 120px 90px 80px',
                    gap: '0 20px',
                    padding: '14px 16px',
                    borderBottom: '1px solid #E8DABD',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'background 120ms',
                    alignItems: 'center',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F6EDD8')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* Rank */}
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#B39B7C' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  {/* Call ID — styled as a hyperlink so it's clearly clickable */}
                  <div>
                    <p style={{
                      fontWeight: 600, fontSize: 14, color: '#C06E15', letterSpacing: '-0.01em',
                      textDecoration: 'underline', textDecorationColor: '#E3C58E', textUnderlineOffset: 3,
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}>
                      {shortId(call.id)}
                      <span aria-hidden style={{ fontSize: 12, color: '#C06E15' }}>↗</span>
                    </p>
                    <p style={{ fontSize: 11, color: '#8F7354', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>
                      {call.id}
                    </p>
                  </div>

                  {/* Score */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                    <span style={{
                      fontFamily: 'Fraunces, Georgia, serif',
                      fontSize: 22,
                      fontWeight: 500,
                      color: tone.stroke,
                      letterSpacing: '-0.02em',
                      lineHeight: 1,
                    }}>{score}</span>
                    <span style={{ fontSize: 11, color: '#B39B7C' }}>/10</span>
                  </div>

                  {/* Duration */}
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#473120' }}>
                    {(() => {
                      const dur = call.metrics?.duration_sec ?? call.transcript?.duration_estimate_sec ?? 0;
                      return dur > 0 ? fmtTime(dur) : '—';
                    })()}
                  </span>

                  {/* Outcome */}
                  {out ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 6, height: 6, borderRadius: 999, background: out.dot, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#473120', fontWeight: 500 }}>{out.label}</span>
                    </div>
                  ) : <span style={{ color: '#B39B7C', fontSize: 13 }}>—</span>}

                  {/* Conversion */}
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#473120' }}>
                    {ob?.conversion_likelihood_pct != null ? `${ob.conversion_likelihood_pct}%` : '—'}
                  </span>

                  {/* Languages */}
                  <span style={{ fontSize: 12, color: '#6B4E35' }}>
                    {call.transcript?.languages?.join(' · ')}
                  </span>
                </Link>
              );
            })}
          </section>
        )}

        {/* Pending */}
        {pending.length > 0 && (
          <section>
            <p style={{ ...eyebrow, marginBottom: 12 }}>Processing queue · {pending.length}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {pending.map(call => (
                <div
                  key={call.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 16px',
                    border: '1px solid #E8DABD',
                    borderRadius: 10,
                    background: '#F6EDD8',
                  }}
                >
                  <span
                    style={{ width: 6, height: 6, borderRadius: 999, background: '#E08A2A', flexShrink: 0 }}
                    className="animate-pulse"
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#473120' }}>{shortId(call.id)}</span>
                  <span style={{ fontSize: 11, color: '#8F7354', fontFamily: 'JetBrains Mono, monospace' }}>analyzing…</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
