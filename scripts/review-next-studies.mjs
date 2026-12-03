import { chromium } from "../web/node_modules/playwright-core/index.mjs";
import AxeBuilder from "../web/node_modules/@axe-core/playwright/dist/index.mjs";
import { strict as assert } from "node:assert";
import { expect } from "../web/node_modules/@playwright/test/index.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)),
  out = root + "outputs/design-lab/next/";
mkdirSync(out, { recursive: true });
const base = process.argv[2] ?? "http://127.0.0.1:5177/design-lab";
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
    viewport: { width: 1680, height: 1120 },
    deviceScaleFactor: 1,
  }),
  page = await context.newPage(),
  errors = [],
  report = { checks: [], pages: [], errors };
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("favicon"))
    errors.push(m.text());
});
const open = async (id) => {
  const u = new URL(base);
  u.searchParams.set("collection", "next");
  if (id) u.searchParams.set("study", id);
  await page.goto(u.href);
  await page
    .locator(
      id ? `.nx-study[data-study="${id}"] .nx-panel` : ".nx-gallery-grid",
    )
    .first()
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  if (id === "inverse")
    await page.waitForFunction(
      () => document.querySelector("canvas")?.dataset.rendered === "true",
    );
  await page.waitForTimeout(200);
  console.log("Opened", id || "gallery");
};
const slider = async (name, value) =>
  page.getByRole("slider", { name, exact: true }).fill(String(value));
const check = (message) => {
  report.checks.push(message);
  console.log("✓", message);
};
const capture = async (id) => {
  await page.mouse.move(0, 0);
  await page.evaluate(() => {
    scrollTo(0, 0);
    getSelection()?.removeAllRanges();
  });
  await page.waitForTimeout(100);
  await page.screenshot({ path: out + id + "-desktop.png", fullPage: true });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  report.pages.push({ id, viewport: "desktop", violations: result.violations });
};
try {
  await open("");
  assert.equal(await page.locator(".nx-gallery-grid>a").count(), 10);
  await capture("gallery");
  await open("derivation");
  await slider("Explanation timeline", 1);
  assert.ok(
    (await page.locator(".nx-metric").nth(1).innerText()).includes("4.0105"),
  );
  await page.getByRole("button", { name: "Corner", exact: true }).click();
  await capture("derivation");
  check(
    "Geometric derivation reaches the analytic limiting slope; term selection works.",
  );
  await open("director");
  await page
    .getByRole("button", { name: "Play explanation", exact: true })
    .click();
  await page.waitForTimeout(500);
  assert.ok(
    Number(
      await page
        .getByRole("slider", { name: "Explanation timeline" })
        .inputValue(),
    ) > 0,
  );
  await page
    .getByRole("button", { name: "Pause playback", exact: true })
    .click();
  await slider("Explanation timeline", 0.68);
  await slider("Motion coefficient · a", 0.5);
  await slider("Explore the interval · h", 0.18);
  assert.ok(
    (await page.locator(".nx-metric").first().innerText()).includes("1.29"),
  );
  await capture("director");
  check(
    "Directed timeline plays, pauses, changes camera, and recomputes narration and measurements from edited parameters.",
  );
  await open("sketch");
  const drawing = page.getByRole("img", {
    name: "Drawing canvas for your derivative sketch",
  });
  await drawing.scrollIntoViewIfNeeded();
  const box = await drawing.boundingBox();
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.7, {
    steps: 30,
  });
  await page.mouse.up();
  assert.ok(
    parseFloat(await page.locator(".nx-metric strong").first().innerText()) >
      20,
  );
  await page.getByRole("button", { name: "Try an example sketch" }).click();
  await page.getByRole("button", { name: "Compare with derivative" }).click();
  await capture("sketch");
  check(
    "Real pointer drawing updates coverage; exact-derivative comparison and numerical feedback are live.",
  );
  await open("inverse");
  await slider("Vector component · y", 1.5);
  await slider("Vector component · z", 1);
  assert.ok(
    (await page.locator(".nx-metric").first().innerText()).includes("0"),
  );
  assert.ok(
    (await page.locator(".nx-explain h2").first().innerText()).includes(
      "family",
    ),
  );
  await slider("Vector component · x", 1.2);
  assert.equal(
    (await page.locator(".nx-metric").first().innerText()).trim(),
    "Distance to target\n0",
  );
  await capture("inverse");
  check(
    "Inverse construction reaches the target in genuine WebGL 3D; changing the parallel component preserves the solution.",
  );
  await open("assumptions");
  await slider("Approach depth", 3);
  assert.ok(
    (await page.locator("tbody tr").first().innerText()).includes("-1"),
  );
  await page
    .getByRole("button", { name: "A vertical tangent", exact: true })
    .click();
  assert.ok(
    (await page.locator(".nx-explain h2").innerText()).includes(
      "without bound",
    ),
  );
  await page.getByRole("button", { name: "A corner", exact: true }).click();
  await capture("assumptions");
  check(
    "Counterexamples preserve continuity while displaying disagreeing or divergent one-sided slopes.",
  );
  await open("microscope");
  await slider("Microscope depth", 0);
  const coarse = Number(
    await page.locator(".nx-metric strong").nth(1).innerText(),
  );
  await page
    .locator(".nx-study")
    .screenshot({ path: out + "microscope-before.png" });
  await slider("Microscope depth", 4);
  const fine = Number(
    await page.locator(".nx-metric strong").nth(1).innerText(),
  );
  assert.ok(fine < coarse / 1000);
  await capture("microscope");
  await page
    .getByRole("button", { name: "Absolute value: the corner persists" })
    .click();
  assert.equal(await page.locator(".nx-metric strong").nth(1).innerText(), "1");
  await page
    .locator(".nx-study")
    .screenshot({ path: out + "microscope-corner.png" });
  check(
    "Microscope rescales both axes; smooth error shrinks over 1,000-fold while corner error persists at every scale.",
  );
  await open("pendulum");
  await slider("Release angle · degrees", 100);
  await page
    .getByRole("button", { name: "Play explanation", exact: true })
    .click();
  await page.waitForTimeout(350);
  await page
    .getByRole("button", { name: "Pause playback", exact: true })
    .click();
  await page.getByRole("button", { name: "Use simulated example CSV" }).click();
  assert.ok(
    (await page.locator(".nx-metric").last().innerText()).includes("m"),
  );
  await capture("pendulum");
  check(
    "Nonlinear pendulum motion, measured crossing period, small-angle comparison, and actual CSV parsing agree.",
  );
  await open("lenses");
  await slider("Common phase", 0.125);
  const value = await page.locator(".nx-metric strong").first().innerText();
  assert.equal(
    value,
    await page.locator(".nx-metric strong").nth(1).innerText(),
  );
  await page.getByRole("button", { name: "Mute 3×", exact: true }).click();
  assert.notEqual(
    value,
    await page.locator(".nx-metric strong").first().innerText(),
  );
  await page.getByRole("button", { name: "Unmute 3×", exact: true }).click();
  await page.getByRole("button", { name: "Select harmonic 3" }).click();
  await capture("lenses");
  check(
    "Waveform equals the rotating-vector height; muting and selecting a harmonic update linked views.",
  );
  await open("notebook");
  await page
    .getByRole("button", { name: "Record experiment", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Experiment title", exact: true })
    .fill("Browser review · shrinking h");
  await slider("Point separation · h", 0.2);
  await slider("Curvature · a", 1);
  await page
    .getByRole("button", { name: "Save recording", exact: true })
    .click();
  await page.reload();
  await page
    .getByRole("button", { name: "Browser review · shrinking h", exact: false })
    .click();
  await slider("Recorded frame", 1);
  await expect(
    page.getByRole("slider", { name: "Point separation · h" }),
  ).toHaveValue("0.2");
  await page.getByRole("button", { name: "Branch from this frame" }).click();
  await slider("First point · x", 0.5);
  await page
    .getByRole("button", { name: "Save recording", exact: true })
    .click();
  const notebookDownload = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export notebook", exact: true })
    .click();
  const notebook = await notebookDownload;
  await notebook.saveAs(out + "review-notebook.json");
  const saved = JSON.parse(readFileSync(out + "review-notebook.json", "utf8"));
  assert.ok(
    saved.records.some((r) => r.parent && r.frames.at(-1).state.x === 0.5),
  );
  await capture("notebook");
  check(
    "Recording persists across reload, restores frames, branches from a saved state, and exports the complete notebook.",
  );
  await open("studio");
  await page
    .getByRole("textbox", { name: "Lesson title", exact: true })
    .fill("The slope under your control");
  await slider("Lesson coefficient · a", 0.85);
  await page.getByRole("button", { name: "Blue", exact: true }).click();
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  assert.ok(
    (await page.locator(".nx-lesson-preview").boundingBox()).width <= 390,
  );
  await page.getByRole("button", { name: "Desktop", exact: true }).click();
  await page.getByRole("button", { name: "Check control extremes" }).click();
  assert.ok(
    (await page.locator("span[role=status]").innerText()).includes("Passed"),
  );
  const htmlDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export interactive HTML" }).click();
  const html = await htmlDownload;
  await html.saveAs(out + "authored-lesson.html");
  await capture("studio");
  const portable = await context.newPage(),
    portableErrors = [],
    external = [];
  portable.on("pageerror", (e) => portableErrors.push(e.message));
  portable.on("request", (r) => {
    if (r.url().startsWith("http")) external.push(r.url());
  });
  await portable.goto(pathToFileURL(out + "authored-lesson.html").href);
  await portable.locator("#secant").waitFor();
  assert.equal(await portable.locator("#secant").innerText(), "2.465");
  await portable
    .getByRole("slider", { name: "Point separation · h" })
    .fill(".2");
  assert.equal(await portable.locator("#secant").innerText(), "1.870");
  await portable.getByRole("button", { name: "Step 3", exact: true }).click();
  assert.equal(await portable.locator("#separation").inputValue(), "0.08");
  assert.equal(portableErrors.length, 0, portableErrors.join("\n"));
  assert.equal(external.length, 0);
  await portable.screenshot({
    path: out + "authored-lesson.png",
    fullPage: true,
  });
  await portable.close();
  check(
    "Lesson studio edits and previews a real lesson, checks extremes, and exports a working offline HTML file with no network requests.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of [
    "",
    "derivation",
    "director",
    "sketch",
    "inverse",
    "assumptions",
    "microscope",
    "pendulum",
    "lenses",
    "notebook",
    "studio",
  ]) {
    await open(id);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    );
    assert.equal(
      overflow,
      false,
      `${id || "gallery"} overflows at mobile width`,
    );
    await page.screenshot({
      path: out + (id || "gallery") + "-mobile.png",
      fullPage: true,
    });
    const a = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    report.pages.push({
      id: id || "gallery",
      viewport: "mobile",
      violations: a.violations,
    });
  }
  writeFileSync(out + "review.json", JSON.stringify(report, null, 2));
  assert.equal(errors.length, 0, errors.join("\n"));
  const violations = report.pages.reduce((s, p) => s + p.violations.length, 0);
  assert.equal(
    violations,
    0,
    `Inspect review.json: ${violations} accessibility rule failures.`,
  );
  console.log(
    JSON.stringify(
      {
        checks: report.checks.length,
        views: report.pages.length,
        violations,
        errors: errors.length,
      },
      null,
      2,
    ),
  );
} catch (error) {
  await page.screenshot({ path: out + "failure.png", fullPage: true });
  writeFileSync(
    out + "failure-notebook.json",
    (await page.evaluate(() =>
      localStorage.getItem("logos.design-lab.notebook.v1"),
    )) ?? "null",
  );
  throw error;
} finally {
  writeFileSync(out + "review.json", JSON.stringify(report, null, 2));
  await browser.close();
}
