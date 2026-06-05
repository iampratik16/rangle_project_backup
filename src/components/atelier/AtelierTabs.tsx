import { useSearchParams } from 'react-router-dom';

export const TABS = [
  { id: 'overview',   label: 'Overview'   },
  { id: 'scorecard',  label: 'Scorecard'  },
  { id: 'criteria',   label: 'Eval criteria' },
  { id: 'structure',  label: 'Structure'  },
  { id: 'talktime',   label: 'Talk-time'  },
  { id: 'sentiment',  label: 'Sentiment'  },
  { id: 'voice',      label: 'Voice'      },
  { id: 'objections', label: 'Objections' },
  { id: 'winback',    label: 'Win-back'   },
  { id: 'coaching',   label: 'Coaching'   },
  { id: 'transcript', label: 'Transcript' },
  { id: 'cost',       label: 'Cost'       },
] as const;

export type TabId = typeof TABS[number]['id'];

// Tabs hidden from clients (admin-only). Kept in TABS so the type + the direct
// URL (?tab=cost) still work for admins; just not shown in the bar. See NOTES.md.
const HIDDEN_TAB_IDS = new Set<TabId>(['cost']);

/**
 * Active-tab state, stored in the URL (?tab=…) so it's the single source of
 * truth shared by the tab bar and the page content — bookmarkable and shareable.
 */
export function useActiveTab(): [TabId, (id: TabId) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some(t => t.id === raw) ? (raw as TabId) : 'overview';

  const setTab = (id: TabId) => {
    const next = new URLSearchParams(params);
    next.set('tab', id);
    setParams(next, { replace: true });
  };

  return [tab, setTab];
}

interface Props {
  /** Left padding so the bar lines up with the page gutter. */
  paddingLeft?: number;
  /** Sticky offset from the top of the viewport (e.g. height of the top bar). */
  top?: number;
}

/**
 * Horizontal tab bar. Self-contained: reads/writes the active tab from the URL
 * via useActiveTab(). Sticks below the top bar so it stays visible while the
 * page scrolls underneath it.
 */
export default function AtelierTabs({ paddingLeft = 48, top = 0 }: Props) {
  const [tab, setTab] = useActiveTab();

  return (
    <div
      style={{
        position: 'sticky',
        top,
        zIndex: 10,
        borderTop: '1px solid #E8DABD',
        borderBottom: '1px solid #E8DABD',
        background: '#FBF5EA',
        display: 'flex',
        overflowX: 'auto',
        paddingLeft,
      }}
    >
      {TABS.filter(t => !HIDDEN_TAB_IDS.has(t.id)).map(t => (
        <button
          key={t.id}
          onClick={() => setTab(t.id)}
          style={{
            padding: '12px 20px',
            fontSize: 13,
            fontWeight: tab === t.id ? 600 : 400,
            color: tab === t.id ? '#1A0F08' : '#8F7354',
            background: 'transparent',
            border: 'none',
            borderBottom: `2px solid ${tab === t.id ? '#E08A2A' : 'transparent'}`,
            marginBottom: -1,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: 'Inter Tight, sans-serif',
            transition: 'color 120ms',
          }}
          onMouseEnter={e => { if (tab !== t.id) (e.currentTarget as HTMLButtonElement).style.color = '#1A0F08'; }}
          onMouseLeave={e => { if (tab !== t.id) (e.currentTarget as HTMLButtonElement).style.color = '#8F7354'; }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
