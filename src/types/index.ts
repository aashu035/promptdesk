import type { Prompt, PromptVersion, EvalRun, EvalResult, TestCase, User } from "@prisma/client";

// ─── Prompt Types ────────────────────────────────────────────────────────────

export type PromptWithVersions = Prompt & {
  versions: PromptVersion[];
};

export type PromptWithUser = Prompt & {
  user: Pick<User, "id" | "name" | "email" | "avatarUrl">;
};

export type PromptListItem = Pick<
  Prompt,
  | "id"
  | "name"
  | "description"
  | "model"
  | "tags"
  | "category"
  | "isFavorite"
  | "createdAt"
  | "updatedAt"
>;

// ─── Eval Types ──────────────────────────────────────────────────────────────

export type EvalRunWithDetails = EvalRun & {
  prompt: Pick<Prompt, "id" | "name">;
  testCases: TestCase[];
  results: EvalResult[];
};

export type EvalRunListItem = Pick<
  EvalRun,
  | "id"
  | "name"
  | "status"
  | "totalTokens"
  | "avgLatencyMs"
  | "avgScore"
  | "createdAt"
  | "completedAt"
> & {
  prompt: Pick<Prompt, "id" | "name">;
  _count: { testCases: number; results: number };
};

// ─── Analytics Types ─────────────────────────────────────────────────────────

export interface TokenUsageData {
  date: string;
  tokens: number;
}

export interface LatencyTrendData {
  date: string;
  avgLatency: number;
}

export interface EvalScoreData {
  promptName: string;
  avgScore: number;
  runCount: number;
}

export interface ModelDistributionData {
  model: string;
  count: number;
}

export interface AnalyticsSummary {
  totalPrompts: number;
  totalEvalRuns: number;
  totalTokensUsed: number;
  avgEvalScore: number;
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasNextPage: boolean;
}

// ─── API Response ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

// ─── Playground Types ────────────────────────────────────────────────────────

export interface PlaygroundRequest {
  prompt: string;
  model: string;
  temperature: number;
  maxTokens: number;
  variables: Record<string, string>;
}

export interface PlaygroundResult {
  output: string;
  tokensUsed: number;
  latencyMs: number;
  model: string;
}
