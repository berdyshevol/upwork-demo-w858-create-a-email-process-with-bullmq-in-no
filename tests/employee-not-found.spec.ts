import { test, expect } from "@playwright/test";

test("FR3: an unknown employeeId fails the job immediately with a readable reason", async ({ request }) => {
  const submitRes = await request.post("/api/submit", {
    data: {
      stepKey: "request",
      employeeId: "E-9999",
      amount: 100,
      description: "ghost employee",
      simulateFailure: false,
    },
  });
  expect(submitRes.ok()).toBeTruthy();
  const { jobId } = await submitRes.json();

  await expect
    .poll(
      async () => {
        const res = await request.get(`/api/jobs/${jobId}`);
        const { job } = await res.json();
        return job.state;
      },
      { timeout: 5000 },
    )
    .toBe("failed");

  const finalRes = await request.get(`/api/jobs/${jobId}`);
  const { job } = await finalRes.json();
  expect(job.error).toContain("E-9999");
  // A missing employee is a deterministic error, not a transient one — it should not retry.
  expect(job.attempts).toBe(1);
});
