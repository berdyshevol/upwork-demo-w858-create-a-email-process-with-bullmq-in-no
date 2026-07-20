import { test, expect } from "@playwright/test";

test("AC5: header badge reads in-memory and the whole flow works without a Redis instance", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("driver-badge")).toHaveText(/in-memory/i);

  await page.getByTestId("tab-request").click();
  await page.getByTestId("request-employee").selectOption("E-1051");
  await page.getByTestId("request-amount").fill("450");
  await page.getByTestId("request-description").fill("Client swag");

  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().includes("/api/submit")),
    page.getByTestId("request-submit").click(),
  ]);
  const { jobId } = await response.json();
  const row = page.locator(`[data-job-id="${jobId}"]`);
  await expect(row.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
});
