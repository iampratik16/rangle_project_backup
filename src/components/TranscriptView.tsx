import { useState } from 'react';
import type { Transcript } from '../types/analysis';
import { usePlayer } from '../context/PlayerContext';
import { mmss } from '../lib/utils';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';

export default function TranscriptView({ tr }: { tr: Transcript }) {
  const [expanded, setExpanded] = useState(false);
  const { currentTime } = usePlayer();
  const utterances = tr.utterances ?? [];
  const shown = expanded ? utterances : utterances.slice(0, 14);

  return (
    <div>
      <SectionTitle
        title="Transcript"
        sub={`${tr.languages?.join(' · ')} · ${utterances.length} turns${tr.asr_aligned ? ' · ASR-anchored' : ''}`}
      />

      {/* summary */}
      <p className="text-sm text-zinc-500 leading-relaxed italic mb-5 border-l-2 border-zinc-200 pl-3">
        {tr.overall_summary}
      </p>

      <div className="space-y-1">
        {shown.map((u, i) => {
          const sec = u.approx_start_sec;
          const nextSec = utterances[i + 1]?.approx_start_sec;
          const isActive = currentTime >= sec && (nextSec == null || currentTime < nextSec);
          const isRep = u.role === 'sales_rep';

          return (
            <div key={i}
              className={`flex gap-3 px-3 py-2 rounded-lg transition-colors duration-75
                ${isActive ? 'bg-blue-50' : 'hover:bg-zinc-50'}
                ${!isRep ? 'pl-8' : ''}`}
            >
              <div className="flex-shrink-0 pt-0.5">
                <SeekBtn sec={sec} label={mmss(sec)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[10px] font-semibold px-1.5 py-px rounded-full
                    ${isRep ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
                    {isRep ? 'Rep' : 'Customer'}
                  </span>
                  {u.emotion && u.emotion !== 'neutral' && (
                    <span className="text-[10px] text-zinc-400 italic">{u.emotion}</span>
                  )}
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />}
                </div>
                <p className={`text-sm leading-relaxed ${isActive ? 'text-zinc-900' : 'text-zinc-600'}`}>
                  {u.text}
                </p>
                {u.text_en && u.text_en !== u.text && (
                  <p className="text-xs text-zinc-400 italic mt-0.5 leading-relaxed">{u.text_en}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {utterances.length > 14 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 text-xs text-zinc-400 hover:text-zinc-700 transition-colors font-medium"
        >
          {expanded ? '↑ Show less' : `↓ Show all ${utterances.length} turns`}
        </button>
      )}
    </div>
  );
}
