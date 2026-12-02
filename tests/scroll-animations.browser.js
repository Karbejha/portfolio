// Run with Playwright MCP browser_run_code_unsafe's filename argument.
// Navigate to the local app before running this check.
async (page) => {
  const origin = await page.evaluate(() => window.location.origin);
  const initialViewport = page.viewportSize();
  const progressSelector = ".portfolio-scroll-progress";
  const revealSelector = ".portfolio-scroll-reveal";
  const viewports = [
    { path: "/", width: 1280, height: 900, rtl: false, columns: 3 },
    { path: "/ar/", width: 1280, height: 900, rtl: true, columns: 3 },
    { path: "/tr/", width: 700, height: 900, rtl: false, columns: 2 },
    { path: "/ar/", width: 390, height: 844, rtl: true, columns: 1 },
  ];
  const results = [];

  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };

  const checkProgress = async (fraction) => {
    await page.evaluate((position) => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: maxScroll * position, behavior: "instant" });
    }, fraction);
    await page.waitForFunction(({ selector, position }) => {
      const transform = getComputedStyle(document.querySelector(selector)).transform;
      return transform !== "none" && Math.abs(new DOMMatrixReadOnly(transform).m11 - position) < 0.025;
    }, { selector: progressSelector, position: fraction });
  };

  const checkStaticReveal = async (path) => {
    const allStatic = await page.locator(revealSelector).evaluateAll((elements) =>
      elements.every((element) => {
        const style = getComputedStyle(element);
        return style.animationName === "none" && style.opacity === "1" && style.transform === "none";
      }),
    );
    assert(allStatic, `${path} displays its content without scroll animation`);
  };

  const sampleReveal = async (locator, fraction) => locator.evaluate(async (element, progress) => {
    // Use the layout position as the input, even while the element is projected in 3D.
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    const viewportHeight = document.documentElement.clientHeight;
    const range = Number(getComputedStyle(element).getPropertyValue("--reveal-fraction"));
    const entryDistance = Math.min(element.offsetHeight, viewportHeight) * range;
    window.scrollTo({ top: top - viewportHeight + entryDistance * progress, behavior: "instant" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const style = getComputedStyle(element);
    const matrix = style.transform === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(style.transform);
    return {
      opacity: Number(style.opacity),
      scale: matrix.m11 / matrix.m44,
      y: matrix.m42 / matrix.m44,
      z: matrix.m43,
      blur: parseFloat(style.filter.slice(5)) || 0,
      timeline: style.animationTimeline,
      playState: style.animationPlayState,
    };
  }, fraction);

  const checkScrub = async (locator, label, { view, depth = false, blur = false }) => {
    const early = await sampleReveal(locator, 0.25);
    const late = await sampleReveal(locator, 0.68);
    await page.waitForTimeout(240);
    const still = await sampleReveal(locator, 0.68);
    const reversed = await sampleReveal(locator, 0.25);
    const full = await sampleReveal(locator, 1.12);

    assert(view ? early.timeline && early.timeline !== "auto" : early.playState === "paused",
      `${label} uses a native timeline or a paused animation sampled from scroll`);
    assert(early.opacity > 0 && early.opacity < late.opacity && late.opacity < 1,
      `${label} reveals progressively with scroll distance`);
    assert(early.scale < late.scale && late.scale <= 1 && early.y > late.y && late.y > 0,
      `${label} grows and moves into place as scroll advances`);
    for (const property of ["opacity", "scale", "y", "z", "blur"]) {
      assert(Math.abs(still[property] - late[property]) < 0.015, `${label} holds ${property} while scrolling is paused`);
      assert(Math.abs(reversed[property] - early[property]) < 0.015, `${label} reverses ${property} at the same position`);
    }
    assert(full.opacity === 1 && full.scale === 1 && full.y === 0 && full.z === 0 && full.blur === 0,
      `${label} settles near the viewport edge`);
    assert(depth ? early.z < late.z && late.z < 0 : early.z === 0, `${label} uses appropriate depth for the viewport`);
    if (blur) assert(early.blur > late.blur && late.blur > 0, `${label} sharpens as scroll advances`);
  };

  const getOpacities = (items) => items.evaluateAll((elements) =>
    elements.map((element) => Number(getComputedStyle(element).opacity)));
  const approximately = (one, another) => Math.abs(one - another) < 0.02;

  const checkProjectRows = async (cards, columns, label) => {
    const first = await sampleReveal(cards.first(), 0.45);
    const starting = await getOpacities(cards);
    assert(first.opacity > 0.25 && first.opacity < 0.85, `${label} shows the first row mid-reveal`);
    assert(starting.slice(0, columns).every((opacity) => approximately(opacity, first.opacity)),
      `${label} reveals all ${columns} cards in the same row together`);
    assert(starting.slice(columns).every((opacity) => opacity <= 0.11),
      `${label} keeps the following rows in their starting state`);

    const second = await sampleReveal(cards.nth(columns), 0.45);
    const advanced = await getOpacities(cards);
    assert(advanced.slice(0, columns).every((opacity) => opacity === 1),
      `${label} settles the first row before the second can reveal`);
    assert(second.opacity > 0.25 && second.opacity < 0.85
      && advanced.slice(columns, columns * 2).every((opacity) => approximately(opacity, second.opacity)),
    `${label} reveals the second row together`);
    assert(advanced.slice(columns * 2).every((opacity) => opacity <= 0.11),
      `${label} keeps later rows in their starting state`);

    await sampleReveal(cards.first(), 0.45);
    const reversed = await getOpacities(cards);
    assert(reversed.every((opacity, index) => approximately(opacity, starting[index])),
      `${label} reverses the sequence when scrolling back`);
  };

  try {
    for (const { path, width, height, rtl, columns } of viewports) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(`${origin}${path}`);
      await page.locator("#projects-heading").waitFor({ state: "visible" });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));

      const progress = page.locator(progressSelector);
      const experienceCard = page.locator(`#experience article${revealSelector}`).first();
      const timeline = page.locator(".experience-timeline");
      assert(await experienceCard.count() === 1, `${path} animates experience cards`);
      const aboutImage = page.locator(`#about img${revealSelector}`);
      assert(await aboutImage.count() === 1, `${path} animates the About image`);
      const featuredHeading = page.locator(`[data-featured-projects] .project-story header ${revealSelector}`).first();
      assert(await featuredHeading.count() === 1, `${path} animates featured project headings`);
      const projectCards = page.locator(`#projects-list > li${revealSelector}:not([hidden])`);
      const projectCard = projectCards.first();
      assert(await projectCard.locator(revealSelector).count() === 0, `${path} animates the complete card as one unit`);
      assert(await page.locator("#hero").evaluate((hero) =>
        hero.getAnimations({ subtree: true }).every((animation) => animation.timeline !== document.timeline),
      ), `${path} keeps the hero free of timed entrances`);
      assert(await page.locator(`#contact form > ${revealSelector}`).count() === 5, `${path} staggers the form controls`);

      const support = await page.evaluate(() => ({
        scroll: CSS.supports("animation-timeline", "scroll(root block)"),
        view: CSS.supports("animation-timeline", "view(block)")
          && CSS.supports("animation-range", "entry 0% entry 50%"),
        depth: matchMedia("(min-width: 64rem) and (pointer: fine)").matches,
      }));

      if (support.scroll) {
        assert(await progress.getAttribute("aria-hidden") === "true", `${path} excludes decorative progress from accessibility APIs`);
        const anchoredCorrectly = await progress.evaluate((element, isRtl) => {
          const style = getComputedStyle(element);
          const [originX] = style.transformOrigin.split(" ");
          return style.position === "fixed" && style.top === "0px"
            && Math.abs(parseFloat(originX) - (isRtl ? element.offsetWidth : 0)) < 1;
        }, rtl);
        assert(anchoredCorrectly, `${path} anchors progress to the appropriate edge`);

        await checkProgress(0);
        await checkProgress(0.45);
        await checkProgress(1);
        await checkProgress(0.2);
      } else {
        assert(await progress.isHidden(), `${path} hides unsupported progress animation`);
      }

      if (!support.view) {
        // Wait for the unsupported-browser enhancement to hydrate and sample the offscreen rows.
        await page.locator("#projects-list > li[data-scroll-reveal]:not([hidden])").first().waitFor({ state: "attached" });
      }
      await checkScrub(experienceCard, `${path} experience card`, support);
      await sampleReveal(experienceCard, 0.5);

      if (support.view) {
        const partialTimeline = await timeline.evaluate((element) => {
          const transform = getComputedStyle(element, "::after").transform;
          const matrix = new DOMMatrixReadOnly(transform);
          return Math.min(matrix.a, matrix.d);
        });
        assert(partialTimeline > 0 && partialTimeline < 1, `${path} links experience progress to scroll`);

      }
      const experienceRows = await getOpacities(page.locator("#experience article"));
      assert(width >= 768 ? approximately(experienceRows[0], experienceRows[1]) : experienceRows[1] <= 0.11,
        `${path} sequences the experience cards by their layout rows`);

      await checkScrub(aboutImage, `${path} About image`, { ...support, blur: support.depth });
      await checkScrub(page.locator("#projects-heading"), `${path} Projects heading`, { view: support.view });
      await checkScrub(projectCard, `${path} project card`, support);
      await checkProjectRows(projectCards, columns, `${path} at ${width}px`);
      const skills = page.locator(`#skills-panel ${revealSelector}`);
      await checkScrub(skills.first(), `${path} skill group`, { view: support.view });
      await sampleReveal(skills.nth(1), 0.5);
      const [firstSkill, secondSkill] = await getOpacities(skills);
      assert(firstSkill === 1 && secondSkill < 1, `${path} reveals the skill groups sequentially`);

      await page.evaluate(async () => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      });
      const [footerOpacity] = await getOpacities(page.locator(`footer ${revealSelector}`));
      assert(footerOpacity === 1, `${path} settles footer content at the end of the page`);

      await page.emulateMedia({ reducedMotion: "reduce" });
      assert(await progress.isHidden(), `${path} hides the progress line with reduced motion`);
      await checkStaticReveal(path);
      assert(await page.locator("#hero").evaluate((hero) => hero.getAnimations({ subtree: true }).length === 0),
        `${path} disables hero scroll motion with reduced motion`);
      assert(await timeline.evaluate((element) => getComputedStyle(element, "::after").content === "none"),
        `${path} keeps the timeline rail static with reduced motion`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path} has no horizontal overflow`);
      results.push({ path, width, columns, support, passed: true });
    }

    const browser = page.context().browser();
    if (browser) {
      const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
      try {
        await context.route("**/*", (route) => {
          const url = new URL(route.request().url());
          const imageSource = url.pathname === "/_next/image" ? url.searchParams.get("url") : null;
          const isLocal = url.origin === origin && (!imageSource || new URL(imageSource, origin).origin === origin);
          return isLocal ? route.continue() : route.abort();
        });
        const staticPage = await context.newPage();
        for (const { path } of viewports) {
          await staticPage.goto(`${origin}${path}#projects`, { waitUntil: "domcontentloaded" });
          await staticPage.locator("#hero h1").waitFor({ state: "visible" });
          assert(await staticPage.locator(".project-story-step").count() === 4,
            `${path} includes every story chapter without JavaScript`);
          await staticPage.waitForFunction(() => {
            const top = document.getElementById("projects").getBoundingClientRect().top;
            return top >= 0 && top < innerHeight / 3 && scrollY > 0;
          });
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await page.emulateMedia({ reducedMotion: null });
    if (initialViewport) await page.setViewportSize(initialViewport);
  }

  return results;
}
