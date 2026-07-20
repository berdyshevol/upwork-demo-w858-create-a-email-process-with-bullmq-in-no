import rulesData from "@/lib/data/rules.json";
import { findEmployee, findManager } from "@/lib/employees";
import type { Employee, Rule, RuleOp, StepKey } from "@/lib/types";

export const rules: Rule[] = rulesData as Rule[];

type RuleContext = Record<string, string | number | boolean | null>;

function buildContext(stepKey: StepKey, employee: Employee, amount: number): RuleContext {
  const manager = findManager(employee);
  return {
    always: true,
    step: stepKey,
    amount,
    department: employee.department,
    managerId: employee.managerId,
    isApprovalWithoutManager: stepKey === "approval" && !manager,
  };
}

function matches(op: RuleOp, actual: string | number | boolean | null, expected: string | number | boolean): boolean {
  switch (op) {
    case "always":
      return true;
    case "eq":
      return actual === expected;
    case "gt":
      return typeof actual === "number" && typeof expected === "number" && actual > expected;
    case "lt":
      return typeof actual === "number" && typeof expected === "number" && actual < expected;
    default:
      return false;
  }
}

function resolveTarget(target: string, employee: Employee): string | undefined {
  if (target === "employee") return employee.email;
  if (target === "manager") return findManager(employee)?.email;
  return target; // literal email address configured on the rule
}

export interface RuleEvaluation {
  to: string[];
  cc: string[];
  firedRuleIds: string[];
}

export function applyRules(stepKey: StepKey, employeeId: string, amount: number): RuleEvaluation {
  const employee = findEmployee(employeeId);
  if (!employee) {
    throw new Error(`No employee found for ID "${employeeId}"`);
  }

  const context = buildContext(stepKey, employee, amount);
  let to: string[] = [];
  const cc: string[] = [];
  const firedRuleIds: string[] = [];

  for (const rule of rules) {
    const actual = context[rule.when.field] ?? null;
    if (!matches(rule.when.op, actual, rule.when.value)) continue;

    firedRuleIds.push(rule.id);
    const resolved = resolveTarget(rule.then.target, employee);
    if (!resolved) continue;

    if (rule.then.action === "to") {
      to = [resolved];
    } else if (rule.then.action === "cc" && !cc.includes(resolved)) {
      cc.push(resolved);
    }
  }

  return { to, cc, firedRuleIds };
}
