"use client";

import { useState } from "react";
import { employees } from "@/lib/employees";
import type { StepKey } from "@/lib/types";

interface FormWizardProps {
  simulateFailure: boolean;
  onSubmit: (input: { stepKey: StepKey; employeeId: string; amount: string; description: string }) => Promise<void>;
}

interface StepFormState {
  employeeId: string;
  amount: string;
  description: string;
}

const STEP_COPY: Record<StepKey, { title: string; helper: string; descriptionLabel: string; placeholder: string }> = {
  request: {
    title: "Request Details",
    helper: "The employee submits what they need. The confirmation email routes to them (and Finance/Eng if rules fire).",
    descriptionLabel: "What is this for?",
    placeholder: "e.g. Two monitors + a dock for the new hire",
  },
  approval: {
    title: "Approval",
    helper: "A request moving to approval routes the email to the employee's manager instead.",
    descriptionLabel: "Approval note",
    placeholder: "e.g. Approve travel for the Berlin conference",
  },
};

const emptyForm: StepFormState = { employeeId: "", amount: "", description: "" };

export function FormWizard({ simulateFailure, onSubmit }: FormWizardProps) {
  const [activeTab, setActiveTab] = useState<StepKey>("request");
  const [forms, setForms] = useState<Record<StepKey, StepFormState>>({
    request: { ...emptyForm },
    approval: { ...emptyForm },
  });
  const [status, setStatus] = useState<Record<StepKey, string | null>>({ request: null, approval: null });
  const [submitting, setSubmitting] = useState(false);

  const copy = STEP_COPY[activeTab];
  const form = forms[activeTab];

  function updateField(field: keyof StepFormState, value: string) {
    setForms((prev) => ({ ...prev, [activeTab]: { ...prev[activeTab], [field]: value } }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus((prev) => ({ ...prev, [activeTab]: null }));
    try {
      await onSubmit({ stepKey: activeTab, ...form });
      setStatus((prev) => ({ ...prev, [activeTab]: "Job enqueued — watch it move through the Queue Monitor." }));
    } catch (err) {
      setStatus((prev) => ({ ...prev, [activeTab]: err instanceof Error ? err.message : "Submission failed" }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/40 p-5">
      <div className="mb-4 flex gap-2" role="tablist">
        {(Object.keys(STEP_COPY) as StepKey[]).map((step) => (
          <button
            key={step}
            type="button"
            role="tab"
            data-testid={`tab-${step}`}
            aria-selected={activeTab === step}
            onClick={() => setActiveTab(step)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              activeTab === step
                ? "bg-sky-500 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {STEP_COPY[step].title}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-slate-400">{copy.helper}</p>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm text-slate-300" htmlFor={`${activeTab}-employee`}>
            Employee
          </label>
          <select
            id={`${activeTab}-employee`}
            data-testid={`${activeTab}-employee`}
            required
            value={form.employeeId}
            onChange={(e) => updateField("employeeId", e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="" disabled>
              Select an employee…
            </option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} — {employee.id} ({employee.department})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300" htmlFor={`${activeTab}-amount`}>
            Amount (USD)
          </label>
          <input
            id={`${activeTab}-amount`}
            data-testid={`${activeTab}-amount`}
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => updateField("amount", e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300" htmlFor={`${activeTab}-description`}>
            {copy.descriptionLabel}
          </label>
          <textarea
            id={`${activeTab}-description`}
            data-testid={`${activeTab}-description`}
            required
            rows={3}
            placeholder={copy.placeholder}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        {simulateFailure && (
          <p className="rounded-md border border-rose-900 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            SMTP failure simulation is ON — this submission will fail 3 attempts before landing in{" "}
            <code>failed</code>.
          </p>
        )}

        <button
          type="submit"
          data-testid={`${activeTab}-submit`}
          disabled={submitting}
          className="w-full rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Enqueuing…" : `Submit ${copy.title}`}
        </button>

        {status[activeTab] && (
          <p data-testid={`${activeTab}-status`} className="text-xs text-slate-400">
            {status[activeTab]}
          </p>
        )}
      </form>
    </section>
  );
}
