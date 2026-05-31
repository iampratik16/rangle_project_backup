export interface Utterance {
  speaker_id: string;
  role: 'sales_rep' | 'customer' | 'unknown';
  approx_start_sec: number;
  approx_start_sec_est?: number;
  text: string;
  text_en?: string;
  emotion?: string;
  tone_note?: string;
}

export interface Transcript {
  call_type: string;
  languages: string[];
  duration_estimate_sec?: number;
  overall_summary: string;
  utterances: Utterance[];
  asr_aligned?: boolean;
  asr_n_snapped?: number;
  asr_n_words?: number;
  asr_status?: string;
}

export interface ScorecardEvidence {
  at_sec?: number | null;
  quote?: string;
  why?: string;
}

export interface Scorecard {
  scores: Record<string, number | null>;
  evidence: Record<string, ScorecardEvidence>;
  rep_talk_ratio_pct: number;
  overall_score: number;
  one_line_verdict: string;
}

export interface Phase {
  phase: string;
  present: boolean;
  at_sec?: number;
  quality?: number;
  note: string;
}

export interface Structure {
  phases: Phase[];
  phases_present_count: number;
  followed_sequence: boolean;
  issues: string[];
  verdict: string;
}

export interface Objection {
  at_sec?: number;
  objection: string;
  how_handled: string;
  handled_effectively: boolean;
}

export interface ObjectionData {
  objections: Objection[];
  buying_signals: Array<{at_sec?: number; signal: string}>;
  red_flags: Array<{at_sec?: number; flag: string}>;
  outcome: 'won' | 'next_step_set' | 'stalled' | 'lost' | 'unclear';
  conversion_likelihood_pct: number;
  recommended_next_action: string;
}

export interface TrustConcern {
  at_sec?: number;
  concern: string;
  customer_quote: string;
  how_rep_answered: string;
  rep_handled_well: boolean;
  ideal_company_answer: string;
  gap?: string;
}

export interface Winback {
  burnt_customer: boolean;
  trust_concerns: TrustConcern[];
  summary: string;
}

export interface Strength {
  at_sec?: number;
  point: string;
  quote: string;
}

export interface Improvement {
  at_sec?: number;
  issue: string;
  why_it_matters: string;
  fix: string;
  drill: string;
}

export interface Coaching {
  top_strengths: Strength[];
  top_improvements: Improvement[];
  exemplar_quote?: {at_sec?: number; quote: string};
  antipattern_quote?: {at_sec?: number; quote: string};
  one_thing_to_change: string;
}

export interface EmotionPoint {
  at_sec: number;
  who: string;
  emotion: string;
  intensity?: number;
  valence?: number;
  arousal?: number;
  vocal_cue?: string;
}

export interface VocalEvent {
  at_sec: number;
  type: string;
  who: string;
  note: string;
}

export interface SpeakerSummary {
  who: string;
  overall_tone: string;
  energy: string;
  emotional_shift: string;
  baseline_voice?: string;
}

export interface AudioEmotion {
  speakers: SpeakerSummary[];
  emotion_timeline: EmotionPoint[];
  vocal_events: VocalEvent[];
  speaker_summaries: SpeakerSummary[];
  customer_overall_valence: number;
  rep_overall_warmth: number;
  headline: string;
}

export interface Sentiment {
  customer_sentiment_overall: string;
  customer_sentiment_score: number;
  sentiment_arc: Array<{phase: string; at_sec?: number; sentiment: string; note: string}>;
  emotion_timeline: Array<{at_sec?: number; who: string; emotion: string; evidence: string}>;
  key_positive_moments: Array<{at_sec?: number; note: string} | string>;
  key_negative_moments: Array<{at_sec?: number; note: string} | string>;
  rep_tone_assessment: string;
}

export interface Crosscheck {
  agreement_score: number;
  agreements: Array<{at_sec?: number; point: string}>;
  divergences: Array<{at_sec?: number; audio_says: string; text_says: string; likely_explanation: string; coaching_value: string}>;
  confidence_in_emotion_read: string;
  verdict: string;
}

export interface Metrics {
  duration_sec: number;
  rep_talk_pct?: number;
  customer_talk_pct?: number;
  rep_talk_sec?: number;
  customer_talk_sec?: number;
  turns: number;
  longest_monologue?: {role: string; sec: number; start?: number};
  interruptions: Array<{at_sec?: number; who: string; note: string}>;
  n_interruptions: number;
  pauses: Array<{at_sec?: number; who: string; note: string}>;
  n_pauses: number;
  rep_questions_asked?: number;
  method: string;
}

export interface Call {
  id: string;
  cost_inr_total: number;
  asr_aligned: boolean;
  asr_n_snapped?: number;
  transcript: Transcript;
  scorecard?: Scorecard;
  structure?: Structure;
  objection?: ObjectionData;
  winback?: Winback;
  coaching?: Coaching;
  sentiment?: Sentiment;
  audio_emotion?: AudioEmotion;
  crosscheck?: Crosscheck;
  metrics?: Metrics;
}
