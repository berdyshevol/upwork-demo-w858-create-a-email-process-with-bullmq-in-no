import { test, expect } from "@playwright/test";

test.describe("FormFlow Mailer — routing", () => {
  test("AC1: submitting Step 1 for a seeded employee reaches completed within ~3s with correct TO", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("tab-request").click();
    await page.getByTestId("request-employee").selectOption("E-1042");
    await page.getByTestId("request-amount").fill("1200");
    await page.getByTestId("request-description").fill("Team offsite catering");

    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/submit") && res.request().method() === "POST"),
      page.getByTestId("request-submit").click(),
    ]);
    const { jobId } = await response.json();

    const row = page.locator(`[data-job-id="${jobId}"]`);
    await expect(row).toBeVisible();
    await expect(row.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
    await expect(row.getByTestId("job-to")).toContainText("e.chen@formflow-demo.io");
  });

  test("AC2: amount above 5000 CCs finance via high-amount-cc-finance; below 5000 does not", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("tab-request").click();

    await page.getByTestId("request-employee").selectOption("E-1042");
    await page.getByTestId("request-amount").fill("7500");
    await page.getByTestId("request-description").fill("New laptop + monitor");
    const [highResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/submit")),
      page.getByTestId("request-submit").click(),
    ]);
    const { jobId: highJobId } = await highResponse.json();
    const highRow = page.locator(`[data-job-id="${highJobId}"]`);
    await expect(highRow.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
    await expect(highRow.getByTestId("job-rules")).toContainText("high-amount-cc-finance");
    await expect(highRow.getByTestId("job-cc")).toContainText("finance@formflow-demo.io");

    await page.getByTestId("request-employee").selectOption("E-1042");
    await page.getByTestId("request-amount").fill("1200");
    await page.getByTestId("request-description").fill("Notebook and pens");
    const [lowResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/submit")),
      page.getByTestId("request-submit").click(),
    ]);
    const { jobId: lowJobId } = await lowResponse.json();
    const lowRow = page.locator(`[data-job-id="${lowJobId}"]`);
    await expect(lowRow.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
    await expect(lowRow.getByTestId("job-rules")).not.toContainText("high-amount-cc-finance");
    await expect(lowRow.getByTestId("job-cc")).not.toContainText("finance@formflow-demo.io");
  });

  test("FR1: Step 1 and Step 2 each carry an employeeId and submit independently", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("tab-request").click();
    await page.getByTestId("request-employee").selectOption("E-1043");
    await page.getByTestId("request-amount").fill("900");
    await page.getByTestId("request-description").fill("Conference travel");
    const [reqResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/submit")),
      page.getByTestId("request-submit").click(),
    ]);
    const { jobId: reqJobId } = await reqResponse.json();

    await page.getByTestId("tab-approval").click();
    await page.getByTestId("approval-employee").selectOption("E-1043");
    await page.getByTestId("approval-amount").fill("900");
    await page.getByTestId("approval-description").fill("Approve conference travel");
    const [apprResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/submit")),
      page.getByTestId("approval-submit").click(),
    ]);
    const { jobId: apprJobId } = await apprResponse.json();

    expect(reqJobId).not.toBe(apprJobId);
    const reqRow = page.locator(`[data-job-id="${reqJobId}"]`);
    const apprRow = page.locator(`[data-job-id="${apprJobId}"]`);
    await expect(reqRow).toBeVisible();
    await expect(apprRow).toBeVisible();
    await expect(apprRow.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
    // Approval step routes to the manager instead of the employee.
    await expect(apprRow.getByTestId("job-to")).toContainText("o.baptiste@formflow-demo.io");
  });
});
