import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const TOP_NAV = [
  {
    route: 'calls',
    href: '/',
    label: 'Sales calls',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px] flex-shrink-0">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.36 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.34 1.85.573 2.81.7a2 2 0 0 1 1.72 2.03z"/>
      </svg>
    ),
  },
  // ── Observatory (pipeline cost/telemetry) — HIDDEN from clients (admin-only). ──
  // Do NOT delete: the /observatory route still works, reachable by direct URL.
  // Re-enable for clients by uncommenting. See NOTES.md.
  // {
  //   route: 'observatory',
  //   href: '/observatory',
  //   label: 'Observatory',
  //   icon: (
  //     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px] flex-shrink-0">
  //       <circle cx="12" cy="12" r="4"/>
  //       <path d="M2 12h2M20 12h2M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
  //     </svg>
  //   ),
  // },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const { pathname } = useLocation();
  const active = pathname.startsWith('/observatory') ? 'observatory' : 'calls';

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#FBF5EA' }}>

      {/* Fixed sidebar */}
      <aside
        style={{
          position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 30,
          display: 'flex', flexDirection: 'column',
          borderRight: '1px solid #E8DABD', background: '#FBF5EA',
          width: expanded ? 192 : 56,
          transition: 'width 200ms ease-out', overflow: 'hidden',
        }}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', height: 60, flexShrink: 0, borderBottom: '1px solid #E8DABD' }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: '#1A0F08', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 6px rgba(70,38,15,0.18)' }}>
            <span style={{ color: '#E6B740', fontSize: 15, lineHeight: 1, fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 600 }}>दं</span>
          </div>
          <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', opacity: expanded ? 1 : 0, transition: 'opacity 150ms' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1A0F08', lineHeight: 1.2, fontFamily: 'Inter Tight, sans-serif' }}>Aurora</div>
            <div style={{ fontSize: 10, color: '#8F7354', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'Inter Tight, sans-serif' }}>Intelligence</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 8, flex: 1 }}>
          {TOP_NAV.map(item => {
            const on = active === item.route;
            return (
              <Link
                key={item.route}
                to={item.href}
                title={item.label}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: on ? '10px 10px 10px 8px' : '10px',
                  borderRadius: 8, textDecoration: 'none',
                  color: on ? '#1A0F08' : '#6B4E35',
                  background: on ? '#F6EDD8' : 'transparent',
                  borderLeft: `2px solid ${on ? '#E08A2A' : 'transparent'}`,
                  transition: 'background 100ms',
                  userSelect: 'none',
                }}
                onMouseEnter={e => { if (!on) (e.currentTarget as HTMLAnchorElement).style.background = '#F6EDD8'; }}
                onMouseLeave={e => { if (!on) (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; }}
              >
                {item.icon}
                <span style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', opacity: expanded ? 1 : 0, transition: 'opacity 150ms', fontFamily: 'Inter Tight, sans-serif' }}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 14px', borderTop: '1px solid #E8DABD' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#EEDFBF', border: '1px solid #E8DABD', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#473120', fontFamily: 'Inter Tight, sans-serif' }}>RL</span>
          </div>
          <span style={{ fontSize: 12, color: '#8F7354', whiteSpace: 'nowrap', overflow: 'hidden', opacity: expanded ? 1 : 0, transition: 'opacity 150ms', fontFamily: 'Inter Tight, sans-serif' }}>
            Radlabs
          </span>
        </div>
      </aside>

      {/* Main content — offset by sidebar width, fills remaining space */}
      <div style={{ flex: 1, height: '100%', marginLeft: 56, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}
