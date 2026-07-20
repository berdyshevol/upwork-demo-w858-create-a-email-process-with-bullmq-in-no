"use client";

import type { Job } from "@/lib/types";

interface JobModalProps {
  job: Job;
  onClose: () => void;
}

export function JobModal({ job, onClose }: JobModalProps) {
  const email = job.renderedEmail;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        data-testid="email-preview"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-lg border border-slate-700 bg-slate-950 p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold text-white">Rendered Email</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        {email ? (
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-slate-500">To: </span>
              <span data-testid="email-to" className="text-slate-200">
                {email.to.join(", ")}
              </span>
            </div>
            {email.cc.length > 0 && (
              <div>
                <span className="text-slate-500">Cc: </span>
                <span data-testid="email-cc" className="text-slate-200">
                  {email.cc.join(", ")}
                </span>
              </div>
            )}
            <div>
              <span className="text-slate-500">Subject: </span>
              <span data-testid="email-subject" className="font-medium text-slate-100">
                {email.subject}
              </span>
            </div>
            <pre data-testid="email-body" className="whitespace-pre-wrap rounded-md border border-slate-800 bg-slate-900/60 p-4 font-sans text-slate-200">
              {email.body}
            </pre>
          </div>
        ) : (
          <p className="text-sm text-slate-400">This job has no rendered email yet.</p>
        )}
      </div>
    </div>
  );
}
