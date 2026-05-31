import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV = [
  {
    route: 'calls',
    href: '/',
    label: 'Sales calls',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 flex-shrink-0">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.36 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.34 1.85.573 2.81.7a2 2 0 0 1 1.72 2.03z"/>
      </svg>
    ),
  },
  {
    route: 'observatory',
    href: '/observatory',
    label: 'Observatory',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 flex-shrink-0">
        <circle cx="12" cy="12" r="4"/>
        <path d="M2 12h2M20 12h2M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
      </svg>
    ),
  },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const { pathname } = useLocation();
  const active = pathname.startsWith('/observatory') ? 'observatory' : 'calls';

  return (
    <div className="flex min-h-screen bg-zinc-50">
      {/* sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen z-30 flex flex-col
          bg-zinc-900 border-r border-zinc-800
          transition-all duration-200 ease-out overflow-hidden
          ${expanded ? 'w-48' : 'w-14'}
        `}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        {/* logo */}
        <div className="flex items-center gap-3 px-3.5 h-14 flex-shrink-0 border-b border-zinc-800">
          <div className="w-7 h-7 rounded-lg bg-zinc-700 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 20 20" className="w-4 h-4 text-zinc-300" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="10" cy="10" r="3.5"/>
              <path d="M10 2v2M10 16v2M2 10h2M16 10h2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className={`text-sm font-semibold text-zinc-100 whitespace-nowrap transition-opacity duration-150 ${expanded ? 'opacity-100' : 'opacity-0'}`}>
            Sales AI
          </span>
        </div>

        {/* nav */}
        <nav className="flex flex-col gap-1 p-2 flex-1">
          {NAV.map(item => (
            <Link
              key={item.route}
              to={item.href}
              title={item.label}
              className={`
                flex items-center gap-3 px-2.5 py-2.5 rounded-lg
                transition-colors duration-100 select-none
                ${active === item.route
                  ? 'bg-zinc-700 text-white'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}
              `}
            >
              {item.icon}
              <span className={`text-sm font-medium whitespace-nowrap transition-opacity duration-150 ${expanded ? 'opacity-100' : 'opacity-0'}`}>
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* footer */}
        <div className={`flex items-center gap-3 px-3.5 py-4 border-t border-zinc-800`}>
          <div className="w-7 h-7 rounded-full bg-zinc-600 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-zinc-200">RL</span>
          </div>
          <span className={`text-xs text-zinc-400 whitespace-nowrap transition-opacity duration-150 ${expanded ? 'opacity-100' : 'opacity-0'}`}>
            Radlabs
          </span>
        </div>
      </aside>

      {/* main content — offset by collapsed sidebar width */}
      <div className="flex-1 pl-14">
        {children}
      </div>
    </div>
  );
}
