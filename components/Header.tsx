"use client";

import Link from "next/link";

interface HeaderProps {
  driverName: "memory" | "redis" | undefined;
  simulateFailure: boolean;
  onToggleFailure: (value: boolean) => void;
}

export function Header({ driverName, simulateFailure, onToggleFailure }: HeaderProps) {
  const driverLabel = driverName === "redis" ? "redis" : "in-memory";

  return (
    <header className="border-b border-slate-800 bg-slate-950/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">FormFlow Mailer</h1>
          <p className="text-sm text-slate-400">Form submission → routed → queued email, BullMQ-style.</p>
        </div>
        <div className="flex items-center gap-4">
          <span
            data-testid="driver-badge"
            className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-400"
          >
            {driverLabel}
          </span>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              data-testid="failure-toggle"
              checked={simulateFailure}
              onChange={(e) => onToggleFailure(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-rose-500"
            />
            Simulate SMTP failure
          </label>
          <Link href="/rules" className="text-sm text-sky-400 hover:text-sky-300">
            View routing rules →
          </Link>
        </div>
      </div>
    </header>
  );
}
