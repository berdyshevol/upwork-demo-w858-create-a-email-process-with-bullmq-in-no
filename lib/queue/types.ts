import type { Job, SubmitInput } from "@/lib/types";

export interface QueueDriver {
  readonly name: "memory" | "redis";
  enqueue(input: SubmitInput): Promise<{ jobId: string }>;
  getJobs(): Promise<Job[]>;
  getJob(jobId: string): Promise<Job | undefined>;
}
