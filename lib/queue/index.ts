import { memoryDriver } from "@/lib/queue/memory-driver";
import type { QueueDriver } from "@/lib/queue/types";

let driverPromise: Promise<QueueDriver> | undefined;

export function getDriverName(): "memory" | "redis" {
  return process.env.REDIS_URL ? "redis" : "memory";
}

export async function getDriver(): Promise<QueueDriver> {
  if (!driverPromise) {
    driverPromise = process.env.REDIS_URL
      ? import("@/lib/queue/redis-driver").then((mod) => mod.redisDriver)
      : Promise.resolve(memoryDriver);
  }
  return driverPromise;
}
