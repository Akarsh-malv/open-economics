import { expect, test } from "@playwright/test";

test("preserves grading, bookmarks, review deep links and actual history", async ({
  page,
  request,
}) => {
  const response = await request.post("/api/practice/ap-micro/1-1", {
    data: { id: 3, selected: "A" },
  });
  expect(response.ok()).toBe(true);
  const answer = await response.json();
  expect(typeof answer.correct).toBe("boolean");
  expect(answer.explanation.length).toBeGreaterThan(0);
  expect(
    (
      await request.post("/api/practice/ap-micro/1-1", {
        data: { id: 3, selected: "Z" },
      })
    ).status(),
  ).toBe(400);
  await page.goto("/practice/ap-micro/1-1?q=3");
  await expect(
    page.getByRole("heading", { name: "Question 3", exact: true }),
  ).toBeAttached();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(page.locator(".practice-feedback")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Saved", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/learn/saved");
  await expect(page.locator(".oe-review-list a").first()).toHaveAttribute(
    "href",
    "/practice/ap-micro/1-1?q=3",
  );
  await page.locator(".oe-review-list a").first().click();
  await expect(
    page.getByRole("heading", { name: "Question 3", exact: true }),
  ).toBeAttached();
  await page.goto("/learn/analytics");
  await expect(page.locator(".quick-stat").first()).toContainText("1");
});
test("keeps graph controls and reset functional at mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/graphs/production-possibilities-curve");
  await expect(
    page.getByRole("button", { name: "Reset", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("radio", { checked: true }).first()).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  const slider = page.getByRole("slider").first();
  const initial = await slider.inputValue();
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).not.toHaveValue(initial);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(slider).toHaveValue(initial);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("does not expose the removed account and authentication pages", async ({
  request,
}) => {
  for (const path of ["/account", "/auth/sign-in", "/auth/sign-up"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  }
});
