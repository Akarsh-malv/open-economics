import { expect, test } from "@playwright/test";
import decks from "../../lib/flashcards/decks.json" with { type: "json" };

test("flashcards recycle missed terms, save deck progress and support search", async ({
  page,
}) => {
  test.setTimeout(60000);
  const deck = decks[0];
  await page.goto("/learn/flashcards");
  const stats = page.getByRole("region", { name: "Your Stats" });
  await expect(stats.locator("dd")).toHaveText(["0", "0", "0", "0"]);
  await page.getByRole("link", { name: /AP Microeconomics/ }).click();
  await page.getByText("Start Studying").first().click();
  const card = page.getByRole("button", { name: "Flip flashcard" });
  await expect(card).toContainText(deck.cards[0].term);
  await page.keyboard.press("Space");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator("[aria-hidden=false]")).toContainText(
    deck.cards[0].definition,
  );
  await expect(card.locator(":scope > span")).toHaveCSS(
    "transition-property",
    "transform",
  );
  await expect(page.locator('button[aria-keyshortcuts="1"]')).toHaveText(
    "1 I know this",
  );
  await expect(page.locator('button[aria-keyshortcuts="2"]')).toHaveText(
    "2 Need to study",
  );
  await page.keyboard.press("3");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("2");
  for (const next of deck.cards.slice(1, 4)) {
    await expect(card).toContainText(next.term);
    await page.keyboard.press("1");
  }
  await expect(card).toContainText(deck.cards[0].term);
  await expect(card).toContainText("Review");
  await page.getByRole("link", { name: "All courses" }).click();
  await expect(stats.locator("dd")).toHaveText(["4", "3", "1", "0"]);
  await page.reload();
  await expect(stats.locator("dd")).toHaveText(["4", "3", "1", "0"]);
  await page.getByRole("link", { name: /AP Microeconomics/ }).click();
  await page.getByText("Resume Studying").first().click();
  await expect(card).toContainText(deck.cards[0].term);
  await page.keyboard.press("1");
  await expect(page.getByRole("progressbar")).toHaveJSProperty("value", 4);
  await page
    .getByLabel("Course", { exact: true })
    .selectOption({ label: decks.at(-1)!.course });
  await expect(page).toHaveURL(/deck=C1$/);
  await expect(page.getByRole("progressbar")).toHaveJSProperty("value", 0);
  await page.getByLabel("Unit", { exact: true }).selectOption("C11");
  await expect(page).toHaveURL(/deck=C11$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(card).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const search = page.getByRole("searchbox", { name: "Search flashcards" });
  await search.pressSequentially("1 2");
  await expect(search).toHaveValue("1 2");
  await search.fill("Budget constraint");
  await search.press("Enter");
  await page.locator("main summary").first().click();
  await page
    .getByRole("link", { name: "Budget constraint", exact: true })
    .first()
    .click();
  await expect(card).toContainText("Budget constraint");
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator("[aria-hidden=false]")).toContainText(
    deck.cards[0].definition,
  );
});

test("mobile course picker resumes the last rated unit with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/flashcards?deck=MA2");
  const card = page.getByRole("button", { name: "Flip flashcard" });
  await card.click();
  await expect(card.locator(":scope > span")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await page.getByRole("button", { name: /Need to study/ }).click();
  await page.getByRole("link", { name: "All courses" }).click();
  await page.getByRole("link", { name: /AP Macroeconomics/ }).click();
  await expect(page.getByText("Resume Studying").first()).toHaveAttribute(
    "href",
    "/learn/flashcards?deck=MA2",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("minimal navigation and flashcard tools", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/learn/flashcards");
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await expect(page.locator("#learning-nav")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );

  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await page.getByRole("button", { name: "In Progress" }).click();
  await expect(
    page.getByText("No courses match this filter yet."),
  ).toBeVisible();
  await page.getByRole("button", { name: "All Courses" }).click();
  await page.getByRole("button", { name: "List", exact: true }).click();
  const tabs = page.getByRole("navigation", { name: "Flashcard tools" });
  await tabs.getByText("Decks", { exact: true }).click();
  await page.getByRole("button", { name: "Bookmark MI1", exact: true }).click();
  await tabs.getByText("Bookmarks").click();
  await expect(
    page.getByRole("button", { name: "Bookmark MI1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await tabs.getByText("Custom Study").click();
  await page
    .getByRole("checkbox", { name: /1. Basic Economic Concepts/ })
    .first()
    .check();
  await page
    .getByRole("checkbox", { name: /1. Basic Economic Concepts/ })
    .last()
    .check();
  await page.getByText("Mix & Study 198 Cards").first().click();
  const card = page.getByRole("button", { name: "Flip flashcard" });
  await expect(card).toContainText(decks[0].cards[0].term);
  await page.keyboard.press("1");
  await expect(card).toContainText(decks[6].cards[0].term);
});

test("course overview and custom review with a quiz", async ({ page }) => {
  await page.goto("/learn/flashcards?deck=MI1");
  await page.getByRole("button", { name: /Need to study/ }).click();
  await page.goto("/learn/flashcards?course=MI1");
  await expect(page.getByText("Resume Studying")).toBeVisible();
  await page.getByLabel("Search units").fill("Budget constraint");
  await expect(
    page.getByText("1. Basic Economic Concepts").first(),
  ).toBeVisible();
  await page.getByRole("link", { name: "Custom Study", exact: true }).click();
  await page
    .getByRole("checkbox", { name: /1. Basic Economic Concepts/ })
    .first()
    .check();
  await page.getByRole("button", { name: "Review due" }).click();
  await page.getByRole("button", { name: "Quiz", exact: true }).click();
  await page.getByText("Mix & Study 1 Card", { exact: true }).first().click();
  await page.getByLabel("Your answer").fill(decks[0].cards[0].term);
  await page.getByText("Check answer").click();
  await expect(page.getByText("Correct", { exact: true })).toBeVisible();
  await page.getByText("Next question").click();
  await expect(page.getByText("Deck complete")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/learn/flashcards?view=custom");
  await page.getByRole("checkbox", { name: "Select All" }).first().check();
  await expect(page.getByText("Mix & Study 409 Cards").first()).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
