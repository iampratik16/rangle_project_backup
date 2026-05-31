import { Link } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { shortId } from '../lib/utils';

const calls = callsRaw as unknown as Call[];

function scoreStyle(s: number | undefined) {
  if (s == null) return { text: 'text-zinc-300', ring: 'ring-zinc-100' };
  if (s >= 8)    return { text: 'text-emerald-600', ring: 'ring-emerald-100' };
  if (s >= 6)    return { text: 'text-green-600',   ring: 'ring-green-100'   };
  if (s >= 4)    return { text: 'text-amber-500',   ring: 'ring-amber-100'   };
  return         { text: 'text-red-500',             ring: 'ring-red-100'     };
}

const OUTCOME_STYLES: Record<string, string> = {
  won:           'bg-emerald-50 text-emerald-700 border-emerald-200',
  next_step_set: 'bg-blue-50 text-blue-700 border-blue-200',
  stalled:       'bg-amber-50 text-amber-700 border-amber-200',
  lost:          'bg-red-50 text-red-700 border-red-200',
};

const SENTIMENT_STYLES: Record<string, string> = {
  positive: 'bg-green-50 text-green-700 border-green-200',
  negative: 'bg-red-50 text-red-700 border-red-200',
  mixed:    'bg-amber-50 text-amber-700 border-amber-200',
  neutral:  'bg-zinc-100 text-zinc-600 border-zinc-200',
};

const DIM_LABELS: Record<string, string> = {
  opening_rapport: 'Open', needs_discovery: 'Disc.', objection_handling: 'Obj.', closing_next_step: 'Close',
};

function DimPip({ v }: { v: number | null | undefined }) {
  const c = v == null ? 'bg-zinc-100 text-zinc-300' : v >= 7 ? 'bg-emerald-50 text-emerald-700' : v >= 5 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600';
  return <span className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded ${c}`}>{v ?? '—'}</span>;
}

export default function CallList() {
  const analyzed = calls.filter(c => c.scorecard?.overall_score != null);
  const pending   = calls.filter(c => !c.scorecard?.overall_score);

  const avgScore = analyzed.length
    ? (analyzed.reduce((s, c) => s + (c.scorecard?.overall_score ?? 0), 0) / analyzed.length).toFixed(1)
    : '—';
  const won     = analyzed.filter(c => c.objection?.outcome === 'won' || c.objection?.outcome === 'next_step_set').length;

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* top nav */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <span className="text-sm font-semibold text-zinc-900 tracking-tight">Sales Intelligence</span>
          </div>
          <span className="text-xs text-zinc-400">Vertex AI · Gemini 2.5 Pro</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Sales Calls</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {analyzed.length} analyzed · {pending.length} pending
          </p>
        </div>

        {/* summary stats */}
        {analyzed.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Avg. score', value: `${avgScore}/10`, sub: 'across analyzed calls' },
              { label: 'Positive outcomes', value: `${won}/${analyzed.length}`, sub: 'won or next step set' },
              { label: 'Total analyzed', value: `${analyzed.length}`, sub: `+ ${pending.length} pending` },
            ].map(({ label, value, sub }) => (
              <div key={label} className="bg-white rounded-xl border border-zinc-200 p-4">
                <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-medium mb-1">{label}</div>
                <div className="text-xl font-bold text-zinc-900 tabular-nums">{value}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        )}

        {/* call cards */}
        <div className="space-y-3">
          {analyzed.map(call => {
            const sc  = call.scorecard!;
            const tr  = call.transcript;
            const ob  = call.objection;
            const se  = call.sentiment;
            const ae  = call.audio_emotion;
            const ss  = scoreStyle(sc.overall_score);

            return (
              <Link
                key={call.id}
                to={`/call/${call.id}`}
                className="group block bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-sm transition-all duration-150 overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* score ring */}
                    <div className={`w-12 h-12 rounded-full ring-4 ${ss.ring} flex items-center justify-center flex-shrink-0 bg-white`}>
                      <span className={`text-xl font-bold tabular-nums ${ss.text}`}>{sc.overall_score}</span>
                    </div>

                    {/* main content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-zinc-900">{shortId(call.id)}</span>
                        <span className="text-xs text-zinc-400">{tr.languages?.join(' · ')}</span>
                        {call.asr_aligned && (
                          <span className="text-[10px] font-mono text-teal-600 bg-teal-50 border border-teal-200 rounded px-1.5 py-px">ASR</span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500 leading-snug line-clamp-1">{sc.one_line_verdict}</p>

                      {/* badges + dims */}
                      <div className="mt-3 flex items-center gap-3 flex-wrap">
                        {ob?.outcome && (
                          <span className={`badge ${OUTCOME_STYLES[ob.outcome] ?? 'bg-zinc-50 text-zinc-600 border-zinc-200'}`}>
                            {ob.outcome.replace('_', ' ')}
                          </span>
                        )}
                        {se?.customer_sentiment_overall && (
                          <span className={`badge ${SENTIMENT_STYLES[se.customer_sentiment_overall] ?? 'bg-zinc-50 text-zinc-600 border-zinc-200'}`}>
                            {se.customer_sentiment_overall}
                          </span>
                        )}
                        {call.winback?.burnt_customer && (
                          <span className="badge bg-orange-50 text-orange-700 border-orange-200">burnt</span>
                        )}

                        <div className="ml-auto flex items-center gap-2">
                          {(['opening_rapport','needs_discovery','objection_handling','closing_next_step'] as const).map(k => (
                            <div key={k} className="flex flex-col items-center gap-0.5">
                              <DimPip v={sc.scores?.[k]} />
                              <span className="text-[9px] text-zinc-300">{DIM_LABELS[k]}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* right meta */}
                    <div className="flex-shrink-0 text-right hidden sm:block">
                      <div className="text-xs text-zinc-400 mb-1">
                        {ob?.conversion_likelihood_pct != null ? `${ob.conversion_likelihood_pct}% conv.` : '—'}
                      </div>
                      <div className="text-xs text-zinc-400 mb-1">
                        {ae?.rep_overall_warmth != null ? `♥︎ ${Math.round(ae.rep_overall_warmth * 10)}/10` : ''}
                      </div>
                      <div className="text-xs text-zinc-300">₹{call.cost_inr_total}</div>
                    </div>
                  </div>
                </div>

                {/* bottom progress bar */}
                <div className="h-px bg-zinc-100 group-hover:bg-zinc-200 transition-colors" />
              </Link>
            );
          })}

          {/* pending */}
          {pending.map(call => (
            <div key={call.id} className="bg-zinc-50 rounded-xl border border-zinc-200 border-dashed p-4 flex items-center gap-3 opacity-50">
              <div className="w-8 h-8 rounded-full bg-zinc-200" />
              <div>
                <span className="text-sm font-medium text-zinc-500">{shortId(call.id)}</span>
                <p className="text-xs text-zinc-400">{call.transcript?.languages?.join(' / ')} · not yet analyzed</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
