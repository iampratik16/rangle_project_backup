import { scoreTone, fmtTime } from './atelierUtils';

interface Stage {
  key: string;
  name: string;
  t: number;
  score: number;
  note: string;
  quote: string;
}

interface Props {
  stages: Stage[];
}

export default function AtelierScorecard({ stages }: Props) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-ink-500 mb-0"
         style={{ fontFamily: 'Inter Tight, sans-serif' }}>
        Stage scorecard
      </p>
      <div>
        {stages.map(stage => {
          const tone = scoreTone(stage.score);
          return (
            <div key={stage.key} className="grid border-t border-border1 pt-5 pb-5" style={{ gridTemplateColumns: '64px 1fr' }}>
              {/* score + time */}
              <div className="flex flex-col items-start gap-1 pr-4">
                <span
                  className={`leading-none ${tone.text}`}
                  style={{
                    fontFamily: 'Fraunces, Georgia, serif',
                    fontSize: '28px',
                    fontWeight: 500,
                    letterSpacing: '-0.02em',
                    fontVariationSettings: '"opsz" 80, "SOFT" 20',
                  }}
                >
                  {stage.score}
                </span>
                <span className="font-mono text-[11px] text-ink-500">
                  {fmtTime(stage.t)}
                </span>
              </div>

              {/* name, note, quote */}
              <div>
                <p className="text-[14px] font-semibold text-ink-900 mb-1"
                   style={{ fontFamily: 'Inter Tight, sans-serif' }}>
                  {stage.name}
                </p>
                <p className="text-[13px] text-ink-700 leading-relaxed mb-3"
                   style={{ fontFamily: 'Inter Tight, sans-serif' }}>
                  {stage.note}
                </p>
                {stage.quote && (
                  <p className="text-[13px] italic text-ink-600 leading-relaxed relative pl-6"
                     style={{ fontFamily: 'Inter Tight, sans-serif' }}>
                    <span
                      className="absolute left-0 top-[-4px] text-ivory-300 select-none"
                      style={{
                        fontFamily: 'Georgia, serif',
                        fontSize: '36px',
                        lineHeight: 1,
                      }}
                    >
                      &ldquo;
                    </span>
                    {stage.quote}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
