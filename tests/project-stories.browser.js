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
      assert(await frames.locator("img").evaluateAll((images) => images.every((image) => image.loading === "lazy")),
        `${path}${slug} keeps story screenshots lazy`);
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

  const checkCaseStudyNavigation = async (path) => {
    await page.goto(`${origin}${path}#projects`);
    for (const [index, slug] of slugs.entries()) {
      await stories.nth(index).locator("header a").click();
      await page.waitForURL(`${origin}${path}projects/${slug}/`);
      await page.locator("#project-detail-heading").waitFor();
      await page.locator(`nav a[href='${path}#projects']:visible`).click();
      await page.waitForURL(`${origin}${path}#projects`);
    }
  };

  const scrollToStoryProgress = (story, fraction, stickyTop) =>
    story.evaluate((element, { progress, inset }) => {
      const { top, height } = element.getBoundingClientRect();
      const stage = element.querySelector(".project-story-stage");
      const pinDistance = height - stage.getBoundingClientRect().height;
      window.scrollTo({ top: scrollY + top - inset + pinDistance * progress, behavior: "instant" });
    }, { progress: fraction, inset: stickyTop });

  const readStage = async (index, fraction) => {
    const state = await page.waitForFunction(({ index, fraction }) => {
      const story = document.querySelectorAll("[data-featured-projects] .project-story")[index];
      const stage = story.querySelector(".project-story-stage");
      const rail = stage.querySelector(".project-story-progress");
      const fill = new DOMMatrixReadOnly(getComputedStyle(rail).transform).a;
      if (Math.abs(fill - fraction) > 0.012) return null;

      const [firstFrame, nextFrame] = stage.querySelectorAll(".project-story-frame");
      const captions = [...stage.querySelectorAll(".project-story-step")];
      const nextImage = getComputedStyle(nextFrame);
      return {
        stageTop: stage.getBoundingClientRect().top,
        captionOpacity: captions.map((caption) => Number(getComputedStyle(caption).opacity)),
        imageOpacity: Number(nextImage.opacity),
        imageMask: nextImage.clipPath,
        imageInReadingOrder: (firstFrame.getBoundingClientRect().left < captions[0].getBoundingClientRect().left)
          === (getComputedStyle(story).direction === "ltr"),
      };
    }, { index, fraction }, { timeout: 5_000 });
    return state.jsonValue();
  };

  const checkEnhancedStories = async (path) => {
    for (const [index, slug] of slugs.entries()) {
      const story = stories.nth(index);
      const stage = story.locator(".project-story-stage");
      const stickyTop = await stage.evaluate((element) => {
        const style = getComputedStyle(element);
        return style.position === "sticky" ? parseFloat(style.insetBlockStart) : null;
      });
      assert(Number.isFinite(stickyTop), `${path}${slug} pins the stage below the navigation`);

      await scrollToStoryProgress(story, 0, stickyTop);
      const start = await readStage(index, 0);
      assert(start.captionOpacity[0] === 1 && start.captionOpacity[1] === 0 && start.imageInReadingOrder,
        `${path}${slug} starts with the first chapter in the correct reading order`);
      await page.waitForFunction((index) => {
        const slides = document.querySelectorAll(".project-story")[index]
          .querySelectorAll(".project-story-slide img");
        return [...slides].every((image) => image.complete && image.naturalWidth > 0);
      }, index, { timeout: 8_000 });
      await scrollToStoryProgress(story, 0.34, stickyTop);
      const early = await readStage(index, 0.34);
      await scrollToStoryProgress(story, 0.66, stickyTop);
      const late = await readStage(index, 0.66);
      assert([early, late].every(({ stageTop }) => Math.abs(stageTop - stickyTop) < 2),
        `${path}${slug} holds the stage steady throughout the handoff`);
      assert(early.captionOpacity[0] > 0 && early.captionOpacity[0] < 1 && early.captionOpacity[1] === 0
        && late.captionOpacity[0] === 0 && late.captionOpacity[1] > 0 && late.captionOpacity[1] < 1
        && early.imageOpacity < late.imageOpacity && late.imageOpacity < 1
        && early.imageMask !== "none" && early.imageMask !== late.imageMask,
      `${path}${slug} coordinates the incoming mask with a readable caption handoff`);

      await scrollToStoryProgress(story, 1, stickyTop);
      const end = await readStage(index, 1);
      assert(end.captionOpacity[0] === 0 && end.captionOpacity[1] === 1 && end.imageOpacity === 1,
        `${path}${slug} settles on the final chapter`);
      await scrollToStoryProgress(story, 0.34, stickyTop);
      const reversed = await readStage(index, 0.34);
      assert(Math.abs(reversed.captionOpacity[0] - early.captionOpacity[0]) < 0.02
        && Math.abs(reversed.imageOpacity - early.imageOpacity) < 0.02,
      `${path}${slug} reverses the handoff at the same scroll position`);

      await scrollToStoryProgress(story, 1.15, stickyTop);
      await readStage(index, 1);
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
      await checkCaseStudyNavigation(path);

      await page.setViewportSize({ width: 1280, height: 650 });
      await checkStaticStories(`${path} on a short viewport`);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await checkStaticStories(`${path} with reduced motion`);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await checkContent(path);
      await checkStaticStories(`${path} on mobile`);
      await page.setViewportSize({ width: 844, height: 390 });
      await checkStaticStories(`${path} in landscape`);
      await page.setViewportSize({ width: 390, height: 844 });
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
