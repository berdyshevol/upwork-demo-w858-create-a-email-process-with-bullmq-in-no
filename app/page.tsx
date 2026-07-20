"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { FormWizard } from "@/components/FormWizard";
import { QueueMonitor } from "@/components/QueueMonitor";
import { JobModal } from "@/components/JobModal";
import type { Job, StepKey } from "@/lib/types";

const POLL_INTERVAL_MS = 1000;

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [driverName, setDriverName] = useState<"memory" | "redis">();
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const refreshJobs = useCallback(async () => {
    const res = await fetch("/api/jobs");
    if (!res.ok) return;
    const data = (await res.json()) as { driver: "memory" | "redis"; jobs: Job[] };
    setDriverName(data.driver);
    setJobs(data.jobs);
  }, []);

  useEffect(() => {
    refreshJobs();
    const interval = setInterval(refreshJobs, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refreshJobs]);

  async function handleSubmit(input: { stepKey: StepKey; employeeId: string; amount: string; description: string }) {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stepKey: input.stepKey,
        employeeId: input.employeeId,
        amount: Number(input.amount),
        description: input.description,
        simulateFailure,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? "Submission failed");
    }
    await refreshJobs();
  }

  const selectedJob = jobs.find((job) => job.id === selectedJobId) ?? null;

  return (
    <div className="min-h-screen">
      <Header driverName={driverName} simulateFailure={simulateFailure} onToggleFailure={setSimulateFailure} />

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-2">
        <FormWizard simulateFailure={simulateFailure} onSubmit={handleSubmit} />
        <QueueMonitor jobs={jobs} onSelectJob={setSelectedJobId} />
      </main>

      {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJobId(null)} />}
    </div>
  );
}
