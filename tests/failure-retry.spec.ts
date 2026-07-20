import { test, expect } from "@playwright/test";

test("AC4: with the failure toggle on, a job retries to attempt 3 and lands in failed with an error message; UI stays responsive", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("failure-toggle").check();

  await page.getByTestId("tab-approval").click();
  await page.getByTestId("approval-employee").selectOption("E-1042");
  await page.getByTestId("approval-amount").fill("1500");
  await page.getByTestId("approval-description").fill("Please approve this request");

  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().includes("/api/submit")),
    page.getByTestId("approval-submit").click(),
  ]);
  const { jobId } = await response.json();
  const row = page.locator(`[data-job-id="${jobId}"]`);
  await expect(row).toBeVisible();

  // The page must stay interactive while the job cycles through retries in the background.
  await expect(page.getByRole("heading", { name: "FormFlow Mailer" })).toBeVisible();
  await expect(page.getByTestId("failure-toggle")).toBeEnabled();

  await expect(row.getByTestId("job-state")).toHaveText("failed", { timeout: 8000 });
  await expect(row.getByTestId("job-attempts")).toContainText("3");
  await expect(row.getByTestId("job-error")).toContainText("Simulated SMTP failure");
});

test("disabling the failure toggle and resubmitting completes on attempt 1", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("failure-toggle").check();
  await expect(page.getByTestId("failure-toggle")).toBeChecked();
  await page.getByTestId("failure-toggle").uncheck();

  await page.getByTestId("tab-request").click();
  await page.getByTestId("request-employee").selectOption("E-1050");
  await page.getByTestId("request-amount").fill("600");
  await page.getByTestId("request-description").fill("Client dinner");

  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().includes("/api/submit")),
    page.getByTestId("request-submit").click(),
  ]);
  const { jobId } = await response.json();
  const row = page.locator(`[data-job-id="${jobId}"]`);
  await expect(row.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
  await expect(row.getByTestId("job-attempts")).toContainText("1/3");
});
