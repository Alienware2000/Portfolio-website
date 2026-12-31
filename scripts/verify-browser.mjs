// Exercises the built site in an isolated Chrome session. All requests stay local.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { profile, caseStudies, guides, projects, notebook, experience } from "../src/data/profile.js";
import { messages } from "../src/data/blueprint.js";
import { filmFrames } from "../src/components/wake.js";

const require = createRequire(import.meta.url);
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const issues = [];
let server;
try {
  server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
  const base = server.resolvedUrls.local[0];
  const newPage = async (options = {}) => {
    const page = await browser.newPage({ reducedMotion: "reduce", ...options });
    page.setDefaultTimeout(6500);
    page.on("pageerror", (error) => issues.push(error.message));
    page.on("console", (msg) => {
      if (/Shader Error|WebGL: INVALID|program is not valid/i.test(msg.text())) issues.push(msg.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url());
    });
    await page.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    return page;
  };
  const scan = async (page, name, selector = "html") => {
    if (!(await page.evaluate(() => Boolean(window.axe)))) {
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    }
    const errors = await page.evaluate(async (s) => {
      // Let lazy demos finish font loading and their first ResizeObserver
      // layout before inspecting the rendered accessibility tree.
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const result = await window.axe.run(document.querySelector(s), {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] },
      });
      return result.violations.map((v) => [v.id, v.nodes.map((n) => n.html.slice(0, 87))]);
    }, selector);
    assert.deepEqual(errors, [], name + " accessibility issues: " + JSON.stringify(errors));
  };
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  const close = async () => {
    await page.keyboard.press("Escape");
    await page.waitForSelector("dialog", { state: "detached" });
  };
  const openBlueprint = async (header) => {
    const board = page.locator("dialog #architecture .arch");
    assert.ok(await board.isVisible(), "Blueprint must be in the main reading path");
    await page.locator(header + ' a.reader-blueprint[href="#architecture"]').click();
    assert.equal(new URL(page.url()).hash, "#architecture");
    const { y } = await page.locator("dialog #architecture").boundingBox();
    assert.ok(y >= 56 && y < page.viewportSize().height, "Blueprint link landed at " + y);
  };
  await page.goto(base);
  await page.waitForSelector(".robot canvas[style*='opacity']");
  assert.equal(await page.locator(".ignition").count(), 0);
  await scan(page, "Home");
  for (const [selector, url] of [
    [".summary a", profile.beakr],
    ["#experience .job-body a", profile.beakr],
    [".summary a:last-of-type", profile.synovai],
    ['#experience .job-body a[href="https://synovai.net/"]', profile.synovai],
    ['.actions a[aria-label="X"]', profile.x],
  ]) {
    assert.equal(await page.locator(selector).first().getAttribute("href"), url);
  }
  for (const { example, projectSlug } of experience.filter((job) => job.example)) {
    const link = page.locator('#experience a[href="/work/' + projectSlug + '#' + example.chapter + '"]');
    assert.equal(await link.textContent(), example.label);
  }
  await page.click(".cv");
  await scan(page, "Resume", "dialog");
  await page.setViewportSize({ width: 320, height: 675 });
  const resume = page.getByRole("region", { name: "Resume preview" });
  await page.locator("dialog img").evaluate((image) => image.decode());
  assert.ok(
    await page.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth),
    "Resume toolbar overflows",
  );
  await page.getByRole("button", { name: "Enlarge resume", exact: true }).click();
  assert.ok(await resume.evaluate((el) => el.scrollWidth > el.clientWidth));
  await page.getByRole("button", { name: "Fit resume", exact: true }).click();
  assert.ok(await resume.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await resume.locator("img").click({ position: { x: 145, y: 220 } });
  await page.waitForFunction(() => document.querySelector('[aria-label="Resume preview"]').scrollTop > 150);
  await close();
  assert.equal(await page.evaluate(() => document.activeElement.className), "cv");
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.getByText("Open robot", { exact: true }).click();
  await page.waitForSelector("[data-open=true]");
  await page.locator(".robot").getByRole("button", { name: "3D view" }).click();
  await page.locator(".robot").getByRole("button", { name: "Blueprint" }).click();
  assert.equal(await page.locator(".robot [data-view]").getAttribute("data-view"), "drawing");
  const model = page.locator(".robot canvas");
  await model.focus();
  const initialDrawing = await model.screenshot();
  await page.keyboard.press("ArrowLeft");
  assert.ok(!initialDrawing.equals(await model.screenshot()), "Blueprint did not rotate");
  await page.keyboard.press("Home");
  await scan(page, "Engineering notes");
  for (const note of notebook) {
    const article = page.locator(`.notebook > a[href="/work/${note.slug}#challenge"]`);
    assert.equal(await article.locator("small").innerText(), note.project);
    assert.ok((await article.innerText()).includes(note.title));
    for (const source of [".notebook", ".callouts"]) {
      const href = `/work/${note.slug}#challenge`;
      await page.click(`${source} a[href="${href}"]`);
      await page.waitForSelector(".case-sheet");
      assert.equal(page.url(), new URL(href, base).href);
      assert.equal(await page.locator("#challenge h2").innerText(), note.title);
      const box = await page.locator("#challenge h2").boundingBox();
      assert.ok(box.y >= 65 && box.y < 160, `${note.slug} at ${box.y}px`);
      if (source === ".notebook") {
        await page.locator('#challenge a[href="#demo"]').click();
        assert.equal(new URL(page.url()).hash, "#demo");
        const demo = page.getByRole("group", { name: note.project + " demo" });
        assert.ok(await demo.evaluate((el) => el === document.activeElement), note.slug + " demo focus");
        await demo.locator("video, [data-replica]").first().waitFor({ state: "attached" });
        const { y } = await demo.boundingBox();
        assert.ok(y >= 65 && y < 160, `${note.slug} demo at ${y}px`);
        if (note.slug === "better-office-hours") {
          // Even with motion reduced, a reader can see the question, the
          // student's circle, and only then the tutor's answer.
          const beats = demo.getByRole("slider", { name: "Lesson beats" });
          const board = demo.locator('svg[viewBox="0 0 1000 1000"]').first();
          assert.match(await demo.innerText(), /Which part is it\?/);
          assert.doesNotMatch(await board.textContent(), /the inside function/);
          await beats.press("ArrowRight");
          assert.equal(await board.locator("g:nth-child(2) > path").count(), 1);
          await beats.press("ArrowRight");
          assert.doesNotMatch(await board.textContent(), /the inside function/);
          await beats.press("ArrowRight");
          assert.match(await board.textContent(), /the inside function/);
        }
      }
      await close();
      assert.equal(await page.evaluate(() => scrollY), 0);
    }
  }
  await page.click(".notebook .to-notes");
  await page
    .getByRole("heading", { name: "Engineering notes", exact: true })
    .and(page.locator("#projects h2"))
    .waitFor();
  await page.waitForSelector('#projects .filters button[aria-pressed="true"]:has-text("Engineering notes")');
  assert.equal(await page.locator(".index-rows details").count(), caseStudies.length);
  await page.goBack();
  await page.click(".notebook .to-work");
  const cards = page.locator("#work article");
  assert.equal(await cards.count(), caseStudies.filter((p) => p.featured).length);
  const blueprint = cards.first().locator(".plan-link");
  await blueprint.focus();
  const plan = cards.first().locator(".plan-preview");
  assert.ok((await plan.locator(".part").count()) > 1);
  await page.keyboard.press("Enter");
  await page.waitForSelector(".arch .part");
  assert.equal(new URL(page.url()).hash, "#architecture");
  await page.click(".arch .ownership");
  assert.ok((await page.locator(".arch .part.dim").count()) > 0);
  await page.locator(".arch .part").first().click();
  assert.ok((await page.locator(".arch .traces .live").count()) > 0);
  await page.getByRole("button", { name: "Clear diagram selection" }).click();
  assert.equal(await page.locator(".arch .part.dim").count(), 0);
  await close();
  for (const [label, category] of [
    ["AI", "ai"],
    ["Products", "product"],
    ["Robotics", "robotics"],
    ["Games", "game"],
  ]) {
    await page.locator("#work").getByRole("button", { name: label, exact: true }).click();
    assert.equal(await cards.count(), caseStudies.filter((p) => p.category === category).length);
    assert.equal(new URL(page.url()).searchParams.get("focus"), category);
    const extra = page.locator(".work-related");
    const related = guides.filter((p) => p.category === category);
    if (related.length) {
      if (!(await extra.evaluate((el) => el.open))) await extra.locator("summary").click();
      await extra.locator(".blue-library a").first().waitFor();
      assert.deepEqual(
        await extra.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
        related.map((p) => "/work/" + p.slug),
      );
    }
  }
  await page.getByRole("button", { name: "Featured", exact: true }).click();
  await page.click(".work-more button");
  assert.equal(await cards.count(), caseStudies.length);
  async function checkBlueprint(project) {
    const board = page.locator(".arch");
    const { nodes, edges, flow } = project.blueprint;
    await page.evaluate(() => document.fonts.ready);
    for (const href of [profile.resume, "mailto:" + profile.email]) {
      assert.equal(await page.locator(`.reader-actions a[href="${href}"]`).count(), 1, project.title);
    }
    const slider = board.getByRole("slider", { name: "Flow position" });
    assert.equal(await slider.inputValue(), "0", project.slug + " must respect reduced motion");
    const art = await board.locator(".part-art").evaluateAll((els) =>
      els.map((el) => {
        const bounds = el.getBBox();
        return bounds.width > 10 && bounds.height > 10 ? el.dataset.sketch : "blank";
      }),
    );
    assert.deepEqual(
      art,
      nodes.map((n) => n.sketch),
      project.slug + " artwork",
    );
    const height = await board.evaluate((el) => el.offsetHeight);
    for (const [i, s] of flow.entries()) {
      await slider.press("ArrowRight");
      const state = await board.evaluate((el) => ({
        selected: el.querySelector('.flow-notes [aria-hidden="false"] b').textContent,
        routes: [...el.querySelectorAll(".traces .sending")].map((path) => path.dataset.link).sort(),
        senders: [...el.querySelectorAll('[data-flow="sender"]')].map((part) => part.dataset.node).sort(),
        receivers: [...el.querySelectorAll('[data-flow="receiver"]')].map((part) => part.dataset.node).sort(),
        height: el.offsetHeight,
      }));
      const live = messages(edges).filter((edge) => s.via.includes(edge.label));
      const ids = (key) => [...new Set(live.map((e) => e[key]))].sort();
      assert.deepEqual(
        state,
        { selected: s.title, routes: [...s.via].sort(), senders: ids("from"), receivers: ids("to"), height },
        project.slug + " step " + (i + 1),
      );
    }
    await board.getByRole("button", { name: "Replay flow" }).waitFor();
    await board.getByRole("button", { name: "Previous step" }).click();
    assert.equal(await slider.inputValue(), String((flow.length - 1) * 1000));
    await slider.press("Home");
    await page.waitForFunction(() => !location.search);
    assert.equal(await board.locator(".sending").count(), 0);
  }

  for (const project of caseStudies) {
    await page.locator(`#work a[href="/work/${project.slug}"]`).first().click();
    await page.waitForSelector(".case-sheet");
    assert.equal(await page.locator(".study-heading h1").textContent(), project.title);
    if (project.cover.replica) {
      await page.waitForSelector(".case-sheet [data-replica] > :not(style)", { state: "visible" });
    }
    await scan(page, project.title, ".case-sheet");
    const article = project.case;
    assert.equal(await page.locator(".running-project").count(), article.ongoing ? 1 : 0);
    assert.deepEqual(
      await page.locator(".chapters section h2").allTextContents(),
      article.sections.map((s) => s.title),
    );
    await page.locator(".blueprint-jump").click();
    assert.equal(new URL(page.url()).hash, "#architecture");
    await checkBlueprint(project);
    await page.click(".arch .ownership");
    assert.equal(await page.locator("#part-description p").innerText(), article.arch.ownership);
    assert.equal(new URL(page.url()).searchParams.get("component"), "mine");
    await page.getByRole("button", { name: "Clear diagram selection" }).click();
    await page.focus(".arch .trace-start");
    await page.keyboard.press("Enter");
    for (const [i, node] of article.arch.nodes.entries()) {
      if (i > 0) await page.keyboard.press("Enter");
      assert.equal(await page.locator(".arch .part[aria-pressed=true] b").innerText(), node.label);
      assert.equal(await page.locator("#part-description p").innerText(), node.detail);
      assert.equal(new URL(page.url()).searchParams.get("component"), node.id);
      assert.ok(await page.locator(".trace-next").evaluate((n) => document.activeElement === n));
    }
    await page.getByRole("button", { name: "Clear diagram selection" }).click();
    assert.equal(new URL(page.url()).search, "");
    assert.ok(await page.locator(".trace-start").evaluate((n) => document.activeElement === n));
    const example = page.locator(".example input");
    if (await example.count()) {
      const set = async (value) => {
        await example.evaluate((input, n) => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, n);
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }, value);
        return page.locator(".example output").innerText();
      };
      const cases = {
        intentionality: [
          [14, "0 XP"],
          [15, "9 XP"],
          [29, "17 XP"],
          [30, "23 XP"],
        ],
        ticketdodge: [
          [1, "20 / 100"],
          [2, "36 / 100"],
        ],
        "ember-run": [
          [449, "Interpolate"],
          [450, "Hold"],
          [499, "Hold"],
          [500, "Respawn"],
        ],
      };
      for (const [value, result] of cases[project.slug]) assert.equal(await set(value), result);
    }
    await page.click(".study-question");
    assert.equal(new URL(page.url()).hash, "#challenge");
    const top = (await page.locator("#challenge h2").boundingBox()).y;
    assert.ok(top >= 65 && top < 160, project.slug + " question link at " + top);
    assert.ok((await page.locator("#challenge .byline").innerText()).includes(profile.name));
    assert.equal(await page.locator(".article-brief").innerText(), project.title);
    await openBlueprint("#challenge .byline");
    await page.locator(".article-brief").click();
    assert.equal(new URL(page.url()).hash, "#overview");
    await page.selectOption(".choose-chapter select", "results");
    assert.equal(new URL(page.url()).hash, "#results");
    if (project.slug === "intentionality") {
      const focusIs = (label) =>
        page.waitForFunction((name) => document.activeElement.getAttribute("aria-label") === name, label);
      await page.getByRole("button", { name: /^Ask Kofi/ }).click();
      await focusIs("Message Kofi");
      await page.keyboard.press("Escape");
      await focusIs("Ask Kofi");
      await page.keyboard.press("Control+k");
      await focusIs("Brain Dump notes");
      await page.keyboard.press("Escape");
      await focusIs("Brain Dump ⌘K");
    }
    if (project.case.comparison) {
      await page.selectOption(".choose-chapter select", "solution");
      const deadline = page.locator(".deadline");
      assert.match(await deadline.innerText(), /7\.7 percentage points/);
      await deadline.getByRole("button", { name: "80 seconds" }).click();
      assert.match(await deadline.innerText(), /3\.8 percentage points/);
      assert.deepEqual(await deadline.locator("strong").allTextContents(), ["95.8%", "92.0%"]);
      assert.equal(await page.locator("#comparison details").getAttribute("open"), null);
      await page.getByRole("button", { name: "Compare flights", exact: true }).click();
      assert.equal(new URL(page.url()).hash, "#comparison");
      const grid = page.locator(".flight-grid");
      // The SVG uses one four-unit dash per flight. Verify the displayed
      // outcomes independently against the same figures as the table.
      const marks = await grid
        .locator("svg")
        .evaluateAll((plots) =>
          plots.map((plot) => [...plot.querySelectorAll("path")].map((path) => path.getTotalLength() / 4)),
        );
      const { rows } = project.case.comparison;
      assert.deepEqual(
        marks,
        [1, 2].map((col) => rows.map((row) => row[col])),
      );
      await page.getByRole("button", { name: "Crashed", exact: true }).click();
      assert.deepEqual(await grid.locator(".flight-label span").allTextContents(), ["259 · 13.5%", "0 · 0%"]);
      assert.deepEqual(await page.locator(".matched dd").allTextContents(), ["161", "0", "77", "21"]);
      await page.getByRole("button", { name: "Timed out", exact: true }).click();
      assert.deepEqual(await grid.locator(".flight-label span").allTextContents(), [
        "93 · 4.8%",
        "214 · 11.1%",
      ]);
      assert.deepEqual(await page.locator(".matched dd").allTextContents(), ["21", "0", "66", "6"]);
      await page.locator("#comparison figcaption button").click();
      assert.equal(await grid.locator('path[opacity="1"]').count(), 2 * rows.length);
    }
    if (project.slug === "eli") {
      await page.click(".eli-switch button:first-child");
      assert.equal(await page.locator(".eli-row").count(), 4);
      await page.click(".eli-pin:nth-of-type(2)");
      assert.match(await page.innerText(".eli-source"), /Club email/);
      await page.click(".eli-switch button:last-child");
      assert.equal(await page.locator(".eli-row").count(), 3);
      assert.equal(await page.locator(".eli-row[aria-pressed=true]").count(), 1);
    }
    // Results must lead directly to the supporting chapter, including
    // experiments that start out folded. Exercise the same route on a phone.
    await page.setViewportSize({ width: 390, height: 844 });
    const results = page.locator("#results a");
    assert.equal(await results.count(), article.results.length);
    for (const [i, result] of article.results.entries()) {
      const target = page.locator(".chapters > #" + result.to);
      const link = results.nth(i);
      assert.equal(await link.getAttribute("href"), "#" + result.to);
      await link.click();
      assert.equal(new URL(page.url()).hash, "#" + result.to);
      assert.ok(
        await target.evaluate((el) => el.contains(document.activeElement)),
        project.slug + " result focus",
      );
      if (article.notes.some((s) => s.id === result.to)) {
        assert.ok(await target.locator("details").evaluate((d) => d.open), project.slug + " folded result");
      }
    }
    for (const { id, exercise } of article.sections.filter((s) => s.exercise)) {
      await page.selectOption(".choose-chapter select", id);
      const figure = page.locator("#" + id + " .worked-example");
      for (const [i, scenario] of exercise.scenarios.entries()) {
        const button = figure.getByRole("button").nth(i);
        await button.click();
        assert.equal(await button.getAttribute("aria-pressed"), "true");
        assert.equal(await figure.locator("[aria-pressed=true]").count(), 1);
        assert.equal(
          await figure.locator(".worked-result").innerText(),
          scenario.answer + " " + scenario.reason,
        );
        assert.deepEqual(await figure.locator("tbody tr > *").allTextContents(), scenario.rows.flat());
      }
    }
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForSelector(width <= 640 ? ".arch .vertical" : ".arch .wide");
      const overflow = await page
        .locator(".arch .part, #results a, .worked-example")
        .evaluateAll((parts) =>
          parts
            .filter((p) => p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)
            .map((p) => p.innerText),
        );
      assert.deepEqual(overflow, [], project.slug + " walkthrough clipping at " + width);
      assert.ok(
        await page.locator(".case-sheet").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        project.slug + " overflow at " + width,
      );
      if (width === 390 && (await page.locator(".demo-zoom").isVisible())) {
        await page.click(".demo-zoom");
        assert.ok(
          await page.locator(".case-sheet .demo-window").evaluate((el) => el.scrollWidth > el.clientWidth),
        );
        await page.click(".demo-zoom");
      }
    }
    await close();
  }
  console.log(
    "Passed navigation, robot links, all case studies, responsive widths and automated accessibility checks.",
  );

  await page.click('.work-more [href="#projects"]');
  await page.waitForFunction(() => document.activeElement.id === "search-index");
  await page.fill("#search-index", "previous query");
  await page.keyboard.press("Control+k");
  assert.equal(await page.inputValue("#search-index"), "");
  await page.fill("#search-index", "circuit breaker");
  const deepNote = page.locator('.index-rows details:has(a[href="/work/intentionality#decisions"])');
  await deepNote.locator("summary").click();
  await deepNote.getByText("Read in context").click();
  await page.waitForSelector(".case-sheet #decisions");
  assert.equal(new URL(page.url()).hash, "#decisions");
  await close();
  await page.fill("#search-index", "Check the turn");
  const turn = page.locator('.index-rows details:has(a[href="/work/drone-swarm?step=4#architecture"])');
  assert.equal(await page.locator(".index-rows h3").first().innerText(), "Check the turn");
  await turn.locator("summary").click();
  await turn.getByText("Read in context").click();
  assert.equal(await page.locator('.flow-notes [aria-hidden="false"] b').innerText(), "Check the turn");
  assert.equal(await page.locator(".traces .in-transit").count(), 2);
  await close();
  await page.fill("#search-index", "lidar brake");
  const brake = page.locator(
    '.index-rows details:has(a[href="/work/drone-swarm?component=brake#architecture"])',
  );
  await brake.locator("summary").click();
  await brake.getByText("Read in context").click();
  assert.equal(await page.locator(".arch .component-title b").innerText(), "Lidar brake");
  await close();
  await page.fill("#search-index", "");
  await page.locator("#projects").getByRole("button", { name: "Projects", exact: true }).click();
  await page.getByText(`Show all ${projects.length}`, { exact: true }).click();
  assert.equal(await page.locator(".index-rows details").count(), projects.length);
  await page.fill("#search-index", "Komet");
  assert.match(await page.innerText(".index-rows"), /In development/);
  const komet = page.locator('.index-rows details:has(a[href="/work/komet"])');
  await komet.locator("summary").click();
  assert.ok(await komet.getByRole("link", { name: "Project guide" }).isVisible());
  assert.equal(
    await komet.getByRole("link", { name: "Blueprint" }).getAttribute("href"),
    "/work/komet#architecture",
  );

  // Every short project has its own attributable story, full transport
  // and stable chapter links. Use the real index to exercise history, too.
  await page.setViewportSize({ width: 1180, height: 880 });
  await page.click('.work-more a[href="#blueprints"]');
  const library = page.locator("#projects .blue-library");
  await library.waitFor();
  assert.equal(await library.getByRole("link").count(), projects.length);
  assert.equal(await library.locator("strong").first().innerText(), caseStudies[0].title);
  await scan(page, "Blueprints", "#projects");
  for (const project of guides) {
    const { slug, blueprint } = project;
    await library.locator(`a[href="/work/${slug}"]`).click();
    await page.waitForSelector(".project-guide");
    assert.equal(await page.locator(".project-guide h1").innerText(), project.title);
    assert.equal(await page.locator(".guide-role p").textContent(), blueprint.ownership);
    assert.equal(await page.locator("#guide-question").innerText(), blueprint.question);
    assert.equal(await page.locator("#architecture > p").first().innerText(), blueprint.intro);
    assert.equal(await page.locator(".arch figcaption").innerText(), blueprint.caption);
    await scan(page, project.title, "dialog");
    await openBlueprint(".guide-topline");
    await checkBlueprint(project);
    await page.getByRole("button", { name: "My work", exact: true }).click();
    assert.equal(await page.locator("#part-description p").innerText(), blueprint.ownership);
    await page.getByRole("button", { name: "Clear diagram selection" }).click();
    for (const width of [320, 390, 700, 1024, 1180]) {
      await page.setViewportSize({ width, height: 820 });
      await page.waitForSelector(width <= 640 ? ".arch .vertical" : ".arch .wide");
      const clipped = await page
        .locator("dialog")
        .evaluate((dialog) =>
          [
            ...dialog.querySelectorAll(
              ".part,.board-head,.flow-tools,.project-guide header,.reader-bar .shell",
            ),
          ]
            .filter(
              (part) => part.scrollHeight > part.clientHeight + 2 || part.scrollWidth > part.clientWidth + 2,
            )
            .map((part) => part.className),
        );
      assert.deepEqual(clipped, [], slug + " clipping at " + width);
      assert.ok(
        await page.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        slug + " page overflow at " + width,
      );
    }
    await close();
    await library.waitFor();
  }
  await page.fill("#search-index", "Merge ranges");
  await library.locator('a[href="/work/ymau-delegate-training?component=merge#architecture"]').click();
  assert.equal(await page.locator(".component-title b").innerText(), "Merge ranges");
  await close();
  await page.fill("#search-index", "Remove the overlap");
  await library.locator('a[href="/work/ymau-delegate-training?step=2#architecture"]').click();
  assert.equal(await page.locator('.flow-notes [aria-hidden="false"] b').innerText(), "Remove the overlap");
  await close();
  console.log("Passed all project blueprints, ownership, link sharing, drawing layouts and library search.");
  await page.setViewportSize({ width: 375, height: 740 });
  await page.click(".more-sections summary");
  await page.click('.more-sections [href="#projects"]');
  await page.waitForFunction(() => document.activeElement.id === "search-index");
  await page.close();

  const shared = await newPage({ viewport: { width: 375, height: 765 }, reducedMotion: "no-preference" });
  const scripts = [];
  shared.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });
  await shared.goto(base + "work/eli#challenge");
  await shared.waitForSelector(".eli-board");
  await shared.evaluate(() => document.fonts.ready);
  await shared.waitForLoadState("networkidle");
  const y = (await shared.locator("#challenge h2").boundingBox()).y;
  assert.ok(y >= 65 && y < 160, `Mobile shared chapter is at ${y}px`);
  assert.ok(!scripts.some((s) => /\/(three-|probe-)/.test(s)), "Shared case downloaded the landing scene");
  await shared.selectOption(".choose-chapter select", "architecture");
  await shared.waitForFunction(
    () => Math.abs(document.getElementById("architecture").getBoundingClientRect().top - 84) < 3,
  );
  assert.equal(new URL(shared.url()).hash, "#architecture");
  await shared.locator(".arch .part").first().click();
  await shared.waitForFunction(
    () => document.querySelector(".connections").getBoundingClientRect().bottom <= innerHeight,
  );
  const address = shared.url();
  assert.ok(new URL(address).searchParams.has("component"));
  const selectedPart = await shared.locator(".component-title b").innerText();
  // A forwarding link must reopen the exact part, including on a fresh phone.
  await shared.reload();
  await shared.waitForSelector(".component-title");
  await shared.evaluate(() => document.fonts.ready);
  assert.equal(await shared.locator(".component-title b").innerText(), selectedPart);
  await shared.waitForFunction(() => {
    const node = document.querySelector('.arch .part[aria-pressed="true"]');
    return (
      node.getBoundingClientRect().top > 66 &&
      document.querySelector("#part-description p").getBoundingClientRect().bottom < innerHeight
    );
  });
  // Capture the value locally without reading or changing the system clipboard.
  await shared.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (text) => {
          window.copiedStudy = text;
        },
      },
    });
  });
  await shared.getByRole("button", { name: "Copy link", exact: true }).click();
  assert.equal(await shared.evaluate(() => window.copiedStudy), address);
  await shared.selectOption(".choose-chapter select", "challenge");
  assert.equal(new URL(shared.url()).search, "");
  await shared.click(".reader-bar button:first-child");
  await shared.waitForSelector("dialog", { state: "detached" });
  await shared.waitForFunction(
    () => Math.abs(document.getElementById("work").getBoundingClientRect().top - 65) < 3,
  );
  await shared.goto("about:blank");
  await shared.goto(base + "?focus=robotics#work");
  await shared.waitForSelector("#top[data-phase=skip]");
  await shared.evaluate(() => document.fonts.ready);
  await shared.waitForLoadState("networkidle");
  const atWork = (await shared.locator("#work").boundingBox()).y;
  assert.ok(atWork >= 60 && atWork <= 85, "Direct link to work at " + atWork);
  assert.ok((await shared.innerText(".work-byline")).includes(profile.name));
  assert.equal(await shared.locator(`.work-byline a[href="mailto:${profile.email}"]`).count(), 1);
  assert.equal(
    await shared.locator("#work article").count(),
    caseStudies.filter((p) => p.category === "robotics").length,
  );
  await scan(shared, "Robotics application link", "#work");
  await shared.goto("about:blank");
  await shared.goto(base + "#notes");
  await shared.waitForSelector("#top[data-phase=skip]");
  assert.equal(await shared.locator(".index-rows details").count(), caseStudies.length);
  const filter = shared.getByRole("group", { name: "Browse index" });
  await filter.getByRole("button", { name: "All", exact: true }).click();
  assert.equal(await shared.locator(".article-index").count(), 0, "Default index repeats articles");
  await filter.getByRole("button", { name: "Engineering notes" }).click();
  assert.equal(await shared.locator(".index-rows details").count(), caseStudies.length);
  for (const { slug, case: study } of caseStudies) {
    const row = shared.locator('.index-rows details:has(a[href="/work/' + slug + '#challenge"])');
    assert.equal(await row.locator(".index-entry > p").textContent(), study.oneLiner);
    assert.equal(await row.locator('.article-index a[href="/work/' + slug + '#architecture"]').count(), 1);
    assert.equal(await row.locator(".article-index a").count(), 2 + study.relatedNotes.length);
  }
  const droneEntry = shared.locator('.index-rows details:has(a[href="/work/drone-swarm#challenge"])');
  await droneEntry.locator("summary").click();
  await droneEntry.locator('a[href="/work/drone-swarm#comparison"]').click();
  await shared.waitForSelector("#comparison details[open] .matched");
  assert.equal(await shared.locator(".field-note details[open]").count(), 1);
  assert.equal(await shared.locator("#footage video").count(), 0, "Loaded footage in a closed note");
  await scan(shared, "Matched flights", "#comparison");
  await shared.locator("#comparison .story-start").click();
  assert.equal(new URL(shared.url()).hash, "#challenge");
  // First action after a fresh share. The resize from opening the note
  // must not pull the reader back to the original chapter.
  await shared.reload();
  await shared.waitForSelector(".case-sheet[open] #challenge");
  await shared.evaluate(() => document.fonts.ready);
  const flight = shared.locator(".flight-replay");
  assert.ok(await shared.locator("#challenge h2").evaluate((h) => document.activeElement === h));
  await shared.keyboard.press("Tab");
  assert.ok(await shared.locator(".byline button").evaluate((b) => document.activeElement === b));
  assert.equal(await shared.locator(".flight-figure").count(), 2);
  for (const fig of await shared.locator(".flight-figure").all()) {
    const paper = await fig.locator(".blue-paper").boundingBox();
    const caption = await fig.locator("figcaption").boundingBox();
    assert.ok(caption.y >= paper.y + paper.height, "The caption should be below the drawing");
    assert.ok(paper.width >= (await fig.boundingBox()).width - 1, "A drawing lost reading width");
  }
  const clock = flight.getByRole("slider", { name: "Flight time" });
  const readings = () => flight.locator(".flight-view span").allTextContents();
  assert.deepEqual(await readings(), ["3.0 cm · inside", "18.1 cm · outside"]);
  await clock.press("Home");
  assert.deepEqual(await readings(), ["25.8 cm · outside", "45.1 cm · outside"]);
  await clock.press("ArrowRight");
  await clock.press("ArrowRight");
  assert.deepEqual(await readings(), ["5.7 cm · inside", "25.4 cm · outside"]);
  await clock.press("End");
  await flight.getByRole("button", { name: "Replay flight" }).click();
  await shared.waitForFunction(() => {
    const time = document.querySelector(".flight-replay input").valueAsNumber;
    return time > 0 && time < 40;
  });
  await flight.getByRole("button", { name: "Pause flight" }).click();
  await flight.getByRole("button", { name: "Return to 1:50 in the flight" }).click();
  assert.deepEqual(await readings(), ["3.0 cm · inside", "18.1 cm · outside"]);
  assert.ok((await clock.getAttribute("aria-valuetext")).includes("1:50.0"));
  await scan(shared, "Drone replay", ".flight-replay");
  await shared.selectOption(".choose-chapter select", "footage");
  await shared.waitForSelector("#footage details[open] video");
  await shared.waitForFunction(
    () => Math.abs(document.getElementById("footage").getBoundingClientRect().top - 84) < 3,
  );
  await shared.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  assert.ok(Math.abs((await shared.locator("#footage").boundingBox()).y - 84) < 3);
  await shared.locator("#footage summary").click();
  await shared.waitForSelector("#footage video", { state: "detached" });
  // A pasted article link can change only the fragment in the current tab.
  await shared.goto(base + "work/drone-swarm#challenge");
  await shared.waitForFunction(() => document.activeElement.matches("#challenge h2"));
  await shared.goto(base + "work/drone-swarm#memory");
  await shared.waitForSelector("#memory details[open]");
  await shared.waitForFunction(
    () => Math.abs(document.getElementById("memory").getBoundingClientRect().top - 84) < 3,
  );
  await shared.close();

  {
    const board = await newPage({ viewport: { width: 1236, height: 870 } });
    await board.goto(base + "#now");
    await board.waitForSelector(".terrain");
    assert.equal(await board.locator('#now a[href="#blueprints"]').count(), 1);
    const rover = board.locator(".rover-model");
    const terrain = board.locator(".terrain");
    const slider = board.getByRole("slider", { name: "Move rover" });
    const square = board.locator(".camera-patch path").first();
    await slider.press("Home");
    const first = await square.getAttribute("d");
    for (let m = 0; m < 15; m++) await slider.press("ArrowRight");
    assert.equal(await square.getAttribute("d"), first, "Camera shifted before the rover went beyond 15 m");
    await slider.press("ArrowRight");
    const shifted = await square.getAttribute("d");
    assert.notEqual(shifted, first, "Camera did not shift after 16 m");
    await slider.press("ArrowLeft");
    assert.equal(await square.getAttribute("d"), shifted, "Reversing direction shifted the camera too soon");
    await slider.press("Home");
    assert.equal(
      await square.getAttribute("d"),
      first,
      "Reversing 16 m did not return the window to its starting position",
    );
    await slider.press("End");
    assert.notEqual(await square.getAttribute("d"), first, "Camera stayed behind");
    const { x, y, width, height } = await terrain.boundingBox();
    const atEnd = await rover.getAttribute("transform");
    await board.mouse.move(x + 0.74 * width, y + 0.43 * height);
    await board.mouse.down();
    await board.mouse.move(x + 0.11 * width, y + 0.43 * height, { steps: 8 });
    await board.mouse.up();
    assert.notEqual(await rover.getAttribute("transform"), atEnd);
    assert.equal(await slider.inputValue(), "0");
    await board.getByRole("button", { name: "Drone", exact: true }).click();
    const numbers = () =>
      board
        .locator(".sketch-count")
        .evaluateAll((els) => els.map((el) => Number(el.textContent.replaceAll(",", ""))));
    const flights = caseStudies.find((p) => p.slug === "drone-swarm").case.comparison.rows;
    assert.deepEqual(
      await numbers(),
      flights.map((r) => r[2]),
    );
    await board.getByRole("button", { name: "Off", exact: true }).click();
    assert.deepEqual(
      await numbers(),
      flights.map((r) => r[1]),
    );
    await board.setViewportSize({ width: 320, height: 680 });
    await board.locator(".drawing-board strong a").click();
    await board.waitForSelector("#comparison");
    assert.equal(new URL(board.url()).hash, "#comparison");
    await board.keyboard.press("Escape");
    await board.waitForSelector("dialog", { state: "detached" });
    assert.deepEqual(
      await numbers(),
      flights.map((r) => r[1]),
    );
    await board.close();
  }
  console.log(
    "Passed component tracing, chapter picker, rover recentering, pointer controls and lidar counts.",
  );
  // Animation starts only in view. Manual pause, dragging, inspecting and
  // replay must keep the captions and moving signals on the same frame.
  const motion = await newPage({ viewport: { width: 1360, height: 940 }, reducedMotion: "no-preference" });
  await motion.goto(base + "work/drone-swarm#architecture");
  const timeline = motion.locator(".timeline input");
  // Horizontal and vertical SVG paths have a zero-height or zero-width
  // bounding box. Check their actual length and their position on the wire.
  await motion.waitForSelector(".arch[data-playing=true] .in-transit", { state: "attached" });
  assert.ok(
    await motion
      .locator(".in-transit path:last-child")
      .first()
      .evaluate((path) => {
        const offset = -Number(path.getAttribute("stroke-dashoffset"));
        return path.getTotalLength() > 0 && offset > 0 && offset < 1;
      }),
  );
  await motion.getByRole("button", { name: "Pause flow" }).click();
  const before = await timeline.inputValue();
  await motion.waitForTimeout(150);
  assert.equal(await timeline.inputValue(), before, "Flow continued while paused");
  await motion.getByRole("button", { name: "Resume flow" }).click();
  await motion.waitForFunction(
    (v) => Number(document.querySelector(".timeline input").value) > v,
    Number(before),
  );
  await motion.locator('.arch [data-node="brake"]').click();
  assert.equal(await motion.locator(".arch").getAttribute("data-playing"), "false");
  await motion.getByRole("button", { name: "Return to flow" }).click();
  const rect = await timeline.boundingBox();
  await motion.mouse.move(rect.x + rect.width * 0.28, rect.y + rect.height / 2);
  await motion.mouse.down();
  await motion.mouse.move(rect.x + rect.width * 0.56, rect.y + rect.height / 2, { steps: 6 });
  await motion.mouse.up();
  await motion.waitForSelector('.arch[data-step="4"] .sending[data-link="clearance"]');
  assert.equal(await motion.locator(".sending").count(), 2);
  await motion.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (href) => {
          window.copiedFlow = href;
        },
      },
    });
  });
  await motion.getByRole("button", { name: "Copy link", exact: true }).click();
  assert.equal(await motion.evaluate(() => window.copiedFlow), base + "work/drone-swarm?step=4#architecture");
  await motion.reload();
  await motion.waitForSelector('.arch[data-step="4"][data-playing=false] .in-transit', { state: "attached" });
  await motion.waitForTimeout(890);
  assert.equal(await timeline.inputValue(), "3350", "Shared step advanced on its own");
  await scan(motion, "Shared flow", ".arch");
  await timeline.press("End");
  await motion.getByRole("button", { name: "Replay flow" }).click();
  await motion.waitForSelector('.arch[data-step="1"][data-playing=true]');
  await motion.evaluate(() => document.querySelector("dialog").scrollTo({ top: 0, behavior: "instant" }));
  await motion.waitForSelector(".arch[data-playing=false]", { state: "attached" });
  await motion.close();

  // On a small screen the first line of the explanation can be below
  // the fold even with Play in sight. Wait for a scroll or an explicit tap.
  const pocket = await newPage({
    viewport: { width: 320, height: 675 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  await pocket.goto(base + "work/drone-swarm#architecture");
  const phoneSlider = pocket.locator(".flow-tools input");
  await phoneSlider.waitFor();
  await pocket.evaluate(() => document.fonts.ready);
  await pocket.waitForTimeout(950);
  assert.equal(await phoneSlider.inputValue(), "0", "Autoplay before the caption could be read");
  await pocket.getByRole("button", { name: "Play flow" }).tap();
  await pocket.waitForFunction(
    () =>
      document.querySelector(".arch").dataset.step === "1" &&
      document.querySelector('.flow-notes [aria-hidden="false"] p').getBoundingClientRect().bottom <=
        innerHeight,
  );
  await pocket.emulateMedia({ reducedMotion: "reduce" });
  await pocket.getByRole("button", { name: "Resume flow" }).waitFor();
  await pocket.getByRole("button", { name: "Next step" }).tap();
  assert.equal(await phoneSlider.inputValue(), "2000");
  await pocket.getByRole("button", { name: "Resume flow" }).tap();
  await pocket.waitForFunction(() => document.querySelector(".arch").dataset.step === "3");
  await pocket.getByRole("button", { name: "Pause flow" }).tap();
  await pocket.reload();
  await pocket.waitForSelector('.arch[data-step="3"][data-playing=false]');
  await scan(pocket, "Phone blueprint", ".arch");
  await pocket.close();
  console.log("Passed illustrated flows, branches, return paths, playback, scrubbing and shared steps.");

  const animated = await newPage({ reducedMotion: "no-preference" });
  await animated.goto(base + "?focus=robotics#top");
  await animated.waitForSelector("#top[data-phase=launch]");
  await animated.mouse.wheel(0, 365);
  await animated.waitForSelector("[data-open=true]");
  const notebookY = await animated.evaluate(() => scrollY);
  await animated.locator(".notebook > a").first().click();
  await animated.waitForSelector("dialog #challenge");
  await animated.goBack();
  await animated.waitForSelector("dialog", { state: "detached" });
  assert.equal(animated.url(), base + "?focus=robotics");
  assert.equal(await animated.evaluate(() => scrollY), notebookY);
  assert.equal(await animated.locator("#top").getAttribute("data-open"), "true");
  await animated.locator(".robot [data-view]").click();
  await animated.click('[aria-label="Replay intro"]');
  await animated.waitForSelector(".ignition");
  assert.equal(
    await animated.locator(".robot figcaption").evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  await animated.keyboard.press("Enter");
  await animated.waitForSelector("#top[data-phase=skip]");
  assert.equal(await animated.locator(".robot [data-view]").count(), 0);
  await animated.close();

  const phone = {
    viewport: { width: 390, height: 720 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
    reducedMotion: "no-preference",
  };
  const slowPhone = await newPage(phone);
  const recordedRequests = [];
  slowPhone.on("request", (request) => {
    if (request.url().includes("/images/wake/")) recordedRequests.push(request.url());
  });
  const assertRetina = async (canvas) => {
    assert.ok(
      await canvas.evaluate(
        (el) =>
          el.width >= el.clientWidth * devicePixelRatio - 1 &&
          el.height >= el.clientHeight * devicePixelRatio - 1,
      ),
      "Low-resolution phone close-up",
    );
  };
  await slowPhone.route(/\/assets\/probe-.*\.js$/, async (route) => {
    // The old 4.1s cutoff interrupted the camera move after a slow download.
    await new Promise((resolve) => setTimeout(resolve, 2300));
    await route.continue();
  });
  await slowPhone.goto(base + "#top");
  await slowPhone.waitForSelector(".ignition.running");
  await assertRetina(slowPhone.locator(".robot.ready canvas"));
  assert.ok(
    await slowPhone
      .locator(".first-light")
      .evaluate((c) => c.width >= c.clientWidth && c.height >= c.clientHeight - 1),
    "Dawn is being stretched",
  );
  assert.ok(
    await slowPhone
      .locator(".sky .valley")
      .first()
      .evaluate((c) => c.width >= c.clientWidth),
    "Missing phone landscape detail",
  );
  // A busy main thread used to advance the reveal timer while the robot
  // couldn't draw. Measure the next frame across a deliberate half-second gap.
  const jumped = await slowPhone.evaluate(async () => {
    const bar = document.querySelector(".film-line i");
    const progress = () => new DOMMatrix(getComputedStyle(bar).transform).a;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    while (progress() < 0.15) await frame();
    const before = progress();
    const until = performance.now() + 580;
    while (performance.now() < until) {
      /* emulate a blocked main thread */
    }
    await frame();
    await frame();
    return progress() - before;
  });
  assert.ok(jumped < 0.11, "A long frame skipped part of the wake-up");
  await slowPhone.waitForSelector("#top[data-phase=reveal]");
  await slowPhone.waitForSelector("#top[data-phase=launch]");
  assert.equal(await slowPhone.evaluate(() => scrollY), 0);
  await slowPhone.emulateMedia({ reducedMotion: "reduce" });
  await slowPhone.waitForSelector('#top[data-phase=skip] .robot[data-paused="true"]');
  await slowPhone.tap('[aria-label="Replay intro"]');
  await slowPhone.waitForSelector(".ignition.running");
  await slowPhone.tap(".ignition button");
  await slowPhone.waitForSelector('#top[data-phase=skip] .robot[data-paused="true"]');
  assert.deepEqual(recordedRequests, [], "Live renderer loaded fallback frames");
  await slowPhone.close();

  const fallback = await newPage(phone);
  const poses = new Set();
  fallback.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/images/wake/")) poses.add(url.pathname);
  });
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === "webgl2" ? null : get.call(this, type, ...rest);
    };
  });
  await fallback.goto(base);
  await fallback.waitForSelector(".ignition.running");
  await fallback.waitForSelector(".robot .film-actor");
  await assertRetina(fallback.locator(".film-actor"));
  const dark = await fallback.locator(".film-actor").screenshot();
  await fallback.waitForSelector("#top[data-phase=reveal]");
  assert.ok(!dark.equals(await fallback.locator(".film-actor").screenshot()), "Recorded shot didn't move");
  await fallback.waitForSelector("#top[data-phase=launch]");
  assert.equal(poses.size, filmFrames / 2);
  assert.ok(poses.has("/images/wake/pair-0.webp"));
  await fallback.tap(".robot.still button[aria-controls=notebook]");
  assert.equal(await fallback.locator(".robot [data-view]").count(), 0);
  await fallback.click(".notebook a");
  await fallback.waitForSelector("#challenge");
  await fallback.close();

  // When a forwarded project opens on a slow connection the static text,
  // email and PDF should survive until the diagram can take over.
  for (const blocked of [false, true]) {
    const delayed = await newPage({ viewport: { width: 390, height: 800 } });
    let resume;
    const waitForReader = new Promise((resolve) => {
      resume = resolve;
    });
    await delayed.route("**/CaseStudy-*.js", async (route) => {
      if (blocked) return route.abort();
      await waitForReader;
      return route.continue();
    });
    await delayed.goto(base + "work/ymau-delegate-training?step=2#architecture", { waitUntil: "commit" });
    const article = delayed.locator("#static-profile[data-project]");
    await article.waitFor();
    assert.ok((await article.innerText()).includes("Remove the overlap"));
    for (const href of [profile.resume, "mailto:" + profile.email]) {
      assert.ok(await article.locator(`header a[href="${href}"]`).isVisible());
    }
    assert.equal(await delayed.locator("dialog").count(), 0);
    resume();
    if (blocked) {
      await delayed.waitForLoadState("networkidle");
      assert.ok(await article.isVisible());
    } else {
      await delayed.waitForSelector("dialog[open] .arch");
      assert.equal(await delayed.innerText('.flow-notes [aria-hidden="false"] b'), "Remove the overlap");
      assert.equal(await article.count(), 0);
    }
    await delayed.close();
  }

  const plain = await newPage({ javaScriptEnabled: false });
  for (const item of projects) {
    await plain.goto(base + "work/" + item.slug + "/");
    assert.equal(await plain.innerText("h1"), item.title);
    assert.ok(await plain.locator("h1").isVisible());
    assert.ok(await plain.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await plain.locator("ol li").count(), item.blueprint.flow.length);
    assert.ok((await plain.innerText("body")).includes(item.blueprint.ownership));
  }
  assert.deepEqual(issues, []);
  console.log(
    "Passed search, direct links, intro, replay, reduced motion, WebGL fallback and HTML-only pages.",
  );
} finally {
  await browser.close();
  await server?.close();
}
