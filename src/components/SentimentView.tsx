import type { Sentiment } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';
import { getMomentNote, getMomentSec } from '../lib/utils';

export default function SentimentView({ se }: { se: Sentiment }) {
  return (
    <div>
      <SectionTitle
        title="Sentiment (from words)"
        sub={`Customer: ${se.customer_sentiment_overall} (${se.customer_sentiment_score > 0 ? '+' : ''}${se.customer_sentiment_score})`}
      />
      <p className="text-sm text-zinc-500 mb-4 leading-relaxed">{se.rep_tone_assessment}</p>
      <div className="space-y-2">
        {se.key_positive_moments?.map((m, i) => (
          <div key={`p${i}`} className="flex items-start gap-2.5 text-sm">
            <span className="text-green-500 mt-px flex-shrink-0">↑</span>
            <SeekBtn sec={getMomentSec(m)} />
            <span className="text-zinc-600">{getMomentNote(m)}</span>
          </div>
        ))}
        {se.key_negative_moments?.map((m, i) => (
          <div key={`n${i}`} className="flex items-start gap-2.5 text-sm">
            <span className="text-red-400 mt-px flex-shrink-0">↓</span>
            <SeekBtn sec={getMomentSec(m)} />
            <span className="text-zinc-600">{getMomentNote(m)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
