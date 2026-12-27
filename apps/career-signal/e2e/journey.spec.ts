import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const problems = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const list: string[] = [];
  problems.set(page, list);
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") list.push(m.text()); });
});
test.afterEach(({ page }) => { expect(problems.get(page)).toEqual([]); });

const demo = async (page: Page, name = "Theo") => { await page.goto("./"); await page.getByRole("button", { name: `Explore as ${name}` }).click(); await expect(page.getByRole("heading", { name: `Hello, ${name}` })).toBeVisible(); };
const events = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem("career-signal:events") ?? "[]") as { name: string; props: object }[]));
const ws = (page: Page, key = "workspace") => page.evaluate((k) => JSON.parse(localStorage.getItem(`career-signal:${k}`) ?? "null"), key);
const next = (page: Page) => page.getByRole("button", { name: "Continue" }).click();

test("a new student can finish onboarding, find a career, understand it and save it @phone", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your background is more valuable than you think.");
  await page.getByRole("link", { name: "Find my signal" }).first().click();
  await page.getByLabel("What should we call you?").fill("Sam");
  await page.getByLabel("Search majors").fill("psych");
  await page.getByRole("button", { name: "Psychology", exact: true }).click();
  await page.getByRole("button", { name: "Add an experience" }).click();
  await page.getByRole("button", { name: "Save experience" }).click();
  await expect(page.getByText("Give this experience a short name")).toBeVisible();
  await page.getByLabel("Name or title").fill("Library assistant");
  await page.getByLabel("What did you do?").fill("Interviewed students about study habits and organized the findings");
  await page.getByRole("button", { name: "User interviews", exact: true }).click();
  await page.getByRole("button", { name: "Research synthesis", exact: true }).click();
  await page.getByRole("button", { name: "Save experience" }).click();
  await next(page);
  await expect(page.getByRole("heading", { name: "What holds your attention?" })).toBeFocused();
  await page.getByRole("checkbox", { name: /Human behavior/ }).check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Human behavior/ })).toBeChecked();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByText("Library assistant")).toBeVisible();
  await next(page); await next(page);
  await page.getByRole("checkbox", { name: /Interviewing customers/ }).check(); await next(page);
  await page.getByRole("button", { name: "See my profile" }).click();
  await expect(page.getByText("Strongest demonstrated capabilities")).toBeVisible();
  await page.getByRole("button", { name: "Discover careers" }).click();

  const card = page.getByRole("article").first();
  await expect(card).toContainText("UX Researcher");
  await card.getByRole("button", { name: "Why this?" }).click();
  await expect(page.getByRole("dialog")).toContainText("Library assistant");
  await expect(page.getByRole("dialog")).toContainText("Total for ordering");
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button", { name: "Why this?" })).toBeFocused();
  await card.getByRole("button", { name: "Save", exact: true }).click();
  await page.goto("./saved");
  await expect(page.getByRole("link", { name: "UX Researcher" })).toBeVisible();
  const e = await events(page);
  expect(e.map((x) => x.name)).toEqual(expect.arrayContaining(["onboarding_started", "onboarding_completed", "recommendation_explanation_opened", "recommendation_saved"]));
  expect(JSON.stringify(e)).not.toMatch(/Sam|Library|study habits/);
});

test("a major and a minor can be combined, shown together and removed @phone", async ({ page }) => {
  await page.goto("./start");
  await page.getByRole("button", { name: "Technology", exact: true }).click();
  await page.getByRole("button", { name: "Computer Science", exact: true }).click();
  await expect(page.getByText("Economics with Computer Science can point toward technology strategy.")).toBeVisible();
  await page.getByLabel("Do you have a minor?").selectOption({ label: "Economics" });
  await expect(page.getByText("Computer Science with Economics can point toward technology strategy.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove Economics minor" })).toBeVisible();
  await page.goto("./paths");
  await expect(page.getByRole("button", { name: "Economics minor", exact: true })).toBeVisible();
  await page.goto("./start");
  await page.getByRole("button", { name: "Remove Economics minor" }).click();
  await expect(page.getByLabel("Do you have a minor?").locator("option", { hasText: /^Economics$/ })).toHaveCount(1);
});

test("every onboarding step can be skipped", async ({ page }) => {
  await page.goto("./start");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Skip for now" }).click();
  await page.getByRole("button", { name: "See my profile" }).click();
  await page.getByRole("button", { name: "Discover careers" }).click();
  await expect(page.getByText("Tell us a little first")).toBeVisible();
});

test("a pasted résumé needs consent, suggests experiences and is not kept", async ({ page }) => {
  await page.goto("./start");
  await page.getByRole("button", { name: "Paste a résumé" }).click();
  await expect(page.getByRole("textbox", { name: "Résumé text" })).toBeDisabled();
  await page.getByRole("checkbox", { name: /Read my résumé text/ }).check();
  await page.getByRole("textbox", { name: "Résumé text" }).fill("EXPERIENCE\nCafe Lead\n- Trained new staff and coordinated schedules\n- secretphrase was handled\nPROJECTS\nTransit Dashboard\n- Built a dashboard in Tableau");
  await page.getByRole("button", { name: "Find experiences" }).click();
  await page.getByRole("checkbox", { name: /Cafe Lead/ }).uncheck();
  await page.getByRole("button", { name: "Add 1 experience" }).click();
  await expect(page.getByText("Transit Dashboard")).toBeVisible();
  expect(JSON.stringify(await page.evaluate(() => ({ ...localStorage })))).not.toContain("secretphrase");
});

test("criteria and feedback change the order, and reset restores it", async ({ page }) => {
  await demo(page, "Ines"); await page.goto("./discover");
  const order = () => page.getByRole("article").getByRole("heading", { level: 2 }).allTextContents();
  await expect(page.getByRole("article")).toHaveCount(6);
  const before = await order();
  const slider = page.getByRole("slider", { name: "Evidence I already have" });
  await slider.focus(); await page.keyboard.press("Home");
  await expect.poll(order).not.toEqual(before);
  await page.getByRole("button", { name: `Remove ${before[0]}` }).click();
  await page.getByRole("button", { name: "The day to day work does not appeal to me" }).click();
  await expect.poll(order).not.toContain(before[0]);
  await expect(page.getByText("counts less").first()).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("counts less")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset preferences" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset preferences" }).click();
  await expect.poll(order).toEqual(before);
});

test("careers can be compared, and the other view differs", async ({ page }) => {
  await demo(page); await page.goto("./discover");
  for (const i of [0, 1]) await page.getByRole("article").nth(i).getByRole("button", { name: "Compare" }).click();
  await page.getByRole("region", { name: "Comparison selection" }).getByRole("button", { name: "Compare 2" }).click();
  await expect(page.getByRole("dialog").getByRole("columnheader")).toHaveCount(3);
  await page.keyboard.press("Escape");
  const first = await page.getByRole("article").first().getByRole("heading", { level: 2 }).textContent();
  await page.getByRole("button", { name: "Outside the usual" }).click();
  await expect(page.getByRole("article").first().getByRole("heading", { level: 2 })).not.toHaveText(first!);
});

test("the path map works with a keyboard and has a list view", async ({ page }) => {
  await demo(page, "Theo"); await page.goto("./paths");
  const node = page.locator('.react-flow__node[data-id="role:business-analyst"]');
  await node.focus(); await page.keyboard.press("Enter");
  await expect(page.getByRole("complementary", { name: "Selected item" })).toContainText("Business Analyst");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.getByRole("link", { name: "Business Analyst" }).first()).toBeVisible();
  await page.getByRole("tab", { name: "Browse careers" }).click();
  await page.getByLabel("Search careers, skills or industries").fill("energy");
  await expect(page.getByRole("link", { name: "Sustainability Strategy Analyst" })).toBeVisible();
  await page.getByLabel("Search careers, skills or industries").fill("zzzz");
  await expect(page.getByText("No careers match")).toBeVisible();
});

test("a positioning can be edited, checked, saved, developed and deleted @phone", async ({ page }) => {
  await demo(page); await page.goto("./identity");
  await page.getByRole("button", { name: "Edit this version" }).first().click();
  const headline = page.getByLabel("Professional headline");
  await headline.fill("Seasoned expert who increased savings by 40%");
  await expect(page.getByText("The number 40% does not appear in your experiences.")).toBeVisible();
  await page.getByRole("button", { name: "Restore the original professional headline" }).click();
  await expect(page.getByText("The number 40%")).toHaveCount(0);
  await headline.fill("Data science student who likes measurable problems");
  await page.getByLabel("Version name").fill("City roles");
  await page.getByRole("button", { name: "Save version" }).click();
  await page.getByRole("button", { name: "Back to comparison" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Developing this one" })).toBeVisible();
  await page.goto("./home");
  await expect(page.getByText("Data science student who likes measurable problems")).toBeVisible();
  await page.goto("./identity");
  await page.getByRole("button", { name: "Delete City roles" }).click();
  await page.getByRole("button", { name: "Delete version" }).click();
  await expect(page.getByText("Your versions")).toHaveCount(0);
});

test("a demo never touches the person's own profile", async ({ page }) => {
  await page.goto("./start"); await page.getByLabel("What should we call you?").fill("Sam");
  await demo(page, "Maya");
  await page.goto("./discover"); await page.getByRole("article").first().getByRole("button", { name: "Save", exact: true }).click();
  expect((await ws(page)).profile.name).toBe("Sam");
  await page.getByRole("button", { name: "Leave the demo" }).click();
  await page.waitForURL((u) => !u.pathname.includes("discover"));
  expect(await ws(page, "demo-workspace")).toBeNull();
  expect((await ws(page)).saved).toEqual([]);
});

test("next steps, feedback, analytics choices and deletion work", async ({ page }) => {
  await demo(page); await page.goto("./paths/product-manager");
  await page.getByRole("button", { name: /Save step for/ }).first().click();
  await page.goto("./saved"); await expect(page.getByRole("link", { name: "For Product Manager" })).toBeVisible();
  await page.goto("./feedback");
  await page.getByRole("button", { name: "Submit feedback" }).click();
  await expect(page.getByText("Choose a rating")).toBeVisible();
  await page.getByRole("button", { name: "Very useful" }).click(); await page.getByRole("button", { name: "Submit feedback" }).click();
  await expect(page.getByText("Thank you.")).toBeVisible();
  await page.goto("./analytics");
  await expect(page.getByText("No events here yet")).toBeVisible();
  await page.getByRole("button", { name: "This browser, demo use" }).click();
  await expect(page.getByText("1 of 1")).toBeVisible();
  await page.getByRole("button", { name: "Simulated", exact: true }).click();
  await expect(page.getByText("These numbers are simulated.")).toBeVisible();
  await page.goto("./profile"); await page.getByRole("tab", { name: "Your data" }).click();
  await page.getByRole("checkbox", { name: /Record anonymous usage/ }).uncheck();
  expect(await events(page)).toEqual([]);
  await page.goto("./discover"); await page.getByRole("article").first().getByRole("button", { name: "Save", exact: true }).click();
  expect(await events(page)).toEqual([]);
});

test("damaged storage falls back to a clean start", async ({ page }) => {
  await page.goto("./"); await page.evaluate(() => localStorage.setItem("career-signal:workspace", '{"version":9}'));
  await page.goto("./home"); await expect(page.getByText("Start with what you have already done")).toBeVisible();
});

for (const path of ["", "start", "home", "discover", "paths", "paths/ux-researcher", "identity", "profile", "saved", "feedback", "analytics", "decide"]) {
  test(`accessible and free of sideways scroll, ${path || "landing"} @phone`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (path && path !== "start") await demo(page);
    await page.goto(`./${path}`); await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (path === "analytics") await page.getByRole("button", { name: "Simulated", exact: true }).click();
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).join(" ; ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
test("dialogs and the editor are accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const scan = async () => expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze()).violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).join(" ; ")}`)).toEqual([]);
  await demo(page); await page.goto("./discover");
  await page.getByRole("button", { name: "Why this?" }).first().click(); await scan(); await page.keyboard.press("Escape");
  for (const i of [0, 1, 2]) await page.getByRole("article").nth(i).getByRole("button", { name: "Compare" }).click();
  await page.getByRole("button", { name: "Compare 3" }).click(); await scan();
  await page.goto("./identity"); await page.getByRole("button", { name: "Edit this version" }).first().click();
  await page.getByLabel("Value proposition").fill("I am an expert"); await scan();
});
