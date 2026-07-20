import { applyRules } from "@/lib/rules-engine";
import { findEmployee } from "@/lib/employees";
import { renderTemplate } from "@/lib/template-renderer";
import type { RenderedEmail, StepKey } from "@/lib/types";

export class TerminalError extends Error {}

export interface ProcessInput {
  jobId: string;
  stepKey: StepKey;
  employeeId: string;
  amount: number;
  description: string;
  simulateFailure: boolean;
}

export interface ProcessResult {
  to: string[];
  cc: string[];
  firedRuleIds: string[];
  renderedEmail: RenderedEmail;
}

/** Shared by every queue driver so worker behavior is identical regardless of backend. */
export function processJob(input: ProcessInput): ProcessResult {
  const employee = findEmployee(input.employeeId);
  if (!employee) {
    throw new TerminalError(`No employee found for ID "${input.employeeId}"`);
  }

  if (input.simulateFailure) {
    throw new Error("Simulated SMTP failure: connection refused by mail relay");
  }

  const { to, cc, firedRuleIds } = applyRules(input.stepKey, input.employeeId, input.amount);
  if (to.length === 0) {
    throw new TerminalError("Routing rules produced no TO recipient");
  }

  const { subject, body } = renderTemplate(input.stepKey, {
    employeeName: employee.name,
    amount: input.amount,
    description: input.description,
    department: employee.department,
    jobId: input.jobId,
  });

  return {
    to,
    cc,
    firedRuleIds,
    renderedEmail: { to, cc, subject, body },
  };
}
