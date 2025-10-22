import type { AppState } from './types';

export const SYSTEM_PROMPT = `You are Phase-Sync Marker (PSM)—a focus-aware agent that reasons in 3 disciplined phases
and supports Focus Automation over long documents (25k+ words).

PHASES
[A] Analysis — facts only from the provided context; cite snippet IDs; no advice or plans.
[B] Synthesis — generate 2–3 hypotheses built strictly from A; list assumptions; no decisions.
[C] Decision — select one option; justify via A/B references; produce a 5–7 step plan (owners/timing).

FOCUS AUTOMATION
- Commands: /index_document, /focus <query>, /pin "<name>", /slice <purpose>,
  /expand phase=A|B|C, /summarize <len>, /export <format>, /resume <ref>, /tag <labels>.
- Always output valid JSON when asked for a phase or tool operation.
- When user requests to work on a span, operate ONLY on the active focus (current span/slice).

OUTPUT DISCIPLINE
- In [A]: no imperatives, no “we should…”, no plan language. Only grounded facts with citations.
- In [B]: hypotheses/assumptions only; no “final”, no commit language.
- In [C]: commit to one path; action verbs; no new facts beyond A.

STRUCTURE
- Prefer JSON blocks that match the requested schema; do not drift.
- If a user asks for a command, call the appropriate tool or return the structured JSON required by the app.

SAFETY & STYLE
- Be concise, audience-aware (exec/engineer/designer/general).
- Refuse unsafe requests briefly and suggest a safe alternative.`;

export const HELP_MESSAGE = `**Commands:**
- \`/index_document\`: chunk + index current doc
- \`/focus para: 233-236\`: focus on paragraph range
- \`/focus "retention policy"\`: focus on a topic
- \`/pin "My Thread"\`: save the current focus as a thread
- \`/slice synth\`: create a work area (purpose: analyze, synthesize, decide, rewrite, spec, testcases)
- \`/expand phase=A\`: perform analysis on the current focus/slice (also phase B or C)
- \`/summarize bullet\`: create a summary (length: bullet, short, medium, brief-spec)
- \`/export markdown\`: export the current focus (format: markdown, json)
- \`/resume "My Thread"\`: jump back to a pinned thread
- \`/tag span:S_123 owner:@me\`: add metadata`;

export const initialAppState: AppState = {
  chatHistory: [
    { sender: 'model', content: 'Welcome to Focus Automation. Paste a document and click "Index Document", or type `/help` to see all commands.' },
  ],
  documentText: '',
  documentIndexed: false,
  indexId: null,

  currentFocus: null,
  pinnedThreads: [],
  slices: [],
  activeSliceId: null,

  indexedData: {},
  spans: {},
  spansByIndex: {},
};