import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import callsRaw from '../data/calls.json';
import type { Call } from '../types/analysis';
import { fmtTime } from '../components/atelier/atelierUtils';
import { audioUrl, isRealQuote } from '../lib/utils';
import { PlayerProvider, usePlayer } from '../context/PlayerContext';
import AtelierMasthead from '../components/atelier/AtelierMasthead';
import AtelierButton from '../components/atelier/AtelierButton';
import AtelierTabs, { useActiveTab } from '../components/atelier/AtelierTabs';
import AtelierSeekButton from '../components/atelier/AtelierSeekButton';
import AtelierPlayerBar from '../components/atelier/AtelierPlayerBar';

// Original AI analysis components — full detail
import ScoreTable from '../components/ScoreTable';
import PhaseTracker from '../components/PhaseTracker';
import TalkTime from '../components/TalkTime';
import SentimentView from '../components/SentimentView';
import VoiceView from '../components/VoiceView';
import ObjectionsView from '../components/ObjectionsView';
import WinbackView from '../components/WinbackView';
import CoachingView from '../components/CoachingView';
import TranscriptView from '../components/TranscriptView';
import AtelierSkillRadar from '../components/atelier/AtelierSkillRadar';
import AtelierCoachingNotes from '../components/atelier/AtelierCoachingNotes';

const calls = callsRaw as unknown as Call[];

const EVAL_CRITERIA = [
  {
    key: 'opening_rapport',
    label: 'Opening & rapport',
    description: 'Did the rep open warmly, introduce themselves clearly, and establish a human connection before diving into business?',
    good: 'Warm greeting, personal touch, references prior context, puts customer at ease.',
    bad: 'Jumping straight to questions or details with no rapport-building.',
    weight: '10%',
  },
  {
    key: 'needs_discovery',
    label: 'Needs discovery',
    description: "Did the rep ask open-ended questions to understand the customer's actual requirements, pain points, and goals?",
    good: 'Multiple open-ended questions, active listening, probing deeper into answers.',
    bad: 'Monologue, assumptions, no questions or only yes/no questions.',
    weight: '20%',
  },
  {
    key: 'product_pitch',
    label: 'Product pitch',
    description: "Did the rep present the product/service clearly, connecting features to the customer's specific needs?",
    good: "Tailored pitch referencing customer's stated needs, clear value proposition, key differentiators.",
    bad: 'Generic pitch, feature dump with no connection to needs, or no pitch at all.',
    weight: '15%',
  },
  {
    key: 'objection_handling',
    label: 'Objection handling',
    description: 'When the customer raised concerns or objections, did the rep acknowledge them and respond effectively?',
    good: 'Acknowledges concern, validates feeling, offers specific reframe or solution.',
    bad: 'Ignoring objections, becoming defensive, or unable to address concerns.',
    weight: '20%',
  },
  {
    key: 'closing_next_step',
    label: 'Closing & next step',
    description: 'Did the rep drive the conversation towards a concrete commitment or clear next action?',
    good: 'Explicit next step agreed, timeline set, follow-up committed.',
    bad: "Call ends vaguely with no agreed action or weak \"I'll send something\".",
    weight: '15%',
  },
  {
    key: 'listening_talk_balance',
    label: 'Listening vs talking',
    description: 'Did the rep maintain a healthy talk ratio — speaking enough to guide but listening enough to understand?',
    good: 'Rep talk ratio 40–60%. Customer feels heard. No long monologues.',
    bad: 'Rep dominates (>70%) or barely speaks (<25%). Long monologues without checking in.',
    weight: '10%',
  },
  {
    key: 'empathy_tone',
    label: 'Empathy & tone',
    description: "Did the rep's language and tone show genuine care, patience, and emotional attunement to the customer?",
    good: "Affirming language, mirrors customer's emotional state, patient with unclear answers.",
    bad: 'Robotic, dismissive, impatient, or overly formal/informal for context.',
    weight: '5%',
  },
  {
    key: 'professionalism',
    label: 'Professionalism',
    description: 'Did the rep conduct the call professionally — clear communication, accurate information, respectful throughout?',
    good: 'Clear diction, no misinformation, respectful even under pressure.',
    bad: 'Incorrect facts, disrespectful language, poor call management.',
    weight: '5%',
  },
];

function deriveRadar(call: Call) {
  const sc = call.scorecard;
  if (!sc) return [
    { axis: 'Discovery', v: 5 }, { axis: 'Rapport', v: 5 },
    { axis: 'Product',   v: 5 }, { axis: 'Objections', v: 5 },
    { axis: 'Listening', v: 5 }, { axis: 'Closing', v: 5 },
  ];
  const s = sc.scores;
  const pick = (keys: string[]) => { for (const k of keys) { const v = s[k]; if (v != null) return v; } return sc.overall_score ?? 5; };
  return [
    { axis: 'Discovery',  v: pick(['needs_discovery', 'discovery']) },
    { axis: 'Rapport',    v: pick(['rapport', 'opening']) },
    { axis: 'Product',    v: pick(['pitch', 'product_knowledge']) },
    { axis: 'Objections', v: pick(['objection_handling']) },
    { axis: 'Listening',  v: pick(['listening', 'engagement']) },
    { axis: 'Closing',    v: pick(['closing', 'close']) },
  ];
}

function deriveCoaching(call: Call) {
  const co = call.coaching;
  if (!co) return [];
  const notes = [];
  for (const s of (co.top_strengths ?? []).slice(0, 2))
    notes.push({ kind: 'win' as const, title: s.point.slice(0, 70), body: isRealQuote(s.quote) ? s.quote!.slice(0, 130) : '' });
  for (const imp of (co.top_improvements ?? []).slice(0, 2))
    notes.push({ kind: 'fix' as const, title: imp.issue.slice(0, 70), body: imp.fix?.slice(0, 130) ?? '' });
  if (co.one_thing_to_change)
    notes.push({ kind: 'habit' as const, title: 'One thing to change', body: co.one_thing_to_change.slice(0, 130) });
  return notes.slice(0, 5);
}

function AudioMount({ src }: { src: string }) {
  const { audioRef, setCurrentTime, setDuration, setPlaying } = usePlayer();
  return (
    <audio
      ref={audioRef}
      src={src}
      preload="metadata"
      style={{ display: 'none' }}
      onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
      onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); setCurrentTime(0); }}
    />
  );
}

function CostSection({ call }: { call: Call }) {
  const tr = call.transcript;
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderTop: '1px solid #E8DABD', borderBottom: '1px solid #E8DABD', marginBottom: 24 }}>
        {[
          { label: 'Total cost',         value: `₹${call.cost_inr_total}` },
          { label: 'ASR aligned',        value: call.asr_aligned ? 'Yes' : 'No' },
          { label: 'Utterances snapped', value: call.asr_n_snapped != null ? `${call.asr_n_snapped} / ${tr?.utterances?.length ?? '—'}` : '—' },
        ].map(({ label, value }, i) => (
          <div key={label} style={{ padding: '20px 0', paddingRight: 24, borderRight: i < 2 ? '1px solid #E8DABD' : 'none', paddingLeft: i > 0 ? 24 : 0 }}>
            <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, color: '#8F7354', marginBottom: 8, fontFamily: 'Inter Tight, sans-serif' }}>{label}</p>
            <p style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 26, fontWeight: 500, color: '#1A0F08', fontVariationSettings: '"opsz" 60' }}>{value}</p>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 13, color: '#8F7354', lineHeight: 1.75, maxWidth: 560, fontFamily: 'Inter Tight, sans-serif' }}>
        Every AI call is logged to{' '}
        <code style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, background: '#F6EDD8', padding: '1px 6px', borderRadius: 4, border: '1px solid #E8DABD', color: '#473120' }}>
          out/audit.jsonl
        </code>.{' '}
        {call.asr_aligned
          ? `Timestamps are ASR-anchored: ${call.asr_n_snapped} utterances snapped to real word onsets.`
          : 'Timestamps are Gemini estimates — add --stages asr to anchor.'}
      </p>
    </div>
  );
}

/* Minimal inline sidebar — same visual as Shell but rendered directly here
   so we don't nest Shell inside Shell's overflow:hidden content area. */
function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  return (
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
        {[
          { href: '/', label: 'Sales calls', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18, flexShrink: 0 }}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.36 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.34 1.85.573 2.81.7a2 2 0 0 1 1.72 2.03z"/></svg> },
          { href: '/observatory', label: 'Observatory', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18, flexShrink: 0 }}><circle cx="12" cy="12" r="4"/><path d="M2 12h2M20 12h2M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg> },
        ].map(item => (
          <Link
            key={item.href}
            to={item.href}
            title={item.label}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px', borderRadius: 8, textDecoration: 'none',
              color: '#6B4E35', background: 'transparent',
              transition: 'background 100ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F6EDD8')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {item.icon}
            <span style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', opacity: expanded ? 1 : 0, transition: 'opacity 150ms', fontFamily: 'Inter Tight, sans-serif' }}>
              {item.label}
            </span>
          </Link>
        ))}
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
  );
}

export default function AtelierDetail() {
  const { id } = useParams<{ id: string }>();
  const [tab] = useActiveTab();

  const call = calls.find(c => c.id === id);

  if (!call) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: '#FBF5EA', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#8F7354', marginBottom: 16, fontFamily: 'Inter Tight, sans-serif' }}>Call not found: {id}</p>
          <Link to="/" style={{ color: '#D84A28', fontFamily: 'Inter Tight, sans-serif', fontSize: 13 }}>← All calls</Link>
        </div>
      </div>
    );
  }

  const sc  = call.scorecard;
  const mx  = call.metrics;
  const ob  = call.objection;
  const co  = call.coaching;
  const tr  = call.transcript;

  const repTalk     = mx?.rep_talk_pct ?? sc?.rep_talk_ratio_pct ?? 0;
  const longestMono = mx?.longest_monologue?.sec ?? 0;
  const radar       = deriveRadar(call);
  const coaching    = deriveCoaching(call);

  const closeLikelihood = ob?.conversion_likelihood_pct != null
    ? ob.conversion_likelihood_pct >= 70 ? 'High'
    : ob.conversion_likelihood_pct >= 45 ? 'Medium–high'
    : 'Low'
    : 'Unknown';

  const langs     = tr?.languages ?? [];
  const langLabel = langs.length >= 2 ? `${langs[0]} → ${langs[1]}` : langs[0] ?? '';

  return (
    <PlayerProvider>
      {/* Fixed sidebar — rendered outside the scroll container */}
      <Sidebar />

      {/* Content column, offset by sidebar. The document scrolls naturally —
          no fixed-height / overflow:hidden box. The top bar and tab bar stick. */}
      <div style={{
        marginLeft: 56,
        minHeight: '100vh',
        background: '#FBF5EA',
        fontFamily: 'Inter Tight, sans-serif',
        color: '#1A0F08',
      }}>
        <AudioMount src={audioUrl(call.id)} />

        {/* ── Top bar — sticky ── */}
        <div style={{ padding: '0 48px', height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E8DABD', position: 'sticky', top: 0, zIndex: 20, background: '#FBF5EA' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#6B4E35' }}>
            <Link to="/" style={{ color: '#6B4E35', textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#1A0F08')}
              onMouseLeave={e => (e.currentTarget.style.color = '#6B4E35')}
            >All calls</Link>
            <span style={{ color: '#D7C199' }}>—</span>
            <span style={{ color: '#1A0F08', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{call.id}</span>
            <span style={{ color: '#B39B7C' }}>·</span>
            <span>{langLabel}</span>
            {call.asr_aligned && <><span style={{ color: '#B39B7C' }}>·</span><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#4C8B3A' }}>ASR</span></>}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <AtelierButton variant="secondary">Share</AtelierButton>
            <AtelierButton variant="primary">Set next step</AtelierButton>
          </div>
        </div>

        {/* Masthead */}
        <div style={{ padding: '24px 48px 16px' }}>
          <AtelierMasthead
            verdict={sc?.one_line_verdict ?? 'Call review'}
            score={sc?.overall_score ?? 0}
            callId={call.id}
            languages={tr?.languages}
            callType={tr?.call_type}
            outcome={ob?.outcome}
            conversionPct={ob?.conversion_likelihood_pct}
            nextAction={ob?.recommended_next_action}
            repTalkPct={mx?.rep_talk_pct}
            strengths={co?.top_strengths?.slice(0,3).map(s => s.point) ?? []}
            improvements={co?.top_improvements?.slice(0,2).map(i => i.issue) ?? []}
            buyingSignals={ob?.buying_signals?.slice(0,2).map(b => b.signal) ?? []}
          />
        </div>

        {/* Sticky tab bar — its own component, sticks below the 52px top bar */}
        <AtelierTabs paddingLeft={48} top={52} />

        {/* Tab content */}
        <div style={{ padding: '36px 48px 80px', maxWidth: 960 }}>

            {/* OVERVIEW */}
            {tab === 'overview' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 0, borderTop: '1px solid #E8DABD', borderBottom: '1px solid #E8DABD', marginBottom: 40 }}>
                  {[
                    { label: 'Rep talk-time',   value: `${Math.round(repTalk)}%` },
                    { label: 'Longest run',      value: fmtTime(longestMono) },
                    { label: 'Objections',       value: `${ob?.objections?.length ?? 0} handled` },
                    { label: 'Outcome',          value: (ob?.outcome ?? 'unclear').replace(/_/g, ' ') },
                    { label: 'Close likelihood', value: closeLikelihood },
                  ].map(({ label, value }, i) => (
                    <div key={label} style={{ padding: '18px 0', paddingRight: 20, borderRight: i < 4 ? '1px solid #E8DABD' : 'none', paddingLeft: i > 0 ? 20 : 0 }}>
                      <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, color: '#8F7354', marginBottom: 6 }}>{label}</p>
                      <p style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, fontWeight: 500, color: '#1A0F08', fontVariationSettings: '"opsz" 60', letterSpacing: '-0.01em' }}>{value}</p>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 48, alignItems: 'start' }}>
                  <div>
                    {sc && <ScoreTable sc={sc} />}
                  </div>
                  <div style={{ position: 'sticky', top: 24 }}>
                    <AtelierSkillRadar axes={radar} />
                    <div style={{ borderTop: '1px solid #E8DABD', paddingTop: 24, marginTop: 32 }}>
                      <AtelierCoachingNotes notes={coaching} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCORECARD */}
            {tab === 'scorecard' && sc && <ScoreTable sc={sc} />}

            {/* EVAL CRITERIA */}
            {tab === 'criteria' && (
              <div>
                <div style={{ marginBottom: 32 }}>
                  <h2 style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 26, fontWeight: 500, letterSpacing: '-0.01em', color: '#1A0F08', marginBottom: 8, fontVariationSettings: '"opsz" 60' }}>
                    Evaluation criteria
                  </h2>
                  <p style={{ fontSize: 14, color: '#6B4E35', lineHeight: 1.7, maxWidth: 620 }}>
                    Every call is scored by AI across 8 dimensions. Each dimension has a defined rubric — what good looks like, what bad looks like, and how much it contributes to the overall score.
                  </p>
                </div>

                <div>
                  {EVAL_CRITERIA.map((c) => {
                    const score = sc?.scores?.[c.key as keyof typeof sc.scores];
                    const ev = sc?.evidence?.[c.key] as { at_sec?: number; quote?: string; why?: string } | undefined;
                    const scoreColor = score == null ? '#B39B7C' : score >= 8 ? '#4C8B3A' : score >= 6 ? '#C06E15' : '#C8371B';

                    return (
                      <div key={c.key} style={{ borderTop: '1px solid #E8DABD', padding: '28px 0', display: 'grid', gridTemplateColumns: '1fr 80px', gap: 32, alignItems: 'start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1A0F08', margin: 0 }}>{c.label}</h3>
                            <span style={{ fontSize: 11, background: '#F6EDD8', border: '1px solid #E8DABD', borderRadius: 999, padding: '2px 10px', color: '#8F7354', fontWeight: 600, letterSpacing: '0.05em' }}>
                              {c.weight}
                            </span>
                          </div>
                          <p style={{ fontSize: 14, color: '#473120', lineHeight: 1.65, marginBottom: 14 }}>{c.description}</p>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                            <div style={{ padding: '10px 14px', background: '#E3EFD8', borderRadius: 8, border: '1px solid #c5ddb5' }}>
                              <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700, color: '#4C8B3A', marginBottom: 5 }}>Good (7–10)</p>
                              <p style={{ fontSize: 12, color: '#2e5a24', lineHeight: 1.55 }}>{c.good}</p>
                            </div>
                            <div style={{ padding: '10px 14px', background: '#F7DBD3', borderRadius: 8, border: '1px solid #e5b8ad' }}>
                              <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700, color: '#C8371B', marginBottom: 5 }}>Needs work (1–5)</p>
                              <p style={{ fontSize: 12, color: '#8a2510', lineHeight: 1.55 }}>{c.bad}</p>
                            </div>
                          </div>
                          {ev?.why && (
                            <div style={{ padding: '12px 16px', background: '#FBF5EA', border: '1px solid #E8DABD', borderRadius: 8 }}>
                              <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, color: '#C06E15', marginBottom: 6 }}>AI reasoning for this call</p>
                              <p style={{ fontSize: 13, color: '#473120', lineHeight: 1.65 }}>{ev.why}</p>
                              {(isRealQuote(ev.quote) || (ev.at_sec != null && ev.at_sec > 0)) && (
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 8, paddingTop: 8, borderTop: '1px solid #E8DABD' }}>
                                  {ev.at_sec != null && ev.at_sec > 0 && (
                                    <span style={{ flexShrink: 0, paddingTop: 1 }}>
                                      <AtelierSeekButton sec={ev.at_sec} />
                                    </span>
                                  )}
                                  {isRealQuote(ev.quote) && (
                                    <p style={{ fontSize: 12, color: '#8F7354', fontStyle: 'italic', lineHeight: 1.55 }}>
                                      "{ev.quote}"
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div style={{ textAlign: 'center', paddingTop: 4 }}>
                          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 48, fontWeight: 500, color: scoreColor, lineHeight: 1, letterSpacing: '-0.03em', fontVariationSettings: '"opsz" 80' }}>
                            {score ?? '—'}
                          </div>
                          <div style={{ fontSize: 10, color: '#B39B7C', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>out of 10</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STRUCTURE */}
            {tab === 'structure' && call.structure && <PhaseTracker st={call.structure} />}

            {/* TALK-TIME */}
            {tab === 'talktime' && call.metrics && <TalkTime mx={call.metrics} />}

            {/* SENTIMENT */}
            {tab === 'sentiment' && call.sentiment && <SentimentView se={call.sentiment} />}

            {/* VOICE */}
            {tab === 'voice' && <VoiceView ae={call.audio_emotion} xc={call.crosscheck} />}

            {/* OBJECTIONS */}
            {tab === 'objections' && ob && <ObjectionsView ob={ob} />}

            {/* WIN-BACK */}
            {tab === 'winback' && call.winback && <WinbackView wb={call.winback} />}
            {tab === 'winback' && !call.winback?.burnt_customer && (
              <p style={{ color: '#B39B7C', fontSize: 14 }}>No win-back scenario detected for this call.</p>
            )}

            {/* COACHING */}
            {tab === 'coaching' && call.coaching && <CoachingView co={call.coaching} />}

            {/* TRANSCRIPT */}
            {tab === 'transcript' && <TranscriptView tr={tr} />}

            {/* COST */}
            {tab === 'cost' && <CostSection call={call} />}

          </div>
      </div>

      {/* Floating mini player — fixed bottom-right, mirrors the shared player */}
      <AtelierPlayerBar title={call.id} subtitle={langLabel} />
    </PlayerProvider>
  );
}
