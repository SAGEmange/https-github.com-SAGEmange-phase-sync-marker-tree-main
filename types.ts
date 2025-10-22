export type Sender = 'user' | 'model' | 'tool';

export type ToolCall = {
  name: string;
  args: Record<string, any>;
};

export type ToolResultItem = {
  name: string;
  ok: boolean;
  data?: any;
  error?: string;
};

export type ToolResult = {
  calls: ToolCall[];
  results: ToolResultItem[];
};

export type Message = {
  sender: Sender;
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResultItem[];
  ts?: number;
};

export type Span = {
  spanId: string;
  startPara: number;
  endPara: number;
  preview: string;
  content?: string;
  tags?: string[];
};

export type Focus = {
  focusId: string;
  indexId: string;
  spanId: string;
  label?: string;
  content?: string;
};

export type PinnedThread = {
  threadId: string;
  name: string;
  focusId: string;
  createdAt: number;
};

export type PhaseAFact = {
  text: string;
  source: string;
  confidence: number;
};

export type PhaseA = {
  phase: "A";
  facts: PhaseAFact[];
  leaks: string[];
};

export type PhaseB = {
  phase: "B";
  hypotheses: string[];
  assumptions: string[];
};

export type PhaseCPlanStep = {
  step: number;
  action: string;
  owner: string;
  when: string;
};

export type PhaseC = {
  phase: "C";
  decision: string;
  rationale: string;
  plan: PhaseCPlanStep[];
};

export type Slice = {
  sliceId: string;
  focusId: string;
  purpose: 'analyze' | 'synthesize' | 'decide' | 'rewrite' | 'spec' | 'testcases';
  content?: string;
  createdAt: number;
  phaseA?: PhaseA;
  phaseB?: PhaseB;
  phaseC?: PhaseC;
};

export type AppState = {
  chatHistory: Message[];
  documentText: string;
  documentIndexed: boolean;
  indexId: string | null;

  currentFocus: Focus | null;
  pinnedThreads: PinnedThread[];
  slices: Slice[];
  activeSliceId?: string | null;

  // for toolSimulator
  indexedData?: Record<string, string[]>;
  spans?: Record<string, Span>;

  // optional: store spans cache
  spansByIndex: Record<string, Span[]>;
};