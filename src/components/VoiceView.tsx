import type { AudioEmotion, Crosscheck } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';

function Gauge({ val, label }: { val: number; label: string }) {
  const pct   = ((val + 1) / 2) * 100;
  const color = val >= 0.2 ? 'bg-emerald-400' : val >= -0.2 ? 'bg-zinc-400' : 'bg-red-400';
  return (
    <div>
      <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{val > 0 ? '+' : ''}{val.toFixed(2)}</span>
      </div>
      <div className="h-1.5 bg-zinc-100 rounded-full relative">
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-zinc-300" />
        <div
          className={`h-1.5 rounded-full absolute ${color}`}
          style={val >= 0
            ? { left: '50%', width: `${pct - 50}%` }
            : { left: `${pct}%`, width: `${50 - pct}%` }}
        />
      </div>
    </div>
  );
}

export default function VoiceView({ ae, xc }: { ae?: AudioEmotion; xc?: Crosscheck }) {
  return (
    <div className="space-y-8">
      {ae && (
        <div>
          <SectionTitle title="Voice & tone (prosody only)" sub={ae.headline} />
          <div className="grid grid-cols-2 gap-4 mb-5 bg-zinc-50 rounded-xl border border-zinc-100 p-4">
            <Gauge val={ae.customer_overall_valence} label="Customer valence" />
            <Gauge val={ae.rep_overall_warmth * 2 - 1} label="Rep warmth" />
          </div>
          {ae.speaker_summaries?.map((s, i) => (
            <div key={i} className="bg-white border border-zinc-200 rounded-xl px-4 py-3 mb-2.5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-zinc-800 capitalize">{s.who}</span>
                <span className={`text-[10px] px-1.5 py-px rounded-full font-medium
                  ${s.energy === 'high' ? 'bg-amber-50 text-amber-600' :
                    s.energy === 'low'  ? 'bg-blue-50 text-blue-500' : 'bg-zinc-100 text-zinc-500'}`}>
                  {s.energy}
                </span>
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">{s.overall_tone}</p>
              {s.emotional_shift && <p className="text-[11px] text-zinc-400 italic mt-1">{s.emotional_shift}</p>}
            </div>
          ))}
          {ae.vocal_events?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ae.vocal_events.slice(0, 8).map((e, i) => (
                <SeekBtn key={i} sec={e.at_sec} label={e.type.replace(/_/g, ' ')} />
              ))}
            </div>
          )}
        </div>
      )}

      {xc && (
        <div>
          <SectionTitle
            title="Voice ≠ Words — coaching signal"
            sub={`Agreement ${xc.agreement_score} · confidence ${xc.confidence_in_emotion_read}`}
          />
          <p className="text-sm text-zinc-500 mb-4 leading-relaxed">{xc.verdict}</p>
          {xc.divergences?.map((d, i) => (
            <div key={i} className="border border-zinc-200 rounded-xl overflow-hidden mb-3 bg-white">
              <div className="flex items-center gap-3 px-4 py-2.5 bg-zinc-50 border-b border-zinc-100">
                <SeekBtn sec={d.at_sec} />
                <span className="text-xs font-semibold text-zinc-600">Divergence</span>
              </div>
              <div className="px-4 py-3 space-y-2 text-xs text-zinc-600">
                <div><span className="label mr-1.5">Voice</span>{d.audio_says}</div>
                <div><span className="label mr-1.5">Words</span>{d.text_says}</div>
                <div className="text-zinc-400">{d.likely_explanation}</div>
                {d.coaching_value && (
                  <div className="mt-2 text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 leading-relaxed">
                    {d.coaching_value}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
