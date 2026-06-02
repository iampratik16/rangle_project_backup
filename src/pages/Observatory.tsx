import { useState } from 'react';
import obsRaw from '../data/observatory.json';

interface AgentRow {
  agent: string; calls: number; errors: number;
  cost_inr: number; total_tokens: number; avg_latency: number;
}
interface CallRow {
  call_id: string; cost_inr: number; total_tokens: number; agents: string[];
}
interface AuditRow {
  ts: string; call_id: string; agent: string; model?: string;
  status: string; latency_s?: number; cost_inr: number;
  input_tokens?: number; audio_tokens?: number; output_tokens?: number;
}
interface OData {
  generated_at: string; total_rows: number; total_cost_inr: number; errors: number;
  by_agent: AgentRow[]; by_call: CallRow[]; recent_rows: AuditRow[];
}

const obs = obsRaw as unknown as OData;

const AGENT_COLOR: Record<string, string> = {
  transcribe: '#E08A2A', audio_emotion: '#C06E15', asr: '#4C8B3A',
  sentiment: '#D89B1F', scorecard: '#C8371B', structure: '#D84A28',
  objection: '#3A6E8B', winback: '#8F4F0C', coaching: '#4C8B3A', crosscheck: '#8F7354',
};

function sid(id: string) { return id.match(/WA\d+/)?.[0] ?? id; }

type Tab = 'overview' | 'agents' | 'calls' | 'log';

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div style={{ height: 4, background: '#EEDFBF', borderRadius: 999, overflow: 'hidden' }}>
      <div style={{ height: '100%', borderRadius: 999, background: color, width: `${Math.max(2, (value / max) * 100)}%`, transition: 'width 500ms' }} />
    </div>
  );
}

const eyebrow: React.CSSProperties = {
  fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.18em',
  fontWeight: 600, color: '#C06E15', fontFamily: 'Inter Tight, sans-serif',
};
const cell: React.CSSProperties = {
  padding: '11px 16px', fontSize: 13, color: '#473120', fontFamily: 'Inter Tight, sans-serif',
};

export default function Observatory() {
  const [tab, setTab] = useState<Tab>('overview');

  const maxCost    = Math.max(...obs.by_agent.map(a => a.cost_inr));
  const maxLatency = Math.max(...obs.by_agent.map(a => a.avg_latency));

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview'  },
    { id: 'agents',   label: 'By agent'  },
    { id: 'calls',    label: 'By call'   },
    { id: 'log',      label: 'Audit log' },
  ];

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: '#FBF5EA', fontFamily: 'Inter Tight, sans-serif', color: '#1A0F08' }}>

      {/* Header */}
      <div style={{ padding: '40px 56px 0' }}>
        <div style={eyebrow}>Pipeline observatory</div>
        <h1 style={{
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 36,
          fontWeight: 500,
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          margin: '12px 0 4px',
          color: '#1A0F08',
          fontVariationSettings: '"opsz" 100, "SOFT" 30',
        }}>
          AI pipeline costs
        </h1>
        <p style={{ fontSize: 13, color: '#8F7354', marginBottom: 32 }}>
          {obs.total_rows} API calls · updated {obs.generated_at} · Vertex AI · Gemini 2.5
        </p>

        {/* KPI band */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          borderTop: '1px solid #E8DABD', borderBottom: '1px solid #E8DABD',
          marginBottom: 40,
        }}>
          {[
            { label: 'Total cost',      value: `₹${obs.total_cost_inr}`, warn: false },
            { label: 'API calls',       value: String(obs.total_rows),   warn: false },
            { label: 'Calls processed', value: String(obs.by_call.length), warn: false },
            { label: 'Errors',          value: String(obs.errors),       warn: obs.errors > 0 },
          ].map(({ label, value, warn }, i) => (
            <div key={label} style={{
              padding: '20px 24px 20px 0',
              borderRight: i < 3 ? '1px solid #E8DABD' : 'none',
              paddingLeft: i > 0 ? 24 : 0,
            }}>
              <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8F7354', marginBottom: 6, fontWeight: 600 }}>
                {label}
              </div>
              <div style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 26,
                fontWeight: 500,
                letterSpacing: '-0.02em',
                color: warn ? '#C8371B' : '#1A0F08',
                fontVariationSettings: '"opsz" 60, "SOFT" 20',
              }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '1px solid #E8DABD', marginBottom: 32 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '10px 18px',
                fontSize: 13,
                fontWeight: tab === t.id ? 600 : 400,
                color: tab === t.id ? '#1A0F08' : '#8F7354',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${tab === t.id ? '#1A0F08' : 'transparent'}`,
                marginBottom: -1,
                cursor: 'pointer',
                fontFamily: 'Inter Tight, sans-serif',
                transition: 'all 120ms',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main style={{ padding: '0 56px 64px' }}>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
            <div>
              <p style={{ ...eyebrow, marginBottom: 16 }}>Cost by step</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[...obs.by_agent].sort((a, b) => b.cost_inr - a.cost_inr).map(ag => (
                  <div key={ag.agent}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#473120' }}>
                        <span style={{ width: 7, height: 7, borderRadius: 999, background: AGENT_COLOR[ag.agent] ?? '#8F7354', flexShrink: 0 }} />
                        {ag.agent}
                      </span>
                      <span style={{ color: '#1A0F08', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
                        ₹{ag.cost_inr.toFixed(3)}
                      </span>
                    </div>
                    <Bar value={ag.cost_inr} max={maxCost} color={AGENT_COLOR[ag.agent] ?? '#8F7354'} />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p style={{ ...eyebrow, marginBottom: 16 }}>Avg latency by step</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[...obs.by_agent].sort((a, b) => b.avg_latency - a.avg_latency).map(ag => (
                  <div key={ag.agent}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#473120' }}>
                        <span style={{ width: 7, height: 7, borderRadius: 999, background: AGENT_COLOR[ag.agent] ?? '#8F7354', flexShrink: 0 }} />
                        {ag.agent}
                      </span>
                      <span style={{ color: '#1A0F08', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
                        {ag.avg_latency}s
                      </span>
                    </div>
                    <Bar value={ag.avg_latency} max={maxLatency} color={AGENT_COLOR[ag.agent] ?? '#8F7354'} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BY AGENT */}
        {tab === 'agents' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E8DABD' }}>
                {['Agent', 'Calls', 'Errors', 'Tokens', 'Cost (₹)', 'Avg latency'].map(h => (
                  <th key={h} style={{ ...eyebrow, padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...obs.by_agent].sort((a, b) => b.cost_inr - a.cost_inr).map(ag => (
                <tr key={ag.agent} style={{ borderBottom: '1px solid #E8DABD' }}>
                  <td style={cell}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 7, height: 7, borderRadius: 999, background: AGENT_COLOR[ag.agent] ?? '#8F7354', flexShrink: 0 }} />
                      {ag.agent}
                    </span>
                  </td>
                  <td style={{ ...cell, fontFamily: 'JetBrains Mono, monospace' }}>{ag.calls}</td>
                  <td style={{ ...cell, color: ag.errors > 0 ? '#C8371B' : '#B39B7C', fontWeight: ag.errors > 0 ? 600 : 400, fontFamily: 'JetBrains Mono, monospace' }}>{ag.errors}</td>
                  <td style={{ ...cell, fontFamily: 'JetBrains Mono, monospace' }}>{ag.total_tokens.toLocaleString()}</td>
                  <td style={{ ...cell, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>₹{ag.cost_inr.toFixed(3)}</td>
                  <td style={{ ...cell, fontFamily: 'JetBrains Mono, monospace' }}>{ag.avg_latency}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* BY CALL */}
        {tab === 'calls' && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E8DABD' }}>
                {['Call', 'Agents run', 'Tokens', 'Cost (₹)'].map(h => (
                  <th key={h} style={{ ...eyebrow, padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {obs.by_call.map(c => (
                <tr key={c.call_id} style={{ borderBottom: '1px solid #E8DABD' }}>
                  <td style={{ ...cell, fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{sid(c.call_id)}</td>
                  <td style={cell}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {c.agents.map(a => (
                        <span key={a} title={a} style={{ width: 7, height: 7, borderRadius: 999, background: AGENT_COLOR[a] ?? '#8F7354', display: 'inline-block' }} />
                      ))}
                    </div>
                  </td>
                  <td style={{ ...cell, fontFamily: 'JetBrains Mono, monospace' }}>{c.total_tokens.toLocaleString()}</td>
                  <td style={{ ...cell, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>₹{c.cost_inr.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* AUDIT LOG */}
        {tab === 'log' && (
          <div>
            <p style={{ fontSize: 12, color: '#8F7354', marginBottom: 16 }}>Last {obs.recent_rows.length} API calls</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E8DABD' }}>
                    {['Time', 'Call', 'Agent', 'Status', 'Latency', 'In', 'Audio', 'Out', 'Cost'].map(h => (
                      <th key={h} style={{ ...eyebrow, padding: '10px 12px', textAlign: 'left', whiteSpace: 'nowrap', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...obs.recent_rows].reverse().slice(0, 150).map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E8DABD' }}>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8F7354' }}>{r.ts?.slice(11, 19)}</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#473120' }}>{sid(r.call_id)}</td>
                      <td style={{ padding: '9px 12px', fontSize: 12 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 6, height: 6, borderRadius: 999, background: AGENT_COLOR[r.agent] ?? '#8F7354', flexShrink: 0 }} />
                          {r.agent}
                        </span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 12, fontWeight: 600, color: r.status === 'ok' ? '#4C8B3A' : '#C8371B' }}>{r.status}</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#6B4E35' }}>{r.latency_s?.toFixed(1)}s</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8F7354' }}>{r.input_tokens?.toLocaleString() ?? '—'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8F7354' }}>{r.audio_tokens?.toLocaleString() ?? '—'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8F7354' }}>{r.output_tokens?.toLocaleString() ?? '—'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#473120' }}>₹{Number(r.cost_inr).toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
