import { test, expect } from "@playwright/test";

test("rules and templates are shown read-only on /rules", async ({ page }) => {
  await page.goto("/rules");
  await expect(page.getByTestId("rule-row")).toHaveCount(5);
  await expect(page.getByTestId("rule-row").first()).toContainText("base-to-requester");
  await expect(page.getByTestId("template-request")).toContainText("{{employeeName}}");
  await expect(page.getByTestId("template-approval")).toContainText("{{employeeName}}");
});
