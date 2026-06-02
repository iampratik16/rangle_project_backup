import type { Coaching } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';
import { isRealQuote } from '../lib/utils';

export default function CoachingView({ co }: { co: Coaching }) {
  const exq = co.exemplar_quote as {at_sec?: number; quote?: string} | undefined;
  const apq = co.antipattern_quote as {at_sec?: number; quote?: string} | undefined;

  return (
    <div>
      <SectionTitle title="Coaching" />

      {co.one_thing_to_change && (
        <div className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-6 flex items-start gap-3">
          <span className="text-zinc-400 mt-0.5 flex-shrink-0">◎</span>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-400 mb-1 font-medium">One thing to change</div>
            <p className="text-sm leading-relaxed">{co.one_thing_to_change}</p>
          </div>
        </div>
      )}

      {/* strengths */}
      {co.top_strengths?.length > 0 && (
        <div className="mb-6">
          <div className="label mb-3">Strengths</div>
          <div className="space-y-2.5">
            {co.top_strengths.map((s, i) => (
              <div key={i} className="flex items-start gap-3 bg-white border border-zinc-200 rounded-xl px-4 py-3">
                <span className="text-emerald-500 flex-shrink-0 mt-0.5 font-bold text-sm">↑</span>
                <SeekBtn sec={s.at_sec} />
                <div>
                  <p className="text-sm text-zinc-700 leading-snug">{s.point}</p>
                  {isRealQuote(s.quote) && <p className="text-xs italic text-zinc-400 mt-1">"{s.quote}"</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* improvements */}
      {co.top_improvements?.length > 0 && (
        <div className="mb-6">
          <div className="label mb-3">Improvements</div>
          <div className="space-y-3">
            {co.top_improvements.map((imp, i) => (
              <div key={i} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                <div className="flex items-start gap-3 px-4 py-3 border-b border-zinc-100">
                  <SeekBtn sec={imp.at_sec} />
                  <p className="text-sm font-semibold text-zinc-800 leading-snug">{imp.issue}</p>
                </div>
                <div className="px-4 py-3 space-y-2.5">
                  <p className="text-xs text-zinc-400 leading-relaxed">{imp.why_it_matters}</p>
                  <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                    <span className="label text-blue-600 mr-1.5">Instead</span>
                    <span className="text-xs text-blue-800 leading-relaxed">{imp.fix}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 italic leading-snug">Drill: {imp.drill}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* exemplar + antipattern */}
      {(exq || apq) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {exq && isRealQuote(exq.quote) && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="label text-emerald-600">Best line</div>
                <SeekBtn sec={exq.at_sec} />
              </div>
              <p className="text-xs italic text-emerald-800 leading-relaxed">"{exq.quote}"</p>
            </div>
          )}
          {apq && isRealQuote(apq.quote) && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="label text-red-500">Avoid</div>
                <SeekBtn sec={apq.at_sec} />
              </div>
              <p className="text-xs italic text-red-700 leading-relaxed">"{apq.quote}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
