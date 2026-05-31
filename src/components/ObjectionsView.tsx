import type { ObjectionData } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';

const OUTCOME_C: Record<string, string> = {
  won:           'bg-emerald-50 text-emerald-700 border-emerald-200',
  next_step_set: 'bg-blue-50 text-blue-700 border-blue-200',
  stalled:       'bg-amber-50 text-amber-700 border-amber-200',
  lost:          'bg-red-50 text-red-700 border-red-200',
};

export default function ObjectionsView({ ob }: { ob: ObjectionData }) {
  return (
    <div>
      <SectionTitle title="Objections & outcome" />
      <div className="flex gap-2.5 mb-5 flex-wrap">
        <span className={`badge ${OUTCOME_C[ob.outcome] ?? 'bg-zinc-50 text-zinc-600 border-zinc-200'}`}>
          {ob.outcome?.replace(/_/g, ' ')}
        </span>
        <span className="badge bg-blue-50 text-blue-700 border-blue-200">
          {ob.conversion_likelihood_pct}% conversion
        </span>
      </div>

      <div className="space-y-2.5 mb-5">
        {ob.objections?.map((o, i) => (
          <div key={i} className={`rounded-xl border overflow-hidden ${o.handled_effectively ? 'border-emerald-200' : 'border-red-200'}`}>
            <div className={`flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium ${o.handled_effectively ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
              <span>{o.handled_effectively ? '✓' : '✗'}</span>
              <SeekBtn sec={o.at_sec} />
              <span className="leading-snug">{o.objection}</span>
            </div>
            <div className="px-4 py-2.5 bg-white">
              <p className="text-xs text-zinc-500 leading-relaxed">{o.how_handled}</p>
            </div>
          </div>
        ))}
      </div>

      {ob.recommended_next_action && (
        <div className="flex items-start gap-3 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3">
          <span className="text-blue-500 mt-0.5 flex-shrink-0">→</span>
          <div>
            <div className="label mb-1">Next action</div>
            <p className="text-sm text-zinc-700 leading-relaxed">{ob.recommended_next_action}</p>
          </div>
        </div>
      )}
    </div>
  );
}
