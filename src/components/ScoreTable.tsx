import type { Scorecard } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';
import { isRealQuote } from '../lib/utils';

const DIMS = [
  ['opening_rapport',       'Opening & rapport'],
  ['needs_discovery',       'Needs discovery'],
  ['product_pitch',         'Product pitch'],
  ['objection_handling',    'Objection handling'],
  ['closing_next_step',     'Closing & next step'],
  ['listening_talk_balance','Listening vs talking'],
  ['empathy_tone',          'Empathy & tone'],
  ['professionalism',       'Professionalism'],
] as const;

function ScoreDot({ v }: { v: number | null | undefined }) {
  if (v == null) return <span className="text-zinc-300 text-sm">—</span>;
  const c = v >= 8 ? 'text-emerald-600 bg-emerald-50' : v >= 6 ? 'text-green-600 bg-green-50' : v >= 4 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';
  return (
    <span className={`inline-flex w-7 h-7 rounded-full items-center justify-center text-xs font-bold ${c}`}>{v}</span>
  );
}

export default function ScoreTable({ sc }: { sc: Scorecard }) {
  return (
    <div>
      <SectionTitle
        title="Scorecard"
        sub={`${sc.one_line_verdict} · overall ${sc.overall_score}/10 · rep talk ${sc.rep_talk_ratio_pct}%`}
      />
      <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden bg-white">
        {DIMS.map(([key, label]) => {
          const score = sc.scores?.[key];
          const ev = sc.evidence?.[key] as {at_sec?: number | null; quote?: string; why?: string} | undefined;
          return (
            <div key={key} className="grid grid-cols-[1fr_auto_auto] items-start gap-4 px-4 py-3 hover:bg-zinc-50 transition-colors">
              <div>
                <div className="text-sm text-zinc-700 font-medium mb-0.5">{label}</div>
                {ev?.why && <div className="text-xs text-zinc-400 leading-snug">{ev.why}</div>}
                {ev && isRealQuote(ev.quote) && <div className="text-xs text-zinc-400 italic mt-0.5 leading-snug">"{ev.quote}"</div>}
              </div>
              <div className="pt-0.5">
                {ev?.at_sec != null && <SeekBtn sec={ev.at_sec} />}
              </div>
              <div className="pt-0.5">
                <ScoreDot v={score} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
