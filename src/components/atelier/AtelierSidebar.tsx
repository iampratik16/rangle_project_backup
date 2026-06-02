interface NavItem { id: string; label: string }
interface NavGroup { title: string; items: NavItem[] }

interface Props {
  activeId: string;
  onNav: (id: string) => void;
  closeLikelihood: string;
}

const GROUPS: NavGroup[] = [
  {
    title: 'Performance',
    items: [
      { id: 'masthead',  label: 'Overview'    },
      { id: 'statband',  label: 'Stats'       },
      { id: 'scorecard', label: 'Scorecard'   },
    ],
  },
  {
    title: 'Conversation',
    items: [
      { id: 'timeline',  label: 'Timeline'    },
      { id: 'radar',     label: 'Skills'      },
    ],
  },
  {
    title: 'Outcome',
    items: [
      { id: 'coaching',  label: 'Coaching'    },
    ],
  },
];

export default function AtelierSidebar({ activeId, onNav, closeLikelihood }: Props) {
  return (
    <aside className="w-[232px] flex-shrink-0 border-r border-border1 bg-ivory-50 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 pt-7 pb-6 border-b border-border1">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-[8px] bg-ink-900 flex items-center justify-center flex-shrink-0"
            style={{ boxShadow: '0 2px 6px rgba(70,38,15,0.18)' }}
          >
            <span
              className="text-gold-400 text-[15px] leading-none"
              style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 600 }}
            >
              दं
            </span>
          </div>
          <div>
            <div className="text-ink-900 text-[13px] font-semibold leading-tight" style={{ fontFamily: 'Inter Tight, sans-serif' }}>
              Aurora
            </div>
            <div className="text-ink-500 text-[11px] leading-tight" style={{ fontFamily: 'Inter Tight, sans-serif' }}>
              Intelligence
            </div>
          </div>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-4 py-5 space-y-6 overflow-y-auto">
        {GROUPS.map(group => (
          <div key={group.title}>
            <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-ink-500 px-2 mb-2"
               style={{ fontFamily: 'Inter Tight, sans-serif' }}>
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(item => {
                const active = activeId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onNav(item.id)}
                      className={`w-full text-left px-3 py-2 text-[13px] rounded-[6px] transition-all duration-100 flex items-center
                        ${active
                          ? 'text-ink-900 font-semibold border-l-2 border-saffron-500 bg-ivory-100 pl-[10px]'
                          : 'text-ink-600 font-normal hover:text-ink-900 hover:bg-ivory-100 border-l-2 border-transparent'
                        }`}
                      style={{ fontFamily: 'Inter Tight, sans-serif' }}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer — close likelihood */}
      <div className="px-6 py-5 border-t border-border1">
        <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-ink-500 mb-1.5"
           style={{ fontFamily: 'Inter Tight, sans-serif' }}>
          Close likelihood
        </p>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gold-500 flex-shrink-0" />
          <span
            className="text-gold-600"
            style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 18, fontWeight: 500, fontVariationSettings: '"opsz" 60, "SOFT" 20' }}
          >
            {closeLikelihood}
          </span>
        </div>
      </div>
    </aside>
  );
}
