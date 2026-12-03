// Run against Vite or Logos: node scripts/review-design-lab.mjs http://127.0.0.1:PORT/design-lab
import { chromium } from "../web/node_modules/playwright-core/index.mjs";
import AxeBuilder from "../web/node_modules/@axe-core/playwright/dist/index.mjs";
import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)),
  output = root + "outputs/design-lab/";
mkdirSync(output, { recursive: true });
const base = new URL(process.argv[2] ?? "http://127.0.0.1:5177/design-lab");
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
  viewport: { width: 1512, height: 1100 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const errors = [],
  report = { pages: [], checks: [], errors, recording: null };
page.on("pageerror", (e) => errors.push(e.message));
const open = async (study) => {
  const url = new URL(base);
  url.searchParams.set("study", study);
  url.searchParams.set("capture", "1");
  await page.goto(url.href);
  await page.locator(".poc-study").waitFor();
  await page.evaluate(() => document.fonts.ready);
  if (study !== "product")
    await page.waitForFunction(
      () => document.querySelector("canvas")?.dataset.rendered === "true",
    );
  await page.waitForTimeout(350);
};
const a11y = async () => {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  return result.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => ({
      target: n.target,
      summary: n.failureSummary,
    })),
  }));
};
try {
  await open("product");
  await page
    .getByRole("button", { name: "Highlight q delta p", exact: true })
    .click();
  assert.equal(
    await page.locator('[data-piece="width"]').getAttribute("data-selected"),
    "true",
  );
  await page.locator('[data-piece="height"]').click();
  assert.equal(
    await page
      .getByRole("button", { name: "Highlight p delta q", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.getByRole("slider", { name: "A nudge in x · h" }).fill("0.2");
  assert.equal(await page.getByTestId("added-area").innerText(), "1.68");
  await page.getByRole("button", { name: "Reset area experiment" }).click();
  await page.mouse.move(0, 0);
  await page.locator(".poc-back").focus();
  report.checks.push(
    "Geometry ↔ equation selection; exact finite area updates; reset.",
  );
  await page.screenshot({
    path: output + "product-desktop.png",
    fullPage: true,
  });
  await page
    .locator(".poc-workbench")
    .screenshot({ path: output + "product-detail.png" });
  report.pages.push({
    study: "product",
    viewport: "desktop",
    violations: await a11y(),
  });
  await open("spatial");
  const canvas = page.locator("canvas");
  report.renderer = await canvas.evaluate((c) => {
    const gl = c.getContext("webgl2");
    return {
      webgl2: !!gl,
      renderer: gl?.getParameter(gl.RENDERER),
      version: gl?.getParameter(gl.VERSION),
    };
  });
  assert.equal(report.renderer.webgl2, true);
  const equation = await page.locator(".poc-vector-equations").innerText(),
    before = await canvas.screenshot();
  await page.getByRole("button", { name: "Top · xy", exact: true }).click();
  await page.waitForTimeout(250);
  assert.equal(
    await page.locator(".poc-vector-equations").innerText(),
    equation,
  );
  assert.notEqual(Buffer.compare(before, await canvas.screenshot()), 0);
  await page.getByRole("button", { name: "3D view", exact: true }).click();
  await page
    .getByRole("button", { name: "Select normal equation", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "Select u × v", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page
    .getByRole("button", { name: "Keep all three vectors bright" })
    .click();
  await page.getByRole("button", { name: "Parallel", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector("canvas")?.dataset.rendered === "true",
  );
  await page
    .locator(".poc-workbench")
    .screenshot({ path: output + "spatial-parallel.png" });
  await page.getByRole("button", { name: "Perspective", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector("canvas")?.dataset.rendered === "true",
  );
  await page.waitForTimeout(300);
  await page.screenshot({
    path: output + "spatial-desktop.png",
    fullPage: true,
  });
  await page
    .locator(".poc-workbench")
    .screenshot({ path: output + "spatial-detail.png" });
  report.pages.push({
    study: "spatial",
    viewport: "desktop",
    violations: await a11y(),
  });
  const mediaSupported = await canvas.evaluate(
    (c) =>
      typeof MediaRecorder !== "undefined" &&
      typeof c.captureStream === "function",
  );
  if (mediaSupported) {
    await canvas.evaluate((c) => {
      window.pocChunks = [];
      window.pocStream = c.captureStream(24);
      window.pocRecorder = new MediaRecorder(window.pocStream, {
        mimeType: "video/webm",
      });
      window.pocRecorder.ondataavailable = (e) => {
        if (e.data.size) window.pocChunks.push(e.data);
      };
      window.pocRecorder.start();
    });
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.65);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.42, {
      steps: 45,
    });
    await page.mouse.up();
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "Front · xz", exact: true }).click();
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "3D view", exact: true }).click();
    await page
      .getByRole("slider", { name: "Lift the second vector · t" })
      .fill("1.6");
    await page.waitForTimeout(900);
    const data = await page.evaluate(
      () =>
        new Promise((resolve) => {
          window.pocRecorder.onstop = () => {
            const reader = new FileReader();
            reader.onload = () => {
              window.pocStream.getTracks().forEach((t) => t.stop());
              resolve(reader.result.split(",")[1]);
            };
            reader.readAsDataURL(
              new Blob(window.pocChunks, { type: "video/webm" }),
            );
          };
          window.pocRecorder.stop();
        }),
    );
    writeFileSync(output + "spatial-orbit.webm", Buffer.from(data, "base64"));
    report.recording = "spatial-orbit.webm";
  }
  if (report.recording) {
    // Decode outside the application page: its CSP intentionally rejects blob media URLs.
    const decoder = await context.newPage();
    const frame = await decoder.evaluate(
      (encoded) =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(new Error("Recorded WebM decode timed out")),
            10000,
          );
          const video = document.createElement("video");
          video.muted = true;
          video.src = URL.createObjectURL(
            new Blob([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))], {
              type: "video/webm",
            }),
          );
          video.onloadeddata = () => {
            video.currentTime = 0.5;
          };
          video.onseeked = () => {
            const c = document.createElement("canvas");
            c.width = video.videoWidth;
            c.height = video.videoHeight;
            const ctx = c.getContext("2d");
            ctx.drawImage(video, 0, 0);
            const pixels = ctx.getImageData(0, 0, c.width, c.height).data,
              colours = new Set();
            for (let i = 0; i < pixels.length; i += 400)
              colours.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
            resolve({
              png: c.toDataURL("image/png").split(",")[1],
              colours: colours.size,
            });
            clearTimeout(timeout);
            URL.revokeObjectURL(video.src);
          };
          video.onerror = () =>
            reject(new Error("Recorded WebM could not decode"));
        }),
      readFileSync(output + "spatial-orbit.webm").toString("base64"),
    );
    await decoder.close();
    assert.ok(frame.colours > 30, "The orbit recording is blank");
    writeFileSync(
      output + "spatial-recording-frame.png",
      Buffer.from(frame.png, "base64"),
    );
    report.recordingColours = frame.colours;
  }
  report.checks.push(
    "Real WebGL2 rendering; camera changes view without changing math; equation ↔ spatial label selection; parallel projection; orbit recording.",
  );
  await open("surface");
  await page
    .getByRole("slider", { name: "Move the point along it · x" })
    .fill("1.5");
  await page
    .getByRole("slider", { name: "Move the cutting plane · y" })
    .fill("1");
  assert.equal(
    await page.locator(".poc-slice-metrics strong").nth(0).innerText(),
    "0.35",
  );
  assert.equal(
    await page.locator(".poc-slice-metrics strong").nth(1).innerText(),
    "0.84",
  );
  await page
    .getByRole("slider", { name: "Move the point along it · x" })
    .fill("1");
  await page
    .getByRole("slider", { name: "Move the cutting plane · y" })
    .fill("0.8");
  await page.screenshot({
    path: output + "surface-desktop.png",
    fullPage: true,
  });
  await page
    .locator(".poc-surface-layout")
    .screenshot({ path: output + "surface-detail.png" });
  report.pages.push({
    study: "surface",
    viewport: "desktop",
    violations: await a11y(),
  });
  report.checks.push(
    "Surface point, analytic height, slice curve, and derivative share parameters.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  for (const study of ["product", "spatial", "surface"]) {
    await open(study);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      true,
      study + " overflows",
    );
    await page.screenshot({
      path: output + study + "-mobile.png",
      fullPage: true,
    });
    report.pages.push({ study, viewport: "mobile", violations: await a11y() });
  }
  assert.equal(errors.length, 0, errors.join("\n"));
  writeFileSync(output + "review.json", JSON.stringify(report, null, 2) + "\n");
  const violations = report.pages.reduce((n, p) => n + p.violations.length, 0);
  console.log(
    JSON.stringify(
      {
        checks: report.checks,
        renderer: report.renderer,
        violations,
        recording: report.recording,
      },
      null,
      2,
    ),
  );
  assert.equal(
    violations,
    0,
    "Inspect outputs/design-lab/review.json for accessibility findings.",
  );
} finally {
  writeFileSync(
    output + "browser-errors.json",
    JSON.stringify(errors, null, 2),
  );
  await browser.close();
}
