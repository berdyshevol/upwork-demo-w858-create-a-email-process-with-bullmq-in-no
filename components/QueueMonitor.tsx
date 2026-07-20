"use client";

import type { Job } from "@/lib/types";

interface QueueMonitorProps {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
}

const STATE_STYLES: Record<Job["state"], string> = {
  waiting: "bg-amber-950/60 text-amber-300 border-amber-800",
  active: "bg-sky-950/60 text-sky-300 border-sky-800",
  completed: "bg-emerald-950/60 text-emerald-300 border-emerald-800",
  failed: "bg-rose-950/60 text-rose-300 border-rose-800",
};

const STEP_LABEL: Record<Job["stepKey"], string> = {
  request: "Request Details",
  approval: "Approval",
};

export function QueueMonitor({ jobs, onSelectJob }: QueueMonitorProps) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/40 p-5">
      <h2 className="mb-1 text-lg font-semibold text-white">Queue Monitor</h2>
      <p className="mb-4 text-sm text-slate-400">Polling every ~1s — click a completed job to preview its email.</p>

      {jobs.length === 0 ? (
        <p data-testid="queue-empty" className="rounded-md border border-dashed border-slate-700 px-4 py-8 text-center text-sm text-slate-500">
          Submit a form to see jobs here.
        </p>
      ) : (
        <ul className="space-y-2">
          {jobs.map((job) => (
            <li key={job.id}>
              <button
                type="button"
                data-testid="job-row"
                data-job-id={job.id}
                onClick={() => onSelectJob(job.id)}
                disabled={job.state !== "completed"}
                className="w-full rounded-md border border-slate-800 bg-slate-950/60 p-3 text-left text-sm transition hover:border-slate-600 disabled:cursor-default disabled:hover:border-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-slate-100">{STEP_LABEL[job.stepKey]}</span>
                  <span
                    data-testid="job-state"
                    className={`rounded-full border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${STATE_STYLES[job.state]}`}
                  >
                    {job.state}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-400 sm:grid-cols-4">
                  <span>
                    Attempt <span data-testid="job-attempts">{job.attempts}/{job.maxAttempts}</span>
                  </span>
                  <span data-testid="job-elapsed">{job.elapsedMs}ms</span>
                  <span className="col-span-2 truncate" data-testid="job-to">
                    TO: {job.to.length ? job.to.join(", ") : "—"}
                  </span>
                  <span className="col-span-2 truncate" data-testid="job-cc">
                    CC: {job.cc.length ? job.cc.join(", ") : "—"}
                  </span>
                  <span className="col-span-4 truncate" data-testid="job-rules">
                    Rules: {job.firedRuleIds.length ? job.firedRuleIds.join(", ") : "—"}
                  </span>
                  {job.state === "failed" && job.error && (
                    <span className="col-span-4 text-rose-400" data-testid="job-error">
                      {job.error}
                    </span>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
