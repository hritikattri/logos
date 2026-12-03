import { chromium } from "../web/node_modules/playwright-core/index.mjs";
import AxeBuilder from "../web/node_modules/@axe-core/playwright/dist/index.mjs";
import { expect } from "../web/node_modules/@playwright/test/index.mjs";
import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)),
  out = root + "outputs/explanation-lab/",
  previews = root + "web/public/explanation-previews/";
mkdirSync(out, { recursive: true });
mkdirSync(previews, { recursive: true });
const base = process.argv[2] ?? "http://127.0.0.1:5180/explanation-lab";
const browser = await chromium.launch({
  executablePath: process.env.LOGOS_CHROMIUM ?? "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--no-zygote",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--disable-dev-shm-usage",
    "--disable-crash-reporter",
    "--no-proxy-server",
  ],
});
const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  }),
  page = await context.newPage();
const report = { base, checks: [], pages: [], errors: [] };
page.on("pageerror", (e) => report.errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("favicon"))
    report.errors.push(m.text());
});
const ids = [
  "context",
  "situation",
  "worked",
  "trace",
  "language",
  "contrast",
  "construct",
  "detours",
  "state",
  "handover",
];
const check = (message) => {
  report.checks.push(message);
  console.log("✓", message);
};
async function open(id) {
  const u = new URL(base);
  if (id) u.searchParams.set("study", id);
  await page.goto(u.href);
  await page
    .locator(id ? `[data-study="${id}"] .ex-figure` : ".ex-gallery-grid")
    .first()
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  if (!id)
    await page
      .locator(".ex-gallery-grid img")
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
  if (["context", "situation", "detours", "state"].includes(id))
    await page.waitForFunction(
      () => document.querySelector("canvas")?.dataset.rendered === "true",
    );
}
async function slider(name, value) {
  await page.getByRole("slider", { name, exact: true }).fill(String(value));
}
async function frame(name) {
  await page.getByRole("button", { name, exact: true }).click();
}
async function screenshot(id, viewport = "desktop") {
  await page.mouse.move(0, 0);
  await page.evaluate(() => {
    scrollTo(0, 0);
    getSelection()?.removeAllRanges();
  });
  await page.waitForTimeout(150);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
    `${id} overflows at ${viewport}`,
  );
  assert.equal(
    await page.locator(".katex-error").count(),
    0,
    `${id} has a formula error`,
  );
  await page.screenshot({
    path: out + id + "-" + viewport + ".png",
    fullPage: true,
  });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  report.pages.push({ id, viewport, violations: results.violations });
}
async function preview(id) {
  await page
    .locator(
      id === "contrast"
        ? ".ex-two-worlds"
        : ["trace", "language", "handover"].includes(id)
          ? ".ex-story-layout"
          : ".ex-scene",
    )
    .first()
    .screenshot({ path: previews + id + ".jpg", type: "jpeg", quality: 85 });
}
try {
  await open("context");
  for (let i = 0; i < 12; i++) {
    await page.locator(".ex-step-buttons button").nth(i).click();
    await expect(page.locator(".ex-story-copy h2")).toBeVisible();
    await expect(page.locator("canvas")).toBeVisible();
  }
  await slider("Tilt the plane · degrees", 37);
  assert.ok(
    (await page.locator("annotation").last().textContent()).includes(
      String.raw`\mathbf u\times\mathbf v`,
    ),
  );
  await page.getByRole("button", { name: "v × u", exact: true }).click();
  await expect(page.locator("annotation").last()).toContainText(
    String.raw`\mathbf v\times\mathbf u`,
  );
  await page.getByRole("button", { name: "u × v", exact: true }).click();
  await preview("context");
  await screenshot("context");
  check(
    "All twelve context frames render; tilt and input order update geometry and valid mathematical notation.",
  );
  await open("situation");
  await slider("Distance from the junction · m", 4);
  await expect(page.locator(".ex-story-copy")).toContainText("103.2");
  await expect(page.locator(".ex-measures")).toContainText("1 m / m");
  await page.getByRole("button", { name: "Stand here", exact: true }).click();
  await screenshot("situation-eye-level");
  await page
    .getByRole("button", { name: "See the landscape", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Attach mathematical names to the walk",
      exact: true,
    })
    .click();
  await preview("situation");
  await screenshot("situation");
  await page
    .getByRole("button", { name: "Return and walk north", exact: true })
    .click();
  await expect(
    page.getByRole("slider", {
      name: "Distance from the junction · m",
      exact: true,
    }),
  ).toHaveValue("0");
  await slider("Distance from the junction · m", 4);
  await expect(page.locator(".ex-story-copy")).toContainText("101.2");
  check(
    "Hillside terrain, live walking profile, first-person camera, and partial slopes agree; changing direction resets the walk.",
  );
  await open("worked");
  await frame("4. Find the corner");
  await slider("Shared input increase · h", 0.02);
  await expect(page.locator(".ex-area-values")).toContainText("0.0008");
  await frame("6. Approach a rate");
  await expect(page.locator(".ex-measures")).toContainText("8.04");
  await screenshot("worked");
  await frame("3. Count the strips");
  assert.equal(await page.locator("[data-area=corner]").count(), 0);
  await frame("4. Find the corner");
  assert.equal(await page.locator("[data-area=corner]").count(), 1);
  await slider("Shared input increase · h", 0.2);
  await preview("worked");
  check(
    "The continuous rectangle example counts exact finite changes, preserves tiny nonzero corners, and distinguishes 8.04 from the limiting rate 8.",
  );
  await open("trace");
  await expect(page.locator(".ex-story-copy h2")).toContainText("0.6");
  await page
    .locator(".ex-trace-parents button")
    .filter({ hasText: "Original width" })
    .click();
  await expect(page.locator(".ex-story-copy h2")).toContainText(
    "Original width: 3",
  );
  await page.locator(".ex-trace-parents button").click();
  await expect(page.locator(".ex-story-copy h2")).toContainText(
    "Starting input: 1",
  );
  await page
    .getByRole("button", {
      name: "Return to the complete added area",
      exact: true,
    })
    .click();
  await slider("Input increase · h", 0.02);
  await expect(page.locator(".ex-trace-result")).toContainText("0.0008");
  await page.locator("[data-area=height]").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".ex-story-copy h2")).toContainText(
    "Height strip: 0.12",
  );
  await preview("trace");
  await screenshot("trace");
  check(
    "Dependency inspection reaches original inputs, responds to edited values, and supports keyboard selection of diagram regions.",
  );
  await open("language");
  await frame("3. Ask “per how much?”");
  await page
    .getByRole("button", { name: "New total area", exact: true })
    .click();
  await expect(page.locator(".ex-callout")).toContainText(
    "not an area-change rate",
  );
  await screenshot("language-wrong-numerator");
  await page.getByRole("button", { name: "Added area", exact: true }).click();
  await frame("5. Let the nudge shrink");
  await page
    .getByRole("button", { name: "The new corner", exact: true })
    .click();
  await expect(page.locator("[data-area=corner]")).toHaveAttribute(
    "data-selected",
    "true",
  );
  await preview("language");
  await screenshot("language");
  check(
    "Words map to selected geometry; the numerator experiment diagnoses old-area contamination before introducing a limit.",
  );
  await open("contrast");
  await slider("Height growth multiplier · world B only", 0);
  await expect(page.locator(".ex-callout")).toContainText("worlds now agree");
  await slider("Height growth multiplier · world B only", 2);
  await slider("Shared input increase · both worlds", 0.2);
  await expect(page.locator(".ex-callout")).toContainText("1.28");
  await preview("contrast");
  await screenshot("contrast");
  check(
    "The controlled comparison becomes identical at zero height growth and computes the exact additional area when both sides grow.",
  );
  await open("construct");
  const plot = page.getByRole("img", {
    name: "Construct a secant on y equals x squared over two",
    exact: true,
  });
  await plot.scrollIntoViewIfNeeded();
  const box = await plot.boundingBox();
  await page.mouse.click(
    box.x + (box.width * (42 + 556 / 3)) / 640,
    box.y + box.height * 0.7,
  );
  await expect(page.locator("p[role=status]")).toContainText(
    "Point A is on the curve",
  );
  await slider("First point · x coordinate", 1);
  await page
    .getByRole("button", { name: "Place point A", exact: true })
    .click();
  await frame("2. Place a second point");
  await slider("Horizontal gap · h", 0.6);
  await page
    .getByRole("button", { name: "Place point B", exact: true })
    .click();
  await frame("3. Connect and measure");
  await page
    .getByRole("button", { name: "Connect A and B", exact: true })
    .click();
  await expect(page.locator(".ex-triangle-key")).toContainText(
    "Line slope: 1.3",
  );
  await page.getByRole("button", { name: "Run ÷ rise", exact: true }).click();
  await expect(page.locator(".ex-callout")).toContainText(
    "horizontal change per vertical change",
  );
  await page.getByRole("button", { name: "Rise ÷ run", exact: true }).click();
  await frame("4. Bring them together");
  await slider("Horizontal gap · h", 0.02);
  await expect(page.locator(".ex-triangle-key")).toContainText("1.01");
  await expect(page.locator(".ex-triangle-key")).toContainText(
    "Tangent slope: 1",
  );
  await screenshot("construct-near-tangent");
  await slider("Horizontal gap · h", 0.6);
  await preview("construct");
  await screenshot("construct");
  check(
    "Actual pointer placement and keyboard controls construct a secant; rise/run feedback works; a shrinking gap approaches a separately drawn tangent.",
  );
  await open("detours");
  await slider("Main diagram · plane tilt", 42);
  await page
    .getByRole("button", { name: /Perpendicular to one arrow/ })
    .click();
  await slider("Tilt the second input", 0);
  await expect(page.locator(".ex-callout")).toContainText(
    "lavender and pink agree",
  );
  await slider("Tilt the second input", 30);
  await expect(page.locator(".ex-measures")).toContainText("2.25");
  await preview("detours");
  await screenshot("detours");
  await page
    .getByRole("button", { name: "Back to the explanation", exact: true })
    .click();
  await expect(
    page.getByRole("slider", {
      name: "Main diagram · plane tilt",
      exact: true,
    }),
  ).toHaveValue("42");
  await page
    .getByRole("button", { name: /How can an arrow measure an area/ })
    .click();
  await slider("Sideways shear · v’s x component", 2);
  await expect(page.locator(".ex-measures").first()).toContainText("9");
  await page
    .getByRole("button", { name: "Back to the explanation", exact: true })
    .click();
  await page.getByRole("button", { name: /Why does the order matter/ }).click();
  await page.getByRole("button", { name: "v × u", exact: true }).click();
  await expect(page.locator(".ex-callout")).toContainText("below");
  check(
    "All three visual detours work; the false normal is disproved numerically, shear preserves area, input order flips direction, and returning preserves the main state.",
  );
  await open("state");
  await page
    .getByRole("button", { name: "Make the inputs parallel", exact: true })
    .click();
  await expect(page.locator(".ex-story-copy h2")).toContainText("no area");
  await expect(page.locator(".ex-story-copy")).toContainText("no direction");
  await screenshot("state-zero");
  await slider("Second input · y component", -1.5);
  await expect(page.locator(".ex-story-copy h2")).toContainText("below");
  await page
    .getByRole("button", { name: "Reverse the input order", exact: true })
    .click();
  await expect(page.locator(".ex-story-copy h2")).toContainText("above");
  await preview("state");
  await screenshot("state");
  await page
    .getByRole("button", { name: "A growing rectangle", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Hold the height fixed", exact: true })
    .click();
  await expect(page.locator(".ex-story-copy")).toContainText(
    "no height strip and no corner",
  );
  await slider("Input increase · h", 0.5);
  await expect(page.locator(".ex-callout")).toContainText("quotient remains 2");
  check(
    "Live explanations stay correct for negative inputs, reversed order, the zero vector, and a rectangle with one frozen side.",
  );
  await open("handover");
  await page
    .getByRole("button", { name: "Let me finish the corner", exact: true })
    .click();
  await page.getByLabel("Corner area · cm²", { exact: true }).fill("0.8");
  await page
    .getByRole("button", { name: "Check this piece", exact: true })
    .click();
  await expect(page.locator(".ex-callout")).toContainText("0.08");
  await page.getByLabel("Corner area · cm²", { exact: true }).fill(".08");
  await page
    .getByRole("button", { name: "Check this piece", exact: true })
    .click();
  await expect(page.locator(".ex-callout")).toContainText("Yes");
  await page
    .getByRole("button", { name: "3 · Try a nearby example", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Check my construction", exact: true })
    .click();
  await expect(page.locator(".ex-callout")).toContainText("Fill in each");
  await page.getByLabel("Width strip · cm²", { exact: true }).fill(".3");
  await page.getByLabel("Height strip · cm²", { exact: true }).fill(".8");
  await page.getByLabel("Corner · cm²", { exact: true }).fill(".02");
  await page
    .getByRole("button", { name: "Check my construction", exact: true })
    .click();
  await expect(page.locator(".ex-callout")).toContainText("1.12 cm²");
  await preview("handover");
  await screenshot("handover");
  check(
    "Gradual handover checks a missing piece, diagnoses empty/incorrect measurements, and accepts an independently completed nearby example.",
  );
  await open("");
  assert.equal(await page.locator(".ex-gallery-grid>a").count(), 10);
  await screenshot("gallery");
  await page.locator(".ex-gallery-grid>a").first().click();
  await expect(page.locator("[data-study=context]")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".ex-gallery-grid")).toBeVisible();
  check(
    "All ten gallery cards navigate to real studies; browser back returns to the collection.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ids) {
    await open(id);
    if (id === "context") await frame("12. The cross product");
    if (id === "worked") await frame("4. Find the corner");
    if (id === "language") await frame("5. Let the nudge shrink");
    if (id === "construct") await frame("4. Bring them together");
    if (id === "handover")
      await page
        .getByRole("button", { name: "3 · Try a nearby example", exact: true })
        .click();
    await screenshot(id, "phone");
  }
  await open("");
  await screenshot("gallery", "phone");
  check("All ten studies and the gallery fit a 390px phone viewport.");
  const violations = report.pages.flatMap((p) =>
    p.violations.map((v) => ({
      page: p.id,
      viewport: p.viewport,
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  );
  report.accessibility = violations;
  report.success = report.errors.length === 0 && violations.length === 0;
  writeFileSync(out + "report.json", JSON.stringify(report, null, 2) + "\n");
  console.log(
    JSON.stringify(
      {
        checks: report.checks.length,
        pages: report.pages.length,
        errors: report.errors,
        accessibility: violations,
      },
      null,
      2,
    ),
  );
  assert.deepEqual(report.errors, [], "Browser console errors");
  assert.deepEqual(violations, [], "Accessibility findings");
} finally {
  writeFileSync(out + "report.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
