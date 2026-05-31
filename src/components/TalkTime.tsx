import type { Metrics } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';
import { mmss } from '../lib/utils';

export default function TalkTime({ mx }: { mx: Metrics }) {
  const rep  = mx.rep_talk_pct ?? 0;
  const cust = mx.customer_talk_pct ?? (100 - rep);
  const lm   = mx.longest_monologue;

  return (
    <div>
      <SectionTitle title="Talk-time & dynamics" sub={mx.method} />

      {/* talk ratio bar */}
      <div className="mb-4">
        <div className="flex h-2 rounded-full overflow-hidden bg-zinc-100 mb-2">
          <div className="bg-zinc-800 rounded-l-full" style={{ width: `${rep}%` }} />
          <div className="bg-zinc-300 flex-1 rounded-r-full" />
        </div>
        <div className="flex justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-zinc-800 inline-block" />
            Rep {rep}% · {mmss(mx.rep_talk_sec)}
          </span>
          <span className="flex items-center gap-1.5">
            Customer {cust}% · {mmss(mx.customer_talk_sec)}
            <span className="w-2 h-2 rounded-full bg-zinc-300 inline-block" />
          </span>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          ['Turns', String(mx.turns)],
          ['Rep questions', String(mx.rep_questions_asked ?? '—')],
          ['Interruptions', String(mx.n_interruptions)],
          lm ? ['Longest monologue', `${lm.sec}s (${lm.role?.replace('_',' ')})`] : ['Pauses', String(mx.n_pauses)],
        ].map(([k, v]) => (
          <div key={k} className="bg-zinc-50 rounded-xl border border-zinc-100 px-3 py-3">
            <div className="label mb-1">{k}</div>
            <div className="text-base font-semibold text-zinc-800 tabular-nums">{v}</div>
          </div>
        ))}
      </div>

      {mx.interruptions?.slice(0,4).map((e, i) => (
        <div key={i} className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
          <SeekBtn sec={e.at_sec} />
          <span>{e.who}: {e.note}</span>
        </div>
      ))}
    </div>
  );
}
