interface CoachingNote {
  kind: 'win' | 'fix' | 'habit';
  title: string;
  body: string;
}

interface Props {
  notes: CoachingNote[];
}

const KIND_MAP: Record<CoachingNote['kind'], { label: string; dot: string }> = {
  win:   { label: 'Strength', dot: '#4C8B3A' },
  fix:   { label: 'Improve',  dot: '#D84A28' },
  habit: { label: 'Keep',     dot: '#E08A2A' },
};

export default function AtelierCoachingNotes({ notes }: Props) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-ink-500 mb-4"
         style={{ fontFamily: 'Inter Tight, sans-serif' }}>
        Coaching notes
      </p>
      <div className="space-y-4">
        {notes.map((note, i) => {
          const meta = KIND_MAP[note.kind];
          return (
            <div key={i} className="flex gap-3">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0 mt-[5px]"
                style={{ backgroundColor: meta.dot }}
              />
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className="text-[10px] uppercase tracking-[0.14em] font-semibold"
                    style={{ fontFamily: 'Inter Tight, sans-serif', color: meta.dot }}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="text-[13px] font-semibold text-ink-900 leading-snug mb-0.5"
                   style={{ fontFamily: 'Inter Tight, sans-serif' }}>
                  {note.title}
                </p>
                <p className="text-[12px] text-ink-600 leading-relaxed"
                   style={{ fontFamily: 'Inter Tight, sans-serif' }}>
                  {note.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
