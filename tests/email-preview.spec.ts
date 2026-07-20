import { test, expect } from "@playwright/test";

test("AC3: opening a completed job shows a rendered email with interpolated fields, no placeholders left", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("tab-request").click();
  await page.getByTestId("request-employee").selectOption("E-1042");
  await page.getByTestId("request-amount").fill("3200");
  await page.getByTestId("request-description").fill("Design conference tickets");

  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().includes("/api/submit")),
    page.getByTestId("request-submit").click(),
  ]);
  const { jobId } = await response.json();

  const row = page.locator(`[data-job-id="${jobId}"]`);
  await expect(row.getByTestId("job-state")).toHaveText("completed", { timeout: 3000 });
  await row.click();

  const preview = page.getByTestId("email-preview");
  await expect(preview).toBeVisible();
  await expect(preview.getByTestId("email-to")).toContainText("e.chen@formflow-demo.io");
  await expect(preview.getByTestId("email-subject")).toContainText("Elena Chen");
  await expect(preview.getByTestId("email-subject")).toContainText("3,200");
  await expect(preview.getByTestId("email-body")).toContainText("Elena Chen");
  await expect(preview.getByTestId("email-body")).toContainText("Request Details");
  await expect(preview.getByTestId("email-body")).toContainText("Design conference tickets");

  const subjectText = await preview.getByTestId("email-subject").innerText();
  const bodyText = await preview.getByTestId("email-body").innerText();
  expect(subjectText).not.toContain("{{");
  expect(bodyText).not.toContain("{{");
});
