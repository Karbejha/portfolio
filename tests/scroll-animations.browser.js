// Run with Playwright MCP browser_run_code_unsafe's filename argument.
// Navigate to the local app before running this check.
async (page) => {
  const origin = await page.evaluate(() => window.location.origin);
  const initialViewport = page.viewportSize();
  const progressSelector = ".portfolio-scroll-progress";
  const revealSelector = ".portfolio-scroll-reveal";
  const viewports = [
    { path: "/", width: 1280, height: 900, rtl: false },
    { path: "/ar/", width: 390, height: 844, rtl: true },
    { path: "/tr/", width: 1280, height: 900, rtl: false },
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
        return style.animationName === "none" && style.opacity === "1";
      }),
    );
    assert(allStatic, `${path} displays its content without scroll animation`);
  };

  try {
    for (const { path, width, height, rtl } of viewports) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(`${origin}${path}`);
      await page.locator("#projects-heading").waitFor({ state: "visible" });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));

      const progress = page.locator(progressSelector);
      const experienceCard = page.locator(`#experience article${revealSelector}`).first();
      assert(await experienceCard.count() === 1, `${path} animates experience cards`);
      assert(await page.locator(`#about img${revealSelector}`).count() === 1, `${path} animates the About image`);
      const featuredHeading = page.locator(`[data-featured-projects] .project-story header${revealSelector}`).first();
      assert(await featuredHeading.count() === 1, `${path} animates featured project headings`);
      const projectCard = page.locator("#projects-list > li:not([hidden])").first();
      assert(await projectCard.locator(revealSelector).count() === 1, `${path} animates project media`);
      assert(await projectCard.evaluate((card) => getComputedStyle(card).opacity === "1"), `${path} keeps project card content visible from the start`);

      const support = await page.evaluate(() => ({
        scroll: CSS.supports("animation-timeline", "scroll(root block)"),
        view: CSS.supports("animation-timeline", "view(block)")
          && CSS.supports("animation-range", "entry 0% entry 35%"),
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

      if (support.view) {
        await experienceCard.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          const entryDistance = Math.min(bounds.height, window.innerHeight);
          window.scrollBy({ top: bounds.top - window.innerHeight + entryDistance * 0.15, behavior: "instant" });
        });
        await page.waitForFunction((selector) => {
          const opacity = Number(getComputedStyle(document.querySelector(selector)).opacity);
          return opacity > 0.82 && opacity < 1;
        }, `#experience article${revealSelector}`);
        await experienceCard.scrollIntoViewIfNeeded();
        await page.waitForFunction((selector) =>
          getComputedStyle(document.querySelector(selector)).opacity === "1",
        `#experience article${revealSelector}`);
      } else {
        await checkStaticReveal(path);
      }

      await page.emulateMedia({ reducedMotion: "reduce" });
      assert(await progress.isHidden(), `${path} hides the progress line with reduced motion`);
      await checkStaticReveal(path);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path} has no horizontal overflow`);
      results.push({ path, width, support, passed: true });
    }
  } finally {
    await page.emulateMedia({ reducedMotion: null });
    if (initialViewport) await page.setViewportSize(initialViewport);
  }

  return results;
}
