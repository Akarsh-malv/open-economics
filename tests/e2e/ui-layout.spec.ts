import { expect, test } from "@playwright/test";

for (const width of [320, 768, 1440]) {
  test(`public and learning layouts fit ${width}px screens`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/people",
      "/contact",
      "/terms",
      "/courses",
      "/learn/olympiad",
      "/learn/saved",
    ]) {
      await page.goto(route);
      await expect(page.locator('[data-ready="true"]')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        route,
      ).toBe(true);
      expect(
        await page
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (image) =>
                (image as HTMLImageElement).complete &&
                (image as HTMLImageElement).naturalWidth > 0,
            ),
          ),
        route,
      ).toBe(true);
    }
    const footer = await page.locator(".oe-learning-footer").boundingBox();
    expect(footer!.y + footer!.height).toBeGreaterThanOrEqual(899);
    await page.goto("/learn/olympiad");
    const hero = await page.locator(".studio-hero").boundingBox();
    const tabs = await page.locator(".studio-tabs").boundingBox();
    expect(tabs!.y - (hero!.y + hero!.height)).toBeLessThan(50);
    expect(hero!.height).toBeLessThan(440);
  });
}

test("mobile learning drawer leaves no shadow or interactive obstruction when closed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  const drawer = page.locator("#learning-nav");
  await expect(drawer).toBeHidden();
  const toggle = page.getByRole("button", {
    name: "Toggle learning navigation",
  });
  await toggle.click();
  await expect(drawer).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await page
    .getByRole("button", { name: "Close learning navigation", exact: true })
    .click({ position: { x: 370, y: 100 } });
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await toggle.click();
  await page.getByRole("link", { name: "Courses", exact: true }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(drawer).toBeHidden();
});

test("course cards use readable full-width titles and aligned actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/courses");
  const cards = page.locator(".oe-course-tile");
  await expect(cards).toHaveCount(5);
  const first = await cards.nth(0).locator(".text-link").boundingBox();
  const second = await cards.nth(1).locator(".text-link").boundingBox();
  expect(Math.abs(first!.y - second!.y)).toBeLessThan(2);
  await expect(page.getByRole("textbox", { name: "Search courses" })).toHaveCSS(
    "padding",
    "0px",
  );
  await page
    .getByRole("textbox", { name: "Search courses" })
    .fill("macroeconomics");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("AP Macroeconomics");
});

test("course listings follow the catalogue and lesson links open the supplied content", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/lessons");
  await expect(page).toHaveURL(/\/courses$/);

  const courses = [
    [
      "ap-microeconomics",
      6,
      96,
      9,
      "Institutions, Property Rights and Economic Choices",
    ],
    ["ap-macroeconomics", 6, 107, 8, "Introduction to Economic Models"],
    [
      "sl-economics",
      4,
      187,
      7,
      "Institutions, Property Rights and Economic Choices",
    ],
    [
      "hl-economics",
      4,
      257,
      7,
      "Institutions, Property Rights and Economic Choices",
    ],
    ["a-level-economics", 11, 312, 11, "Positive and Normative Statements"],
  ] as const;
  for (const [
    slug,
    unitCount,
    lessonCount,
    firstUnitLength,
    first,
  ] of courses) {
    await page.goto(`/course/${slug}`);
    const units = page
      .getByRole("navigation", { name: "Course units" })
      .getByRole("link");
    await expect(units).toHaveCount(unitCount);
    await expect(
      page.getByRole("progressbar", { name: "Course progress" }),
    ).toHaveJSProperty("max", lessonCount);
    await units.first().click();
    await expect(page).toHaveURL(new RegExp(`/course/${slug}/units/1$`));
    const unit = page.getByRole("region", { name: "Unit lessons" });
    const lessons = unit.getByRole("link");
    await expect(lessons).toHaveCount(firstUnitLength);
    await expect(lessons.first()).toContainText(first);
    await expect(unit.getByRole("button")).toHaveCount(0);
    await expect(
      lessons.filter({
        hasText: "Resource Allocation in Different Economic Systems",
      }),
    ).toHaveCount(0);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/course/ap-microeconomics");
  const units = await page
    .getByRole("navigation", { name: "Course units" })
    .boundingBox();
  const summary = await page
    .getByRole("region", { name: "AP Microeconomics" })
    .boundingBox();
  expect(units!.x + units!.width).toBeLessThan(summary!.x);
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(
    page.getByRole("complementary", { name: "Academy navigation" }),
  ).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(
    page.getByRole("navigation", { name: "Course units" }),
  ).toHaveCSS("background-color", "rgb(245, 248, 250)");

  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("navigation", { name: "Course units" })
    .getByRole("link")
    .first()
    .click();
  await expect(
    page.getByRole("progressbar", { name: "Unit progress" }),
  ).toHaveJSProperty("value", 0);
  await page
    .getByRole("link", {
      name: /Institutions, Property Rights and Economic Choices/,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: /Rules behind economic choices/ }),
  ).toBeVisible({ timeout: 15000 });
  await expect(page).toHaveURL(
    /institutions-property-rights-and-economic-choices\/1$/,
  );
  await expect(page.getByText("Page 1 of 3", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: /Property rights and the incentive to invest/,
    }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(
    /institutions-property-rights-and-economic-choices\/2$/,
  );
  await expect(
    page.getByRole("heading", {
      name: /Property rights and the incentive to invest/,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Previous page" }).click();
  await expect(page.getByText("Page 1 of 3", { exact: true })).toBeVisible();
  await page.getByText("All pages", { exact: true }).click();
  await page.getByRole("link", { name: /Enforcement, exchange/ }).click();
  await expect(page.getByText("Page 3 of 3", { exact: true })).toBeVisible();
  const complete = page.getByRole("button", { name: "Mark lesson complete" });
  await complete.click();
  await expect(
    page.getByRole("button", { name: /Lesson marked complete/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("navigation", { name: "Lesson breadcrumb" })
    .getByRole("link", { name: "Unit 1" })
    .click();
  const unitProgress = page.getByRole("progressbar", { name: "Unit progress" });
  await expect(unitProgress).toHaveJSProperty("value", 1);
  await expect(unitProgress).toHaveJSProperty("max", 9);
  await expect(page.getByText("11% complete")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Unit lessons" })
      .getByRole("link")
      .first(),
  ).toContainText("Complete");
  await page
    .getByRole("link", { name: "AP Microeconomics", exact: true })
    .click();
  await expect(
    page.getByRole("progressbar", { name: "Course progress" }),
  ).toHaveJSProperty("value", 1);
  await page.goto(
    "/course/ap-microeconomics/institutions-property-rights-and-economic-choices/3",
  );

  await page.getByRole("link", { name: "Next lesson" }).click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Introduction to Economic Models",
    }),
  ).toBeVisible();

  await page.goto("/course/ap-microeconomics/demand-and-the-demand-curve");
  const intro = page.getByText(
    /You are deciding whether to buy a concert ticket/,
  );
  await expect(intro).toBeVisible();
  const pageHeading = page.getByRole("heading", {
    name: "What Demand Means",
    exact: true,
  });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const bodySize = await intro.evaluate((paragraph) =>
      parseFloat(getComputedStyle(paragraph).fontSize),
    );
    const headingSize = await pageHeading.evaluate((heading) =>
      parseFloat(getComputedStyle(heading).fontSize),
    );
    expect(bodySize).toBeCloseTo(width === 390 ? 16 : 17.8, 1);
    expect(headingSize / bodySize).toBeCloseTo(1.625, 2);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText("All pages", { exact: true }).click();
  await page
    .getByRole("link", { name: "Page 3 Demand Schedules and Demand Curves" })
    .click();
  const table = page.locator("article table").first();
  await expect(table).toBeAttached();
  expect(
    await table
      .locator("td")
      .first()
      .evaluate((cell) => parseFloat(getComputedStyle(cell).fontSize)),
  ).toBe(15);
  await page.getByRole("link", { name: "Next page" }).click();
  const model = page.getByRole("region", {
    name: "Interactive graph: Change in Demand",
  });
  await expect(
    model.locator('[data-graph-diagram] svg[role="img"]'),
  ).toBeVisible();
  const slider = model.getByRole("slider").first();
  const initial = await slider.inputValue();
  await slider.press("ArrowRight");
  await expect(slider).not.toHaveValue(initial);
  await model.getByRole("button", { name: "Reset" }).click();
  await expect(slider).toHaveValue(initial);
  await expect(
    model.getByRole("link", { name: "Open in Graph Lab" }),
  ).toHaveAttribute("href", "/graphs/change-in-demand");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

for (const width of [390, 1440]) {
  test(`graph disclosure rows have inset labels and one indicator at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/graphs/production-possibilities-curve");
    const summary = page
      .locator("summary")
      .filter({ hasText: "Key interpretation" });
    await expect(summary).toBeVisible();
    const measure = () =>
      summary.evaluate((element) => {
        const style = getComputedStyle(element);
        const after = getComputedStyle(element, "::after");
        const box = element.getBoundingClientRect();
        const icon = element.querySelector("svg")!.getBoundingClientRect();
        return {
          left: parseFloat(style.paddingLeft),
          right: box.right - icon.right,
          duplicate:
            after.display !== "none" &&
            !["none", "normal", '""'].includes(after.content),
        };
      });
    expect((await measure()).left).toBeGreaterThanOrEqual(12);
    expect((await measure()).right).toBeGreaterThanOrEqual(12);
    expect((await measure()).duplicate).toBe(false);
    await summary.click();
    await expect(summary.locator("..")).toHaveAttribute("open", "");
    expect((await measure()).duplicate).toBe(false);
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(summary.locator("..")).not.toHaveAttribute("open", "");
    const next = page.locator("summary").filter({ hasText: "Common mistake" });
    const firstBox = await summary.locator("..").boundingBox();
    const nextBox = await next.locator("..").boundingBox();
    expect(nextBox!.y - firstBox!.y - firstBox!.height).toBeGreaterThanOrEqual(
      7,
    );
  });
}
