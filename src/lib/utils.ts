export const GCS_AUDIO_BASE = 'https://storage.googleapis.com/radlabs-497004-ui/audio';

export function audioUrl(callId: string): string {
  // figure out extension from id (all files are .aac or .m4a)
  const m4aIds = ['WA0020','WA0021','WA0022','WA0023','WA0031','WA0032'];
  // ext detection
  const ext = m4aIds.some(x => callId.includes(x)) ? 'm4a' : 'aac';
  return `${GCS_AUDIO_BASE}/${callId}.${ext}`;
}

// A cited quote is "real" only if it's actual speech — not a placeholder the
// model wrote to mean "no quote" (null / N/A / "No exemplar quote available…").
// Mirrors the backend grounding eval (lib_eval.py _is_real_quote).
const QUOTE_PLACEHOLDERS = new Set(['null', 'none', 'n/a', 'na', '-', '—', '']);
const NO_QUOTE_RE = /\bno\s+(exemplar|antipattern|suitable|clear|specific|relevant|notable)?\s*quote\b|\bquote\s+(is\s+)?(not\s+)?available\b|\bnot\s+applicable\b/i;
export function isRealQuote(q: string | null | undefined): boolean {
  if (typeof q !== 'string') return false;
  const s = q.trim().toLowerCase();
  return s !== '' && !QUOTE_PLACEHOLDERS.has(s) && !NO_QUOTE_RE.test(s);
}

export function mmss(sec: number | undefined | null): string {
  if (sec == null) return '--:--';
  const s = Math.round(sec);
  return `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
}

export function scoreColor(score: number | null | undefined): string {
  if (score == null) return 'bg-slate-100 text-slate-600';
  if (score >= 8) return 'bg-emerald-100 text-emerald-700';
  if (score >= 6) return 'bg-green-100 text-green-700';
  if (score >= 4) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
}

export function scoreBadge(score: number | null | undefined): string {
  if (score == null) return 'text-slate-400';
  if (score >= 8) return 'text-emerald-600';
  if (score >= 6) return 'text-green-600';
  if (score >= 4) return 'text-amber-500';
  return 'text-red-500';
}

export function sentimentColor(s: string | undefined): string {
  switch(s) {
    case 'positive': return 'text-green-600 bg-green-50';
    case 'negative': return 'text-red-600 bg-red-50';
    case 'mixed': return 'text-amber-600 bg-amber-50';
    default: return 'text-slate-600 bg-slate-50';
  }
}

export function outcomeColor(o: string | undefined): string {
  switch(o) {
    case 'won': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'next_step_set': return 'text-blue-700 bg-blue-50 border-blue-200';
    case 'stalled': return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'lost': return 'text-red-700 bg-red-50 border-red-200';
    default: return 'text-slate-600 bg-slate-50 border-slate-200';
  }
}

export function shortId(id: string): string {
  return id.match(/WA\d+/)?.[0] ?? id;
}

export function getMomentNote(item: {note?: string} | string | undefined): string {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item.note ?? '';
}

export function getMomentSec(item: {at_sec?: number} | string | undefined): number | undefined {
  if (!item || typeof item === 'string') return undefined;
  return item.at_sec;
}
