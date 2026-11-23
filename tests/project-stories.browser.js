// Run with Playwright MCP browser_run_code_unsafe's filename argument.
// Navigate to the local app before running this check.
async (page) => {
  const origin = await page.evaluate(() => window.location.origin);
  const initialViewport = page.viewportSize();
  const featured = page.locator("[data-featured-projects]");
  const stories = featured.locator(".project-story");
  const paths = ["/", "/ar/", "/tr/"];
  const slugs = ["mpais", "ea400"];
  const results = [];

  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };

  const checkContent = async (path) => {
    assert(await stories.count() === slugs.length, `${path} shows both case studies`);
    for (const [index, slug] of slugs.entries()) {
      const story = stories.nth(index);
      const slides = story.locator(".project-story-slide");
      const frames = slides.locator(".project-story-frame");
      const detailLink = story.locator(`a[href='${path}projects/${slug}/']`);
      assert(await detailLink.isVisible(), `${path}${slug} has a localized case-study link`);
      assert(await slides.count() === 2, `${path}${slug} shows two story slides`);
      assert(await slides.locator(".project-story-step").count() === 2, `${path}${slug} pairs the screenshots with their story steps`);
      assert(await frames.count() === 2, `${path}${slug} has two screenshots`);
      const hasDescriptiveImages = await frames.locator("img").evaluateAll((images, projectSlug) =>
        images.length === 2 && images.every((image) => {
          const url = new URL(image.src);
          const source = url.searchParams.get("url") ?? url.pathname;
          return url.origin === location.origin
            && source.startsWith(`/images/projects/${projectSlug}/`)
            && image.alt.trim().length > 0;
        }),
      slug);
      assert(hasDescriptiveImages, `${path}${slug} provides descriptive local screenshots`);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
      `${path} fits the viewport without horizontal overflow`);
  };

  const checkStaticStories = async (label) => {
    const staticStories = await stories.locator(".project-story-stage").evaluateAll((stages) =>
      stages.length === 2 && stages.every((stage) => {
        const track = stage.querySelector(".project-story-track");
        const slides = [...track.querySelectorAll(".project-story-slide")];
        const [first, second] = slides.map((slide) => slide.getBoundingClientRect());
        const trackStyle = getComputedStyle(track);
        return slides.length === 2 && getComputedStyle(stage).position !== "sticky"
          && trackStyle.animationName === "none" && trackStyle.transform === "none"
          && slides.every((slide) =>
            [".project-story-frame", ".project-story-step"].every((selector) => {
              const element = slide.querySelector(selector);
              return element?.getBoundingClientRect().height > 0 && getComputedStyle(element).opacity === "1";
            }),
          )
          && first.height > 0 && second.height > 0
          && (first.bottom <= second.top + 1 || first.right <= second.left + 1 || second.right <= first.left + 1);
      }),
    );
    assert(staticStories, `${label} lays out both slides as normal content`);
  };

  const scrollToStoryProgress = (story, fraction, stickyTop) =>
    story.evaluate((element, { progress, inset }) => {
      const { top, height } = element.getBoundingClientRect();
      const stage = element.querySelector(".project-story-stage");
      const pinDistance = height - stage.getBoundingClientRect().height;
      window.scrollTo({ top: scrollY + top - inset + pinDistance * progress, behavior: "instant" });
    }, { progress: fraction, inset: stickyTop });

  const checkSlidePositions = async (index, fraction) => {
    const positions = await page.waitForFunction(({ index, fraction }) => {
      const story = document.querySelectorAll("[data-featured-projects] .project-story")[index];
      const stage = story.querySelector(".project-story-stage");
      const viewport = stage.querySelector(".project-story-viewport").getBoundingClientRect();
      const slides = [...stage.querySelectorAll(".project-story-slide")];
      const slideOffsets = slides.map((slide) => (slide.getBoundingClientRect().left - viewport.left) / viewport.width);
      const expected = [-fraction, 1 - fraction];
      if (!slideOffsets.every((offset, index) => Math.abs(offset - expected[index]) < 0.02)) return null;

      return {
        slideOffsets,
        stageTop: stage.getBoundingClientRect().top,
        firstImageX: slides[0].querySelector(".project-story-frame").getBoundingClientRect().left,
        firstCaptionX: slides[0].querySelector(".project-story-step").getBoundingClientRect().left,
        opaque: slides.every((slide) =>
          [slide, slide.querySelector(".project-story-frame")].every((element) => getComputedStyle(element).opacity === "1"),
        ),
      };
    }, { index, fraction }, { timeout: 5_000 });
    return positions.jsonValue();
  };

  const checkEnhancedStories = async (path) => {
    for (const [index, slug] of slugs.entries()) {
      const story = stories.nth(index);
      const stage = story.locator(".project-story-stage");
      const viewport = stage.locator(".project-story-viewport");
      const stickyTop = await stage.evaluate((element) => {
        const style = getComputedStyle(element);
        return style.position === "sticky" ? parseFloat(style.insetBlockStart) : null;
      });
      assert(Number.isFinite(stickyTop), `${path}${slug} pins the stage below the navigation`);
      assert(await viewport.evaluate((element) => getComputedStyle(element).overflowX === "clip"),
        `${path}${slug} clips slides outside the stage`);

      await scrollToStoryProgress(story, 0, stickyTop);
      await checkSlidePositions(index, 0);
      await page.waitForFunction((index) => {
        const slides = document.querySelectorAll(".project-story")[index]
          .querySelectorAll(".project-story-slide img");
        return [...slides].every((image) => image.complete && image.naturalWidth > 0);
      }, index, { timeout: 8_000 });
      await scrollToStoryProgress(story, 0.25, stickyTop);
      const early = await checkSlidePositions(index, 0.25);
      await scrollToStoryProgress(story, 0.7, stickyTop);
      const late = await checkSlidePositions(index, 0.7);

      assert([early, late].every(({ stageTop }) => Math.abs(stageTop - stickyTop) < 2),
        `${path}${slug} holds the full stage steady while scrolling through the story`);
      assert(early.opaque && late.opaque && late.firstImageX < early.firstImageX && late.firstCaptionX < early.firstCaptionX,
        `${path}${slug} moves the opaque image and caption together from right to left`);

      await scrollToStoryProgress(story, 1, stickyTop);
      await checkSlidePositions(index, 1);
      await scrollToStoryProgress(story, 0.25, stickyTop);
      const reversed = await checkSlidePositions(index, 0.25);
      assert(Math.abs(reversed.slideOffsets[0] - early.slideOffsets[0]) < 0.01,
        `${path}${slug} reverses the slides when scrolling back up`);

      await scrollToStoryProgress(story, 1.15, stickyTop);
      await checkSlidePositions(index, 1);
      assert(await stage.evaluate((element, inset) => element.getBoundingClientRect().top < inset - 2, stickyTop),
        `${path}${slug} releases the stage at the end of the story`);
    }
  };

  try {
    for (const path of paths) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(`${origin}${path}`);
      await featured.waitFor({ state: "visible" });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await checkContent(path);

      const supportsStoryMotion = await page.evaluate(() =>
        CSS.supports("view-timeline-name", "--project-story")
        && CSS.supports("view-timeline-inset", "6.5rem calc(100% - 6.5rem - 1px)")
        && CSS.supports("animation-timeline", "--project-story")
        && CSS.supports("animation-range", "contain 0px contain 16rem"));
      if (supportsStoryMotion) {
        await checkEnhancedStories(path);
      } else {
        await checkStaticStories(`${path} without scroll timeline support`);
      }

      await page.setViewportSize({ width: 1280, height: 650 });
      await checkStaticStories(`${path} on a short viewport`);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await checkStaticStories(`${path} with reduced motion`);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await checkContent(path);
      await checkStaticStories(`${path} on mobile`);
      const browse = featured.locator("a[href='#all-projects']");
      await browse.press("Enter");
      await page.waitForURL(`${origin}${path}#all-projects`);
      assert(await page.locator("#all-projects").evaluate((element) => {
        const { top } = element.getBoundingClientRect();
        return top >= 0 && top < innerHeight;
      }), `${path} lets keyboard users jump to the full project list`);

      results.push({ path, supportsStoryMotion, passed: true });
    }
  } finally {
    await page.emulateMedia({ reducedMotion: null });
    if (initialViewport) await page.setViewportSize(initialViewport);
  }

  return results;
}
