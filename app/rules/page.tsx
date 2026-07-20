import Link from "next/link";
import { rules } from "@/lib/rules-engine";
import { templates } from "@/lib/template-renderer";
import type { StepKey } from "@/lib/types";

const STEP_LABEL: Record<StepKey, string> = {
  request: "Request Details",
  approval: "Approval",
};

export default function RulesPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/60">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-semibold text-white">Routing Rules &amp; Templates</h1>
            <p className="text-sm text-slate-400">Read-only — this is exactly what the worker evaluates per job.</p>
          </div>
          <Link href="/" className="text-sm text-sky-400 hover:text-sky-300">
            ← Back to demo
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-6 py-8">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-white">Rule Set (evaluated in order)</h2>
          <ol className="space-y-2">
            {rules.map((rule, index) => (
              <li
                key={rule.id}
                data-testid="rule-row"
                className="rounded-md border border-slate-800 bg-slate-900/40 p-4 text-sm"
              >
                <div className="flex items-center gap-2 text-slate-100">
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">{index + 1}</span>
                  <code className="font-semibold text-sky-300">{rule.id}</code>
                </div>
                <p className="mt-1 text-slate-400">{rule.description}</p>
                <p className="mt-2 font-mono text-xs text-slate-500">
                  when <span className="text-slate-300">{rule.when.field}</span> {rule.when.op}{" "}
                  <span className="text-slate-300">{JSON.stringify(rule.when.value)}</span> → {rule.then.action} ={" "}
                  <span className="text-slate-300">{rule.then.target}</span>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-white">Email Templates</h2>
          <div className="space-y-4">
            {(Object.keys(templates) as StepKey[]).map((stepKey) => (
              <div
                key={stepKey}
                data-testid={`template-${stepKey}`}
                className="rounded-md border border-slate-800 bg-slate-900/40 p-4 text-sm"
              >
                <p className="mb-2 font-semibold text-slate-100">{STEP_LABEL[stepKey]}</p>
                <p className="text-xs text-slate-500">Subject</p>
                <pre className="mb-2 whitespace-pre-wrap font-mono text-xs text-slate-300">{templates[stepKey].subject}</pre>
                <p className="text-xs text-slate-500">Body</p>
                <pre className="whitespace-pre-wrap font-mono text-xs text-slate-300">{templates[stepKey].body}</pre>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
