import type { Structure } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';

const LABELS: Record<string, string> = {
  opening: 'Opening', discovery: 'Discovery', pitch: 'Pitch',
  objection_handling: 'Objections', close: 'Close',
};

export default function PhaseTracker({ st }: { st: Structure }) {
  return (
    <div>
      <SectionTitle title="Call structure" sub={st.verdict} />
      <div className="flex gap-2 mb-4">
        {st.phases?.map((p) => {
          const q = p.quality;
          const qc = q == null ? 'text-zinc-300' : q >= 7 ? 'text-emerald-600' : q >= 5 ? 'text-amber-500' : 'text-red-500';
          return (
            <div key={p.phase}
              className={`flex-1 rounded-xl border p-3 ${p.present ? 'bg-white border-zinc-200' : 'bg-zinc-50 border-zinc-200 border-dashed opacity-60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-zinc-700">{LABELS[p.phase] ?? p.phase}</span>
                <span className="text-base">{p.present ? '✓' : '✗'}</span>
              </div>
              <div className="flex items-center gap-1 flex-wrap min-h-[18px]">
                {p.at_sec != null && <SeekBtn sec={p.at_sec} />}
                {q != null && <span className={`text-xs font-bold ${qc}`}>{q}</span>}
              </div>
              {p.note && <p className="text-[11px] text-zinc-400 mt-1.5 leading-snug">{p.note}</p>}
            </div>
          );
        })}
      </div>
      {st.issues?.map((iss, i) => (
        <div key={i} className="flex items-start gap-2.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-3 py-2 rounded-lg mb-2">
          <span className="mt-px flex-shrink-0">⚠</span><span>{iss}</span>
        </div>
      ))}
    </div>
  );
}
