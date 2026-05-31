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
  transcribe: '#4f8ef7', audio_emotion: '#a78bfa', asr: '#34d399',
  sentiment: '#fbbf24', scorecard: '#f87171', structure: '#fb923c',
  objection: '#38bdf8', winback: '#f472b6', coaching: '#a3e635', crosscheck: '#94a3b8',
};

function shortId(id: string) { return id.match(/WA\d+/)?.[0] ?? id; }

type Tab = 'overview' | 'agents' | 'calls' | 'log';

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-500"
           style={{ width: `${Math.max(2, (value / max) * 100)}%`, background: color }} />
    </div>
  );
}

export default function Observatory() {
  const [tab, setTab] = useState<Tab>('overview');

  const maxCost    = Math.max(...obs.by_agent.map(a => a.cost_inr));
  const maxLatency = Math.max(...obs.by_agent.map(a => a.avg_latency));

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'agents',   label: 'By agent' },
    { id: 'calls',    label: 'By call'  },
    { id: 'log',      label: 'Audit log'},
  ];

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* header */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-6 h-12 flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-zinc-900">Pipeline Observatory</span>
            <span className="ml-3 text-xs text-zinc-400">{obs.total_rows} API calls · updated {obs.generated_at}</span>
          </div>
          <span className="text-xs text-zinc-400">Vertex AI · Gemini 2.5</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* KPI row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total cost',      value: `₹${obs.total_cost_inr}` },
            { label: 'API calls',       value: obs.total_rows },
            { label: 'Calls processed', value: obs.by_call.length },
            { label: 'Errors',          value: obs.errors, warn: obs.errors > 0 },
          ].map(({ label, value, warn }) => (
            <div key={label} className={`bg-white rounded-xl border p-4 ${warn ? 'border-red-200' : 'border-zinc-200'}`}>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-medium mb-1">{label}</div>
              <div className={`text-2xl font-bold tabular-nums ${warn ? 'text-red-500' : 'text-zinc-900'}`}>{value}</div>
            </div>
          ))}
        </div>

        {/* tab bar */}
        <div className="flex gap-0 border-b border-zinc-200 mb-6">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium -mb-px transition-colors ${
                tab === t.id
                  ? 'border-b-2 border-zinc-900 text-zinc-900'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}>{t.label}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Cost by step</h3>
              <div className="space-y-3">
                {[...obs.by_agent].sort((a,b) => b.cost_inr - a.cost_inr).map(ag => (
                  <div key={ag.agent}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="flex items-center gap-1.5 text-zinc-600">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: AGENT_COLOR[ag.agent] ?? '#94a3b8' }} />
                        {ag.agent}
                      </span>
                      <span className="text-zinc-900 font-medium tabular-nums">₹{ag.cost_inr.toFixed(3)}</span>
                    </div>
                    <Bar value={ag.cost_inr} max={maxCost} color={AGENT_COLOR[ag.agent] ?? '#94a3b8'} />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Avg latency by step</h3>
              <div className="space-y-3">
                {[...obs.by_agent].sort((a,b) => b.avg_latency - a.avg_latency).map(ag => (
                  <div key={ag.agent}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="flex items-center gap-1.5 text-zinc-600">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: AGENT_COLOR[ag.agent] ?? '#94a3b8' }} />
                        {ag.agent}
                      </span>
                      <span className="text-zinc-900 font-medium tabular-nums">{ag.avg_latency}s</span>
                    </div>
                    <Bar value={ag.avg_latency} max={maxLatency} color={AGENT_COLOR[ag.agent] ?? '#94a3b8'} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BY AGENT */}
        {tab === 'agents' && (
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100">
                  {['Agent','Calls','Errors','Tokens','Cost (₹)','Avg latency'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...obs.by_agent].sort((a,b) => b.cost_inr - a.cost_inr).map(ag => (
                  <tr key={ag.agent} className="border-b border-zinc-50 hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: AGENT_COLOR[ag.agent] ?? '#94a3b8' }} />
                        <span className="text-zinc-700">{ag.agent}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-zinc-600">{ag.calls}</td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className={ag.errors > 0 ? 'text-red-500 font-medium' : 'text-zinc-300'}>{ag.errors}</span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-zinc-600">{ag.total_tokens.toLocaleString()}</td>
                    <td className="px-4 py-3 tabular-nums font-medium text-zinc-900">₹{ag.cost_inr.toFixed(3)}</td>
                    <td className="px-4 py-3 tabular-nums text-zinc-600">{ag.avg_latency}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* BY CALL */}
        {tab === 'calls' && (
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100">
                  {['Call','Agents run','Tokens','Cost (₹)'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {obs.by_call.map(c => (
                  <tr key={c.call_id} className="border-b border-zinc-50 hover:bg-zinc-50">
                    <td className="px-4 py-3 font-mono text-xs text-zinc-700">{shortId(c.call_id)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.agents.map(a => (
                          <span key={a} className="inline-block w-2 h-2 rounded-full" title={a}
                                style={{ background: AGENT_COLOR[a] ?? '#94a3b8' }} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-zinc-600">{c.total_tokens.toLocaleString()}</td>
                    <td className="px-4 py-3 tabular-nums font-medium text-zinc-900">₹{c.cost_inr.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* AUDIT LOG */}
        {tab === 'log' && (
          <div>
            <p className="text-xs text-zinc-400 mb-3">Last {obs.recent_rows.length} API calls (most recent first)</p>
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-zinc-100">
                      {['Time','Call','Agent','Status','Latency','In','Audio','Out','Cost'].map(h => (
                        <th key={h} className="px-3 py-2.5 text-left text-[10px] uppercase tracking-widest text-zinc-400 font-semibold whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...obs.recent_rows].reverse().slice(0, 150).map((r, i) => (
                      <tr key={i} className="border-b border-zinc-50 hover:bg-zinc-50">
                        <td className="px-3 py-2 font-mono text-zinc-400">{r.ts?.slice(11,19)}</td>
                        <td className="px-3 py-2 font-mono text-zinc-600">{shortId(r.call_id)}</td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: AGENT_COLOR[r.agent] ?? '#94a3b8' }} />
                            {r.agent}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`font-medium ${r.status === 'ok' ? 'text-emerald-600' : 'text-red-500'}`}>{r.status}</span>
                        </td>
                        <td className="px-3 py-2 tabular-nums text-zinc-500">{r.latency_s?.toFixed(1)}s</td>
                        <td className="px-3 py-2 tabular-nums text-zinc-400">{r.input_tokens?.toLocaleString() ?? '—'}</td>
                        <td className="px-3 py-2 tabular-nums text-zinc-400">{r.audio_tokens?.toLocaleString() ?? '—'}</td>
                        <td className="px-3 py-2 tabular-nums text-zinc-400">{r.output_tokens?.toLocaleString() ?? '—'}</td>
                        <td className="px-3 py-2 tabular-nums font-medium text-zinc-700">₹{Number(r.cost_inr).toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import { useState } from 'react';
