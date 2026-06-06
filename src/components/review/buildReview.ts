import type { Call } from '../../types/analysis';
import { isRealQuote, getMomentNote, getMomentSec } from '../../lib/utils';

/* ============================================================
   buildReview — maps any real `Call` onto the Sales Call Review
   "REVIEW" shape consumed by the matrix + drawer renderers.
   This is what makes the approved design work for every call.
   ============================================================ */

export type Tone = 'good' | 'warn' | 'neutral';
export type StatusKind = 'pill' | 'good' | 'bad' | 'warn' | 'muted' | 'tick';

export interface RowStatus { kind: StatusKind; label?: string }
export interface SectionStatus { label: string; tone: Tone }

export interface ReviewMeta {
  id: string;
  idShort: string;
  lang: string;
  source: string;
  duration: string;
  durationSec: number;
  score: number;
  title: string;
  chips: string[];
  nextAction: string;
  strengths: string[];
  improve: string[];
  signals: string[];
}

/* superset row shape — each section fills the fields its RowInsight needs */
export interface SectionRow {
  status: RowStatus;
  metric?: string;
  line?: string;
  line1?: string;
  line2?: string;
  rep?: number;
  cust?: number;
  items?: string[];
  quote?: string;
}

/* superset detail shape — each renderer reads what it needs */
export interface ScoreRow { dim: string; t?: string; sec?: number; score: number | null; note?: string; quote?: string }
export interface CriteriaRow extends ScoreRow { weight: string; q: string; good: string; bad: string; reason?: string }
export interface StageRow { name: string; t?: string; sec?: number; score: number | null; ok: boolean; note?: string }
export interface Meter { k: string; v: number }
export interface SentEvent { t?: string; sec?: number; tone: string; text: string }
export interface ObjRow { t?: string; sec?: number; title: string; handled: string }
export interface Turn { who: 'rep' | 'customer'; t?: string; sec?: number; text: string }

export interface SectionDetailData {
  intro?: string;
  note?: string;
  body?: string;
  meta?: string;
  summary?: string;
  oneThing?: string;
  kpis?: [string, string][];
  radar?: Meter[];
  rows?: ScoreRow[] | CriteriaRow[];
  stages?: StageRow[];
  warnings?: string[];
  repPct?: number;
  custPct?: number;
  repTime?: string;
  custTime?: string;
  stats?: [string, string][];
  timedNote?: { t?: string; sec?: number; text: string } | null;
  events?: SentEvent[];
  meters?: Meter[];
  rep?: { tag: string; line: string; note: string };
  chips?: string[];
  objections?: ObjRow[];
  play?: { t?: string; sec?: number; title: string; state: string; customerSaid: string; repSaid: string } | null;
  strengths?: string[];
  turns?: Turn[];
}

export type SectionId =
  | 'overview' | 'scorecard' | 'criteria' | 'structure' | 'talktime'
  | 'sentiment' | 'voice' | 'objections' | 'winback' | 'coaching' | 'transcript';

export interface Section {
  id: SectionId;
  name: string;
  status: SectionStatus;
  row: SectionRow;
  detail: SectionDetailData;
}

export interface Review {
  meta: ReviewMeta;
  sections: Section[];
}

/* ---------- formatters ---------- */
const pad = (n: number) => String(n).padStart(2, '0');
function mmss(sec?: number | null): string {
  if (sec == null || isNaN(sec)) return '--:--';
  const s = Math.max(0, Math.round(sec));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
function mss(sec?: number | null): string {
  if (sec == null || isNaN(sec)) return '—';
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const titleCase = (s?: string) => (s ? s.replace(/_/g, ' ') : '');
const signed = (n: number) => (n >= 0 ? '+' : '') + n.toFixed(1);

/* The 8 AI scoring dimensions + their weighted rubric (shared with the
   Eval-criteria tab in the original app). Keys match scorecard.scores. */
export const EVAL_CRITERIA = [
  { key: 'opening_rapport', label: 'Opening & rapport', weight: '10%',
    q: 'Did the rep open warmly, introduce themselves clearly, and establish a human connection before diving into business?',
    good: 'Warm greeting, personal touch, references prior context, puts customer at ease.',
    bad: 'Jumping straight to questions or details with no rapport-building.' },
  { key: 'needs_discovery', label: 'Needs discovery', weight: '20%',
    q: "Did the rep ask open-ended questions to understand the customer's actual requirements, pain points, and goals?",
    good: 'Multiple open-ended questions, active listening, probing deeper into answers.',
    bad: 'Monologue, assumptions, no questions or only yes/no questions.' },
  { key: 'product_pitch', label: 'Product pitch', weight: '15%',
    q: "Did the rep present the product/service clearly, connecting features to the customer's specific needs?",
    good: "Tailored pitch referencing customer's stated needs, clear value proposition, key differentiators.",
    bad: 'Generic pitch, feature dump with no connection to needs, or no pitch at all.' },
  { key: 'objection_handling', label: 'Objection handling', weight: '20%',
    q: 'When the customer raised concerns or objections, did the rep acknowledge them and respond effectively?',
    good: 'Acknowledges concern, validates feeling, offers specific reframe or solution.',
    bad: 'Ignoring objections, becoming defensive, or unable to address concerns.' },
  { key: 'closing_next_step', label: 'Closing & next step', weight: '15%',
    q: 'Did the rep drive the conversation towards a concrete commitment or clear next action?',
    good: 'Explicit next step agreed, timeline set, follow-up committed.',
    bad: "Call ends vaguely with no agreed action or weak \"I'll send something\"." },
  { key: 'listening_talk_balance', label: 'Listening vs talking', weight: '10%',
    q: 'Did the rep maintain a healthy talk ratio — speaking enough to guide but listening enough to understand?',
    good: 'Rep talk ratio 40–60%. Customer feels heard. No long monologues.',
    bad: 'Rep dominates (>70%) or barely speaks (<25%). Long monologues without checking in.' },
  { key: 'empathy_tone', label: 'Empathy & tone', weight: '5%',
    q: "Did the rep's language and tone show genuine care, patience, and emotional attunement to the customer?",
    good: "Affirming language, mirrors customer's emotional state, patient with unclear answers.",
    bad: 'Robotic, dismissive, impatient, or overly formal/informal for context.' },
  { key: 'professionalism', label: 'Professionalism', weight: '5%',
    q: 'Did the rep conduct the call professionally — clear communication, accurate information, respectful throughout?',
    good: 'Clear diction, no misinformation, respectful even under pressure.',
    bad: 'Incorrect facts, disrespectful language, poor call management.' },
] as const;

function langLabel(langs: string[] = []): string {
  if (langs.length >= 2) return `${langs[0]} → ${langs[1]}`;
  return langs[0] ?? '';
}

function closeLikelihood(pct?: number): { label: string; tone: Tone } {
  if (pct == null) return { label: 'Unknown', tone: 'neutral' };
  if (pct >= 70) return { label: 'High close', tone: 'good' };
  if (pct >= 45) return { label: 'Medium close', tone: 'warn' };
  return { label: 'Low close', tone: 'neutral' };
}

function deriveRadar(call: Call): Meter[] {
  const s = call.scorecard?.scores ?? {};
  const overall = call.scorecard?.overall_score ?? 5;
  const pick = (...keys: string[]) => {
    for (const k of keys) { const v = s[k]; if (v != null) return v; }
    return overall;
  };
  return [
    { k: 'Discovery', v: pick('needs_discovery') },
    { k: 'Rapport', v: pick('opening_rapport') },
    { k: 'Product', v: pick('product_pitch') },
    { k: 'Objections', v: pick('objection_handling') },
    { k: 'Listening', v: pick('listening_talk_balance') },
    { k: 'Closing', v: pick('closing_next_step') },
  ];
}

export function buildReview(call: Call): Review {
  const sc = call.scorecard;
  const mx = call.metrics;
  const ob = call.objection;
  const co = call.coaching;
  const se = call.sentiment;
  const ae = call.audio_emotion;
  const st = call.structure;
  const tr = call.transcript;

  const durationSec = mx?.duration_sec ?? tr?.duration_estimate_sec ?? 0;
  const repPct = Math.round(mx?.rep_talk_pct ?? sc?.rep_talk_ratio_pct ?? 0);
  const custPct = Math.round(mx?.customer_talk_pct ?? (100 - repPct));
  const longestMono = mx?.longest_monologue;
  const nObj = ob?.objections?.length ?? 0;
  const nHandled = ob?.objections?.filter(o => o.handled_effectively).length ?? 0;
  const close = closeLikelihood(ob?.conversion_likelihood_pct);
  const lang = langLabel(tr?.languages);
  const score = sc?.overall_score ?? 0;

  const meta: ReviewMeta = {
    id: call.id,
    idShort: call.id.replace(/^AUD-/, ''),
    lang,
    source: call.asr_aligned ? 'ASR' : 'estimated',
    duration: mmss(durationSec),
    durationSec,
    score,
    title: sc?.one_line_verdict || tr?.overall_summary || 'Call review',
    chips: [
      ob?.outcome ? cap(titleCase(ob.outcome)) : '',
      ob?.conversion_likelihood_pct != null ? `${ob.conversion_likelihood_pct}% conversion` : '',
      lang,
      titleCase(tr?.call_type),
      mx?.rep_talk_pct != null || sc?.rep_talk_ratio_pct != null ? `Rep ${repPct}% talk` : '',
    ].filter(Boolean),
    nextAction: ob?.recommended_next_action || '—',
    strengths: (co?.top_strengths ?? []).slice(0, 3).map(s => s.point),
    improve: (co?.top_improvements ?? []).slice(0, 3).map(i => i.issue),
    signals: (ob?.buying_signals ?? []).slice(0, 3).map(b => b.signal),
  };

  const sections: Section[] = [];

  /* ---- overview ---- */
  sections.push({
    id: 'overview', name: 'Overview',
    status: { label: close.label, tone: close.tone },
    row: { metric: `${score}/10`, status: { kind: 'pill', label: ob?.outcome ? cap(titleCase(ob.outcome)) : 'Completed' } },
    detail: {
      kpis: [
        ['Rep talk-time', `${repPct}%`],
        ['Longest run', mss(longestMono?.sec)],
        ['Objections', `${nObj} handled`],
        ['Outcome', titleCase(ob?.outcome) || 'unclear'],
        ['Close likelihood', close.label.replace(' close', '')],
      ],
      radar: deriveRadar(call),
      note: co?.one_thing_to_change || sc?.one_line_verdict || '',
    },
  });

  /* ---- scorecard ---- */
  if (sc) {
    const dimRows: ScoreRow[] = EVAL_CRITERIA
      .filter(c => sc.scores[c.key] != null)
      .map(c => {
        const ev = sc.evidence?.[c.key] ?? {};
        return {
          dim: c.label,
          sec: ev.at_sec ?? undefined,
          t: ev.at_sec != null ? mmss(ev.at_sec) : undefined,
          score: sc.scores[c.key] ?? null,
          note: ev.why,
          quote: isRealQuote(ev.quote) ? ev.quote : undefined,
        };
      });
    const scStatus = score >= 7
      ? { kind: 'good' as StatusKind, label: close.label }
      : score >= 5 ? { kind: 'pill' as StatusKind, label: close.label }
      : { kind: 'bad' as StatusKind, label: 'Needs work' };
    sections.push({
      id: 'scorecard', name: 'Scorecard',
      status: { label: `Avg ${score}/10`, tone: score >= 7 ? 'good' : score >= 5 ? 'warn' : 'neutral' },
      row: {
        line: `Rep talk ${repPct}% · Longest run ${mss(longestMono?.sec)} · ${nObj} objections handled`,
        rep: repPct, cust: custPct,
        metric: mx?.turns != null ? `${mx.turns} turns` : `${dimRows.length} dims`,
        status: scStatus,
      },
      detail: {
        intro: `Scored across ${dimRows.length} dimensions · overall ${score}/10 · rep talk ${repPct}%`,
        rows: dimRows,
      },
    });
  }

  /* ---- eval criteria ---- */
  if (sc) {
    const critRows: CriteriaRow[] = EVAL_CRITERIA.map(c => {
      const ev = sc.evidence?.[c.key] ?? {};
      return {
        dim: c.label, weight: c.weight, q: c.q, good: c.good, bad: c.bad,
        score: sc.scores[c.key] ?? null,
        reason: ev.why,
        sec: ev.at_sec ?? undefined,
        t: ev.at_sec != null ? mmss(ev.at_sec) : undefined,
        quote: isRealQuote(ev.quote) ? ev.quote : undefined,
      };
    });
    const critStatus: RowStatus = score >= 7 ? { kind: 'good', label: 'Strong' }
      : score >= 5 ? { kind: 'warn', label: 'Mixed' } : { kind: 'bad', label: 'Needs work' };
    sections.push({
      id: 'criteria', name: 'Eval criteria',
      status: { label: 'Weighted rubric', tone: 'neutral' },
      row: { metric: `${EVAL_CRITERIA.length} dims`, status: critStatus },
      detail: {
        intro: 'Every call is scored by AI across 8 dimensions. Each dimension has a defined rubric — what good looks like, what bad looks like, and how much it contributes to the overall score.',
        rows: critRows,
      },
    });
  }

  /* ---- structure ---- */
  if (st) {
    const allOk = st.followed_sequence && st.phases.every(p => p.present);
    sections.push({
      id: 'structure', name: 'Structure',
      status: allOk
        ? { label: 'All stages ✓', tone: 'good' }
        : { label: `${st.phases_present_count}/${st.phases.length} stages`, tone: 'warn' },
      row: {
        line: st.verdict,
        metric: `${st.phases_present_count} stages`,
        status: allOk ? { kind: 'tick' } : { kind: 'warn', label: 'Gaps' },
      },
      detail: {
        intro: st.verdict,
        stages: st.phases.map(p => ({
          name: cap(titleCase(p.phase)),
          sec: p.at_sec,
          t: p.at_sec != null ? mmss(p.at_sec) : undefined,
          score: p.quality ?? null,
          ok: p.present,
          note: p.note,
        })),
        warnings: st.issues ?? [],
      },
    });
  }

  /* ---- talk-time ---- */
  if (mx) {
    const balance = repPct <= 45 ? 'Customer-led' : repPct >= 60 ? 'Rep-led' : 'Balanced';
    const interruption = mx.interruptions?.[0];
    sections.push({
      id: 'talktime', name: 'Talk-time',
      status: { label: balance, tone: 'neutral' },
      row: {
        line1: `Rep ${mmss(mx.rep_talk_sec)} · Customer ${mmss(mx.customer_talk_sec)}`,
        line2: `${mx.n_interruptions ?? 0} interruption${(mx.n_interruptions ?? 0) === 1 ? '' : 's'}` +
          (longestMono ? ` · ${Math.round(longestMono.sec)}s longest monologue (${longestMono.role})` : ''),
        metric: `${repPct}% Rep\n${custPct}% Cust`,
        status: { kind: 'pill', label: balance },
      },
      detail: {
        intro: call.asr_aligned ? 'Turn spans on ASR-anchored timestamps.' : 'Turn spans on estimated timestamps.',
        repPct, custPct,
        repTime: mmss(mx.rep_talk_sec), custTime: mmss(mx.customer_talk_sec),
        stats: [
          ['Turns', String(mx.turns ?? '—')],
          ['Rep questions', String(mx.rep_questions_asked ?? '—')],
          ['Interruptions', String(mx.n_interruptions ?? 0)],
          ['Longest monologue', longestMono ? `${Math.round(longestMono.sec)}s (${longestMono.role})` : '—'],
        ],
        timedNote: interruption
          ? { sec: interruption.at_sec, t: interruption.at_sec != null ? mmss(interruption.at_sec) : undefined, text: interruption.note }
          : null,
      },
    });
  }

  /* ---- sentiment ---- */
  if (se) {
    const sScore = se.customer_sentiment_score ?? 0;
    const tone: Tone = sScore > 0.15 ? 'good' : sScore < -0.15 ? 'warn' : 'neutral';
    sections.push({
      id: 'sentiment', name: 'Sentiment',
      status: { label: cap(se.customer_sentiment_overall || 'Neutral'), tone },
      row: {
        line: se.rep_tone_assessment || '',
        metric: signed(sScore),
        status: { kind: 'muted', label: cap(se.customer_sentiment_overall || 'Neutral') },
      },
      detail: {
        intro: `Sentiment (from words) · Customer: ${se.customer_sentiment_overall || 'neutral'} (${signed(sScore)})`,
        body: se.rep_tone_assessment || '',
        events: (se.key_positive_moments ?? []).map(m => {
          const s = getMomentSec(m);
          return { sec: s, t: s != null ? mmss(s) : undefined, tone: 'positive', text: getMomentNote(m) };
        }).filter(e => e.text),
      },
    });
  }

  /* ---- voice ---- */
  if (ae) {
    const repSum = ae.speaker_summaries?.find(s => /rep/i.test(s.who)) ?? ae.speakers?.find(s => /rep/i.test(s.who));
    const warmth = ae.rep_overall_warmth ?? 0;
    const vTone: Tone = warmth > 0.3 ? 'good' : warmth < -0.3 ? 'warn' : 'neutral';
    sections.push({
      id: 'voice', name: 'Voice',
      status: { label: warmth > 0.3 ? 'Warm & confident' : warmth < -0.3 ? 'Flat' : 'Measured', tone: vTone },
      row: { metric: 'Prosody', status: { kind: 'pill', label: cap(repSum?.energy || 'medium') } },
      detail: {
        intro: ae.headline || 'Voice & tone (prosody only).',
        meters: [
          { k: 'Customer valence', v: ae.customer_overall_valence ?? 0 },
          { k: 'Rep warmth', v: warmth },
        ],
        rep: {
          tag: repSum?.energy || 'medium',
          line: repSum?.overall_tone || 'Professional.',
          note: repSum?.emotional_shift || repSum?.baseline_voice || '',
        },
      },
    });
  }

  /* ---- objections ---- */
  if (ob && nObj > 0) {
    const allHandled = nHandled === nObj;
    sections.push({
      id: 'objections', name: 'Objections',
      status: { label: allHandled ? 'All handled' : `${nHandled}/${nObj} handled`, tone: allHandled ? 'good' : 'warn' },
      row: {
        items: ob.objections.slice(0, 2).map(o => o.objection),
        metric: `${nObj} total`,
        status: allHandled ? { kind: 'good', label: 'All handled' } : { kind: 'warn', label: `${nHandled}/${nObj}` },
      },
      detail: {
        chips: [
          ob.outcome ? titleCase(ob.outcome) : '',
          ob.conversion_likelihood_pct != null ? `${ob.conversion_likelihood_pct}% conversion` : '',
        ].filter(Boolean),
        objections: ob.objections.map(o => ({
          sec: o.at_sec,
          t: o.at_sec != null ? mmss(o.at_sec) : undefined,
          title: o.objection,
          handled: o.how_handled,
        })),
      },
    });
  }

  /* ---- win-back (only when the customer was burnt) ---- */
  if (call.winback?.burnt_customer && call.winback.trust_concerns?.length) {
    const wb = call.winback;
    const tc = wb.trust_concerns[0];
    sections.push({
      id: 'winback', name: 'Win-back',
      status: { label: tc.rep_handled_well ? 'Handled' : 'Open', tone: tc.rep_handled_well ? 'good' : 'warn' },
      row: {
        quote: tc.concern,
        line: tc.how_rep_answered,
        metric: `${wb.trust_concerns.length} play${wb.trust_concerns.length === 1 ? '' : 's'}`,
        status: { kind: 'pill', label: tc.rep_handled_well ? 'Handled' : 'Active' },
      },
      detail: {
        intro: wb.summary,
        play: {
          sec: tc.at_sec,
          t: tc.at_sec != null ? mmss(tc.at_sec) : undefined,
          title: tc.concern,
          state: tc.rep_handled_well ? 'handled' : 'open',
          customerSaid: tc.customer_quote,
          repSaid: tc.how_rep_answered,
        },
      },
    });
  }

  /* ---- coaching ---- */
  if (co) {
    sections.push({
      id: 'coaching', name: 'Coaching',
      status: { label: 'To review', tone: 'warn' },
      row: {
        line: co.one_thing_to_change || (co.top_improvements?.[0]?.issue ?? ''),
        metric: `${co.top_strengths?.length ?? 0} strength${(co.top_strengths?.length ?? 0) === 1 ? '' : 's'}`,
        status: { kind: 'warn', label: 'To review' },
      },
      detail: {
        oneThing: co.one_thing_to_change || '',
        strengths: (co.top_strengths ?? []).map(s => s.point),
      },
    });
  }

  /* ---- transcript ---- */
  if (tr) {
    sections.push({
      id: 'transcript', name: 'Transcript',
      status: { label: call.asr_aligned ? 'ASR-anchored' : 'Estimated', tone: 'neutral' },
      row: {
        line: tr.overall_summary,
        metric: mmss(durationSec),
        status: { kind: 'muted', label: call.asr_aligned ? 'Indexed' : 'Estimated' },
      },
      detail: {
        meta: `${(tr.languages ?? []).join(' · ')} · ${tr.utterances?.length ?? 0} turns · ${call.asr_aligned ? 'ASR-anchored' : 'estimated'}`,
        summary: tr.overall_summary,
        turns: (tr.utterances ?? []).slice(0, 8).map(u => ({
          who: u.role === 'sales_rep' ? 'rep' : 'customer',
          sec: u.approx_start_sec,
          t: mmss(u.approx_start_sec),
          text: u.text_en || u.text,
        })),
      },
    });
  }

  return { meta, sections };
}
