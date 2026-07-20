import { randomUUID } from "crypto";
import { processJob, TerminalError } from "@/lib/queue/processor";
import type { QueueDriver } from "@/lib/queue/types";
import type { Job, SubmitInput } from "@/lib/types";

const WAIT_DELAY_MS = 150;
const ACTIVE_DELAY_MS = 300;
const BACKOFF_BASE_MS = 400;
const MAX_ATTEMPTS = 3;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Survives Next.js dev-mode module reloads so jobs don't vanish between requests.
const globalForJobs = globalThis as unknown as { __formflowJobs?: Map<string, Job> };
const jobs = globalForJobs.__formflowJobs ?? new Map<string, Job>();
globalForJobs.__formflowJobs = jobs;

function snapshot(job: Job): Job {
  return { ...job, elapsedMs: (job.completedAt ?? Date.now()) - job.enqueuedAt };
}

async function runJob(jobId: string) {
  const job = jobs.get(jobId);
  if (!job) return;

  for (let attempt = 1; attempt <= job.maxAttempts; attempt += 1) {
    job.attempts = attempt;
    job.state = "waiting";
    if (attempt > 1) {
      await sleep(BACKOFF_BASE_MS * (attempt - 1));
    }
    await sleep(WAIT_DELAY_MS);

    job.state = "active";
    await sleep(ACTIVE_DELAY_MS);

    try {
      const result = processJob({
        jobId: job.id,
        stepKey: job.stepKey,
        employeeId: job.employeeId,
        amount: job.payload.amount,
        description: job.payload.description,
        simulateFailure: job.simulateFailure,
      });
      job.state = "completed";
      job.to = result.to;
      job.cc = result.cc;
      job.firedRuleIds = result.firedRuleIds;
      job.renderedEmail = result.renderedEmail;
      job.completedAt = Date.now();
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      job.error = message;
      if (err instanceof TerminalError || attempt >= job.maxAttempts) {
        job.state = "failed";
        job.completedAt = Date.now();
        return;
      }
      // otherwise loop again: job re-enters "waiting" for the next attempt
    }
  }
}

export const memoryDriver: QueueDriver = {
  name: "memory",

  async enqueue(input: SubmitInput) {
    const job: Job = {
      id: randomUUID(),
      stepKey: input.stepKey,
      employeeId: input.employeeId,
      payload: { amount: input.amount, description: input.description },
      state: "waiting",
      attempts: 0,
      maxAttempts: MAX_ATTEMPTS,
      to: [],
      cc: [],
      firedRuleIds: [],
      simulateFailure: input.simulateFailure,
      enqueuedAt: Date.now(),
      elapsedMs: 0,
    };
    jobs.set(job.id, job);
    void runJob(job.id);
    return { jobId: job.id };
  },

  async getJobs() {
    return Array.from(jobs.values())
      .sort((a, b) => b.enqueuedAt - a.enqueuedAt)
      .map(snapshot);
  },

  async getJob(jobId: string) {
    const job = jobs.get(jobId);
    return job ? snapshot(job) : undefined;
  },
};
