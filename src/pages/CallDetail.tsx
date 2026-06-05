import { useParams, Link } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { audioUrl, shortId } from '../lib/utils';
import { PlayerProvider } from '../context/PlayerContext';
import AudioPlayer from '../components/AudioPlayer';
import ScoreTable from '../components/ScoreTable';
import PhaseTracker from '../components/PhaseTracker';
import TalkTime from '../components/TalkTime';
import SentimentView from '../components/SentimentView';
import VoiceView from '../components/VoiceView';
import ObjectionsView from '../components/ObjectionsView';
import WinbackView from '../components/WinbackView';
import CoachingView from '../components/CoachingView';
import TranscriptView from '../components/TranscriptView';

const calls = callsRaw as unknown as Call[];

const NAV = [
  { id: 'scorecard',   label: 'Scorecard'   },
  { id: 'structure',   label: 'Structure'   },
  { id: 'talktime',    label: 'Talk-time'   },
  { id: 'sentiment',   label: 'Sentiment'   },
  { id: 'voice',       label: 'Voice'       },
  { id: 'objections',  label: 'Objections'  },
  { id: 'winback',     label: 'Win-back'    },
  { id: 'coaching',    label: 'Coaching'    },
  { id: 'transcript',  label: 'Transcript'  },
  { id: 'cost',        label: 'Cost'        },
] as const;

function Divider() { return <div className="border-t border-zinc-100" />; }

function CostSection({ call }: { call: Call }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-zinc-800 mb-4">Cost & audit</h2>
      <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-2">
        <div className="flex justify-between items-center pb-2 border-b border-zinc-200">
          <span className="text-sm font-semibold text-zinc-800">Total</span>
          <span className="text-lg font-bold text-zinc-900 tabular-nums">₹{call.cost_inr_total}</span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Every AI call (prompt + raw output + token counts) is logged to{' '}
          <code className="bg-zinc-200 rounded px-1 text-zinc-600">out/audit.jsonl</code> in the analyzer repo.
          {call.asr_aligned
            ? ` Timestamps are ASR-anchored: ${call.asr_n_snapped} of ${call.transcript?.utterances?.length} utterances snapped to real word onsets.`
            : ' Timestamps are estimated (ASR alignment not yet run for this call).'}
        </p>
      </div>
    </div>
  );
}

export default function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const call = calls.find(c => c.id === id);

  if (!call) return (
    <div className="flex flex-col items-center justify-center h-screen bg-zinc-50">
      <p className="text-zinc-400 mb-4 text-sm">Call not found: {id}</p>
      <Link to="/" className="text-sm text-blue-600 hover:underline">← All calls</Link>
    </div>
  );

  const sc = call.scorecard;
  const tr = call.transcript;
  const ob = call.objection;

  return (
    <PlayerProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-white">
        {/* ── sticky chrome ── */}
        <div className="flex-shrink-0 border-b border-zinc-900">
          {/* breadcrumb bar */}
          <div className="bg-zinc-950 px-4 py-2 flex items-center gap-3 text-sm">
            <Link to="/" className="text-zinc-500 hover:text-zinc-300 transition-colors text-xs">← All calls</Link>
            <Link to={`/call/${call.id}/atelier`} className="text-amber-400 hover:text-amber-300 transition-colors text-xs font-semibold">Atelier view</Link>
            <span className="text-zinc-700">/</span>
            <span className="text-white font-semibold text-xs">{shortId(call.id)}</span>
            <span className="text-zinc-600 text-xs">{tr.languages?.join(' · ')}</span>
            <div className="ml-auto flex items-center gap-3">
              {ob?.outcome && (
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest">
                  {ob.outcome.replace(/_/g, ' ')}
                </span>
              )}
              {call.asr_aligned && <span className="text-[10px] font-mono text-teal-500">ASR</span>}
            </div>
          </div>

          {/* audio player */}
          <AudioPlayer src={audioUrl(call.id)} callId={call.id} score={sc?.overall_score} />

          {/* section nav */}
          <div className="bg-white border-b border-zinc-100 px-4 overflow-x-auto h-10">
            <div className="flex gap-0.5 py-1.5">
              {NAV.map(({ id: nid, label }) => (
                <a
                  key={nid}
                  href={`#${nid}`}
                  className="text-[11px] px-2.5 py-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100
                             whitespace-nowrap font-medium transition-all duration-100"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── scrollable content ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-8">

            {/* summary */}
            <div className="mb-10">
              <div className="flex items-start gap-4 mb-3">
                {sc && (
                  <div className={`text-4xl font-black tabular-nums flex-shrink-0 -mt-1 leading-none
                    ${sc.overall_score >= 8 ? 'text-emerald-500' : sc.overall_score >= 6 ? 'text-green-500' : sc.overall_score >= 4 ? 'text-amber-500' : 'text-red-500'}`}>
                    {sc.overall_score}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-zinc-800 mb-1">{sc?.one_line_verdict}</p>
                  <p className="text-sm text-zinc-500 leading-relaxed">{tr.overall_summary}</p>
                </div>
              </div>
            </div>

            {/* sections */}
            {sc && (
              <section id="scorecard" className="mb-10">
                <ScoreTable sc={sc} />
              </section>
            )}
            {call.structure && (
              <><Divider /><section id="structure" className="py-10"><PhaseTracker st={call.structure} /></section></>
            )}
            {call.metrics && (
              <><Divider /><section id="talktime" className="py-10"><TalkTime mx={call.metrics} /></section></>
            )}
            {call.sentiment && (
              <><Divider /><section id="sentiment" className="py-10"><SentimentView se={call.sentiment} /></section></>
            )}
            <><Divider /><section id="voice" className="py-10">
              <VoiceView ae={call.audio_emotion} xc={call.crosscheck} />
            </section></>
            {ob && (
              <><Divider /><section id="objections" className="py-10"><ObjectionsView ob={ob} /></section></>
            )}
            {call.winback?.burnt_customer && (
              <><Divider /><section id="winback" className="py-10"><WinbackView wb={call.winback} /></section></>
            )}
            {call.coaching && (
              <><Divider /><section id="coaching" className="py-10"><CoachingView co={call.coaching} /></section></>
            )}
            <><Divider /><section id="transcript" className="py-10">
              <TranscriptView tr={tr} />
            </section></>
            <><Divider /><section id="cost" className="py-10">
              <CostSection call={call} />
            </section></>

          </div>
        </div>
      </div>
    </PlayerProvider>
  );
}
