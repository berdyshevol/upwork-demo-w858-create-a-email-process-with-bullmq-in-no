import templatesData from "@/lib/data/templates.json";
import type { StepKey, Templates } from "@/lib/types";

export const templates: Templates = templatesData as Templates;

const STEP_TITLES: Record<StepKey, string> = {
  request: "Request Details",
  approval: "Approval",
};

export interface RenderContext {
  employeeName: string;
  amount: number;
  description: string;
  department: string;
  jobId: string;
}

function interpolate(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => String(vars[key] ?? ""));
}

export function renderTemplate(stepKey: StepKey, context: RenderContext) {
  const template = templates[stepKey];
  const vars = {
    employeeName: context.employeeName,
    amount: context.amount.toLocaleString("en-US"),
    description: context.description,
    department: context.department,
    jobId: context.jobId,
    stepTitle: STEP_TITLES[stepKey],
  };
  return {
    subject: interpolate(template.subject, vars),
    body: interpolate(template.body, vars),
  };
}
