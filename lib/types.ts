export type StepKey = "request" | "approval";

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  managerId: string | null;
}

export type RuleOp = "always" | "eq" | "gt" | "lt";
export type RuleAction = "to" | "cc";

export interface Rule {
  id: string;
  description: string;
  when: { field: string; op: RuleOp; value: string | number | boolean };
  then: { action: RuleAction; target: string };
}

export interface Template {
  subject: string;
  body: string;
}

export type Templates = Record<StepKey, Template>;

export type JobState = "waiting" | "active" | "completed" | "failed";

export interface RenderedEmail {
  to: string[];
  cc: string[];
  subject: string;
  body: string;
}

export interface Job {
  id: string;
  stepKey: StepKey;
  employeeId: string;
  payload: { amount: number; description: string };
  state: JobState;
  attempts: number;
  maxAttempts: number;
  to: string[];
  cc: string[];
  firedRuleIds: string[];
  renderedEmail?: RenderedEmail;
  error?: string;
  simulateFailure: boolean;
  enqueuedAt: number;
  completedAt?: number;
  elapsedMs: number;
}

export interface SubmitInput {
  stepKey: StepKey;
  employeeId: string;
  amount: number;
  description: string;
  simulateFailure: boolean;
}
