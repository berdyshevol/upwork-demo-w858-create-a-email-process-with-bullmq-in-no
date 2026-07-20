import type { Queue as BullQueue, Worker as BullWorker, Job as BullJob } from "bullmq";
import type IORedis from "ioredis";
import { processJob, TerminalError } from "@/lib/queue/processor";
import type { QueueDriver } from "@/lib/queue/types";
import type { Job, RenderedEmail, SubmitInput } from "@/lib/types";

const QUEUE_NAME = "formflow-emails";
const MAX_ATTEMPTS = 3;

interface JobResult {
  to: string[];
  cc: string[];
  firedRuleIds: string[];
  renderedEmail: RenderedEmail;
}

interface RedisHandles {
  connection: IORedis;
  queue: BullQueue<SubmitInput, JobResult>;
  worker: BullWorker<SubmitInput, JobResult>;
}

const globalForRedis = globalThis as unknown as { __formflowRedis?: RedisHandles };

/** Lazily wires up BullMQ + ioredis so these packages are never touched unless REDIS_URL is set. */
async function getHandles(): Promise<RedisHandles> {
  if (globalForRedis.__formflowRedis) return globalForRedis.__formflowRedis;

  const { Queue, Worker } = await import("bullmq");
  const { default: IORedisClient } = await import("ioredis");

  const connection = new IORedisClient(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: null,
  });

  const queue = new Queue<SubmitInput, JobResult>(QUEUE_NAME, { connection });

  const worker = new Worker<SubmitInput, JobResult>(
    QUEUE_NAME,
    async (job: BullJob<SubmitInput, JobResult>) => {
      try {
        return processJob({
          jobId: job.id as string,
          stepKey: job.data.stepKey,
          employeeId: job.data.employeeId,
          amount: job.data.amount,
          description: job.data.description,
          simulateFailure: job.data.simulateFailure,
        });
      } catch (err) {
        if (err instanceof TerminalError) {
          await job.discard(); // permanent failure: skip the remaining BullMQ retries
        }
        throw err;
      }
    },
    { connection },
  );

  const handles = { connection, queue, worker };
  globalForRedis.__formflowRedis = handles;
  return handles;
}

async function toJob(bullJob: BullJob<SubmitInput, JobResult>): Promise<Job> {
  const state = await bullJob.getState();
  const mappedState: Job["state"] =
    state === "completed" ? "completed" : state === "failed" ? "failed" : state === "active" ? "active" : "waiting";

  return {
    id: bullJob.id as string,
    stepKey: bullJob.data.stepKey,
    employeeId: bullJob.data.employeeId,
    payload: { amount: bullJob.data.amount, description: bullJob.data.description },
    state: mappedState,
    attempts: bullJob.attemptsMade,
    maxAttempts: MAX_ATTEMPTS,
    to: bullJob.returnvalue?.to ?? [],
    cc: bullJob.returnvalue?.cc ?? [],
    firedRuleIds: bullJob.returnvalue?.firedRuleIds ?? [],
    renderedEmail: bullJob.returnvalue?.renderedEmail,
    error: bullJob.failedReason,
    simulateFailure: bullJob.data.simulateFailure,
    enqueuedAt: bullJob.timestamp,
    completedAt: bullJob.finishedOn,
    elapsedMs: (bullJob.finishedOn ?? Date.now()) - bullJob.timestamp,
  };
}

export const redisDriver: QueueDriver = {
  name: "redis",

  async enqueue(input: SubmitInput) {
    const { queue } = await getHandles();
    const job = await queue.add("send-email", input, {
      attempts: MAX_ATTEMPTS,
      backoff: { type: "exponential", delay: 400 },
      removeOnComplete: false,
      removeOnFail: false,
    });
    return { jobId: job.id as string };
  },

  async getJobs() {
    const { queue } = await getHandles();
    const bullJobs = await queue.getJobs(["waiting", "active", "completed", "failed", "delayed"], 0, 100);
    const mapped = await Promise.all(bullJobs.map(toJob));
    return mapped.sort((a, b) => b.enqueuedAt - a.enqueuedAt);
  },

  async getJob(jobId: string) {
    const { queue } = await getHandles();
    const bullJob = await queue.getJob(jobId);
    return bullJob ? toJob(bullJob) : undefined;
  },
};
