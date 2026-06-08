import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { shortId } from '../lib/utils';
import Icon from '../components/review/Icon';
import type { IconName } from '../components/review/Icon';
import logo from '../assets/logo.png';
import '../styles/review.css';   // Dawn tokens (:root)
import '../styles/analytics.css';

const calls = callsRaw as unknown as Call[];

type OutcomeLabel = 'Next step' | 'Stalled' | 'Unclear' | 'Lost';
type OutcomeKind = 'success' | 'warning' | 'neutral' | 'danger';

const OUTCOME_KIND: Record<OutcomeLabel, OutcomeKind> = {
  'Next step': 'success', 'Stalled': 'warning', 'Unclear': 'neutral', 'Lost': 'danger',
};

function outcomeLabel(o?: string): OutcomeLabel {
  switch (o) {
    case 'won':
    case 'next_step_set': return 'Next step';
    case 'stalled':       return 'Stalled';
    case 'lost':          return 'Lost';
    default:              return 'Unclear';
  }
}

interface Row {
  rank: number;
  call: string;
  id: string;
  score: number;
  duration: string;
  durationSec: number;
  outcome: OutcomeLabel;
  conv: number;
  langs: string;
  href: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const mss = (sec: number) => (sec > 0 ? `${Math.floor(sec / 60)}:${pad(Math.round(sec) % 60)}` : '—');
const scoreBandCls = (s: number) => (s >= 7 ? 'score--hi' : s >= 5 ? 'score--mid' : 'score--lo');

type SortCol = 'rank' | 'score' | 'duration' | 'conv';
interface Sort { col: SortCol; dir: 'asc' | 'desc' }

function Rail() {
  return (
    <nav className="rail">
      <Link to="/" className="rail__logo" title="Radlabs"><img src={logo} alt="Radlabs" /></Link>
      <button className="rail__btn" aria-current="true" title="Calls"><Icon name="phone" size={20} /></button>
      <div className="rail__sp" />
      <div className="rail__me">RL</div>
    </nav>
  );
}

function SparkBar({ rows }: { rows: Row[] }) {
  const hi = rows.filter(r => r.score >= 7).length;
  const mid = rows.filter(r => r.score >= 5 && r.score < 7).length;
  const lo = rows.filter(r => r.score < 5).length;
  return (
    <div className="sparkbar">
      <div className="sparkbar__track">
        <span className="sparkbar__seg" style={{ flex: hi || 0.0001, background: 'var(--success-500)' }} />
        <span className="sparkbar__seg" style={{ flex: mid || 0.0001, background: 'var(--warning-500)' }} />
        <span className="sparkbar__seg" style={{ flex: lo || 0.0001, background: 'var(--danger-500)' }} />
      </div>
      <div className="sparkbar__legend">
        <span><i style={{ background: 'var(--success-500)' }} />{hi} strong</span>
        <span><i style={{ background: 'var(--warning-500)' }} />{mid} mid</span>
        <span><i style={{ background: 'var(--danger-500)' }} />{lo} low</span>
      </div>
    </div>
  );
}

interface Kpi { id: string; label: string; value: string; unit: string; icon: IconName; sub: string }

function KpiCard({ k }: { k: Kpi }) {
  return (
    <div className="kpi">
      <div className="kpi__top">
        <span className="kpi__label">{k.label}</span>
        <span className="kpi__icon"><Icon name={k.icon} size={18} /></span>
      </div>
      <div className="kpi__val">{k.value}{k.unit && <span className="kpi__unit">{k.unit}</span>}</div>
      <div className="kpi__sub">{k.sub}</div>
    </div>
  );
}

function SortHeader({ label, col, sort, onSort, numeric }: { label: string; col: SortCol; sort: Sort; onSort: (c: SortCol) => void; numeric?: boolean }) {
  const active = sort.col === col;
  return (
    <th className={'th-sortable' + (numeric ? ' th-num' : '')} data-active={active} onClick={() => onSort(col)}>
      {label}
      <span className="caret">{active && sort.dir === 'asc' ? '▲' : '▼'}</span>
    </th>
  );
}

export default function HomeAnalytics() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>({ col: 'rank', dir: 'asc' });
  const [filter, setFilter] = useState<'all' | OutcomeLabel>('all');
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const { allRows, kpis, lastUpdated } = useMemo(() => {
    const analyzed = calls.filter(c => c.scorecard?.overall_score != null);
    const pending = calls.filter(c => c.scorecard?.overall_score == null);

    const ranked = [...analyzed].sort((a, b) => (b.scorecard!.overall_score) - (a.scorecard!.overall_score));
    const allRows: Row[] = ranked.map((c, i) => {
      const sec = c.metrics?.duration_sec ?? c.transcript?.duration_estimate_sec ?? 0;
      return {
        rank: i + 1,
        call: shortId(c.id),
        id: c.id,
        score: c.scorecard!.overall_score,
        duration: mss(sec),
        durationSec: sec,
        outcome: outcomeLabel(c.objection?.outcome),
        conv: c.objection?.conversion_likelihood_pct ?? 0,
        langs: (c.transcript?.languages ?? []).join(' · '),
        href: `/call/${c.id}`,
      };
    });

    const avg = analyzed.length ? analyzed.reduce((s, c) => s + c.scorecard!.overall_score, 0) / analyzed.length : 0;
    const won = analyzed.filter(c => c.objection?.outcome === 'won' || c.objection?.outcome === 'next_step_set').length;
    const successRate = analyzed.length ? Math.round((won / analyzed.length) * 100) : 0;

    const kpis: Kpi[] = [
      { id: 'avg',      label: 'Avg score',    value: avg.toFixed(1),         unit: '/10', icon: 'target',    sub: `across ${analyzed.length} calls` },
      { id: 'success',  label: 'Success rate', value: String(successRate),    unit: '%',   icon: 'trendUp',   sub: `${won} reached next step` },
      { id: 'analyzed', label: 'Analyzed',     value: String(analyzed.length), unit: '',   icon: 'layers',    sub: 'sessions processed' },
      { id: 'pending',  label: 'Pending',      value: String(pending.length),  unit: '',   icon: 'hourglass', sub: pending.length ? `${pending.length} in queue` : 'none in queue' },
    ];

    const now = new Date();
    const lastUpdated = `Today, ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return { allRows, kpis, lastUpdated };
  }, []);

  const onSort = (col: SortCol) =>
    setSort(s => (s.col === col ? { col, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: col === 'rank' ? 'asc' : 'desc' }));

  const rows = useMemo(() => {
    let out = allRows.filter(r => {
      if (filter !== 'all' && r.outcome !== filter) return false;
      const q = query.trim().toLowerCase();
      if (q && !(r.call.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.langs.toLowerCase().includes(q))) return false;
      return true;
    });
    const dir = sort.dir === 'asc' ? 1 : -1;
    out = [...out].sort((a, b) => {
      if (sort.col === 'duration') return (a.durationSec - b.durationSec) * dir;
      return ((a[sort.col] as number) - (b[sort.col] as number)) * dir;
    });
    return out;
  }, [allRows, query, sort, filter]);

  const outcomes: Array<'all' | OutcomeLabel> = ['all', 'Next step', 'Stalled', 'Unclear', 'Lost'];
  const sortCols: [SortCol, string][] = [['rank', 'Rank'], ['score', 'Score'], ['duration', 'Duration'], ['conv', 'Conversion']];
  const sortLabel = sortCols.find(([c]) => c === sort.col)?.[1] ?? 'Rank';

  return (
    <div className="analytics-root">
      <div className="layout">
        <Rail />
        <main className="content">
          <div className="wrap">
            {/* header */}
            <header className="head">
              <div>
                <div className="head__eyebrow">Sales intelligence</div>
                <h1 className="head__title">Call analytics</h1>
                <p className="head__sub">{allRows.length} sessions analyzed · Powered by Radlabs</p>
              </div>
              <div className="head__right">
                <span className="synced"><i />Last updated · {lastUpdated}</span>
                <SparkBar rows={allRows} />
              </div>
            </header>

            {/* KPI cards */}
            <section className="kpis">
              {kpis.map(k => <KpiCard k={k} key={k.id} />)}
            </section>

            {/* leaderboard */}
            <section className="board">
              <div className="board__head">
                <h2 className="board__title">Performance leaderboard</h2>
                <span className="board__count">{rows.length === allRows.length ? `${allRows.length} records` : `${rows.length} of ${allRows.length}`}</span>
              </div>

              <div className="toolbar">
                <label className="search">
                  <Icon name="search" size={17} />
                  <input placeholder="Search calls, IDs, languages…" value={query} onChange={e => setQuery(e.target.value)} />
                </label>
                <div className="toolbar__sp" />

                <div className="menu">
                  <button className="gbtn" aria-expanded={filterOpen} onClick={() => { setFilterOpen(o => !o); setSortOpen(false); }}>
                    <Icon name="filter" size={16} />{filter === 'all' ? 'All outcomes' : filter}
                  </button>
                  {filterOpen && (
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 20 }} onClick={() => setFilterOpen(false)} />
                      <div className="menu__pop">
                        {outcomes.map(o => (
                          <button key={o} className="menu__row" aria-pressed={filter === o} onClick={() => { setFilter(o); setFilterOpen(false); }}>
                            {o === 'all' ? 'All outcomes' : o}
                            {filter === o && <span className="menu__check"><Icon name="check" size={14} /></span>}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="menu">
                  <button className="gbtn" aria-expanded={sortOpen} onClick={() => { setSortOpen(o => !o); setFilterOpen(false); }}>
                    Sort by {sortLabel}<Icon name="chevronD" size={15} />
                  </button>
                  {sortOpen && (
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 20 }} onClick={() => setSortOpen(false)} />
                      <div className="menu__pop">
                        {sortCols.map(([c, lbl]) => (
                          <button key={c} className="menu__row" aria-pressed={sort.col === c} onClick={() => { onSort(c); setSortOpen(false); }}>
                            {lbl}
                            {sort.col === c && <span className="menu__check"><Icon name="check" size={14} /></span>}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <table className="tbl">
                <thead>
                  <tr>
                    <SortHeader label="#" col="rank" sort={sort} onSort={onSort} />
                    <th>Call</th>
                    <SortHeader label="Score" col="score" sort={sort} onSort={onSort} numeric />
                    <SortHeader label="Duration" col="duration" sort={sort} onSort={onSort} numeric />
                    <th>Outcome</th>
                    <SortHeader label="Conv." col="conv" sort={sort} onSort={onSort} numeric />
                    <th>Languages</th>
                    <th className="c-action"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id} onClick={() => navigate(r.href)}>
                      <td className="c-rank">{pad(r.rank)}</td>
                      <td className="c-call">
                        <Link className="call-name" to={r.href} onClick={e => e.stopPropagation()}>{r.call}<Icon name="extUp" size={14} style={{ opacity: 0 }} /></Link>
                        <div className="call-id">{r.id}</div>
                      </td>
                      <td className="c-score th-num">
                        <span className={'score ' + scoreBandCls(r.score)}>{r.score % 1 === 0 ? r.score : r.score.toFixed(1)}<span className="u">/10</span></span>
                      </td>
                      <td className="c-num c-dur th-num">{r.duration}</td>
                      <td className="c-outcome"><span className={'pill pill--' + OUTCOME_KIND[r.outcome]}><i />{r.outcome}</span></td>
                      <td className="c-num c-conv th-num">{r.conv}%</td>
                      <td className="c-lang">{r.langs}</td>
                      <td className="c-action">
                        <Link className="open-btn" to={r.href} onClick={e => e.stopPropagation()}>Open call<Icon name="arrowR" size={14} /></Link>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={8}><div className="empty"><span className="deva">दं</span>No calls match your search.</div></td></tr>
                  )}
                </tbody>
              </table>

              <div className="foot-note"><Icon name="layers" size={13} />Showing {rows.length} of {allRows.length} analyzed sessions · Powered by Radlabs</div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
