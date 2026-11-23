// Run with Playwright MCP browser_run_code_unsafe's filename argument.
// Navigate to the local app before running this check.
async (page) => {
  const origin = await page.evaluate(() => window.location.origin);
  const initialViewport = page.viewportSize();
  const context = page.context();
  const browserName = context.browser()?.browserType().name() ?? await page.evaluate(() => {
    if (/Chrom(?:e|ium)\//.test(navigator.userAgent)) return "chromium";
    if (navigator.userAgent.includes("Firefox/")) return "firefox";
    return null;
  });
  const isChromium = browserName === "chromium";
  const routes = [
    { path: "/", width: 1280 },
    { path: "/ar/", width: 390 },
    { path: "/tr/", width: 1280 },
  ];
  const results = [];

  const waitForLayout = () => page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });

  const waitForInteractivity = async () => {
    // The load event can fire before Next.js has attached the navigation handlers.
    const selector = 'nav button[aria-haspopup="menu"]';
    await page.waitForFunction((selector) => {
      const toggle = Array.from(document.querySelectorAll(selector))
        .find((button) => button.getClientRects().length > 0);
      if (!toggle) return false;
      const wasOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.click();
      return wasOpen;
    }, selector, { polling: 100, timeout: 10_000 });
  };

  const openPage = async (url) => {
    await page.goto("about:blank");
    await page.goto(url);
    await waitForInteractivity();
    await waitForLayout();
  };

  const checkAnchor = async (hash) => {
    try {
      await page.waitForFunction((hash) => {
        const top = document.getElementById(hash.slice(1))?.getBoundingClientRect().top;
        return location.hash === hash && top >= 0 && top <= window.innerHeight / 3;
      }, hash, { timeout: 5_000 });
    } catch (error) {
      const offset = await page.evaluate((hash) =>
        document.getElementById(hash.slice(1))?.getBoundingClientRect().top,
      hash);
      throw new Error(`${hash} opened at viewport offset ${offset} on ${page.url()}`, { cause: error });
    }
  };

  const hardReload = async () => {
    const session = await context.newCDPSession(page);
    try {
      await Promise.all([
        page.waitForEvent("load"),
        session.send("Page.reload", { ignoreCache: true }),
      ]);
    } finally {
      await session.detach();
    }
  };

  const checkReload = async (section, hash, bypassCache = false) => {
    const target = page.locator(section);
    const position = () => target.evaluate((element) => ({
      scrollTop: window.scrollY,
      offset: Math.round(element.getBoundingClientRect().top),
    }));

    await target.evaluate((element) => {
      window.scrollBy({ top: element.getBoundingClientRect().top + 80, behavior: "instant" });
    });
    await waitForLayout();
    const before = await position();
    const url = page.url();

    if (bypassCache) {
      await hardReload();
    } else {
      await Promise.all([
        page.waitForEvent("load"),
        page.evaluate(() => window.location.reload()),
      ]);
    }
    await waitForInteractivity();
    await waitForLayout();
    try {
      await page.waitForFunction(({ scrollTop, hash }) =>
        Math.abs(window.scrollY - scrollTop) <= 3 && location.hash === hash,
      { scrollTop: before.scrollTop, hash }, { timeout: 5_000 });
    } catch (error) {
      const after = await position();
      const mode = bypassCache ? "Hard reload" : "Reload";
      throw new Error(
        `${mode} on ${url} moved ${section} from scrollY ${before.scrollTop} (offset ${before.offset}) to ${after.scrollTop} (offset ${after.offset}). Current URL is ${page.url()}.`,
        { cause: error },
      );
    }
  };

  try {
    for (const { path, width } of routes) {
      await page.setViewportSize({ width, height: 900 });
      // WebKit can resolve a fresh fragment before the streamed dev page is laid out.
      if (isChromium || browserName === "firefox") {
        await openPage(`${origin}${path}#projects`);
        await checkAnchor("#projects");
      }

      await openPage(`${origin}${path}`);
      await checkReload("#experience", "");

      const menuToggle = page.locator('nav button[aria-controls="mobile-menu"]');
      if (await menuToggle.isVisible()) await menuToggle.click();
      await page.locator('nav a[href="#projects"]:visible').click();
      await checkAnchor("#projects");
      await checkReload("#about", "#projects");
      if (isChromium) await checkReload("#contact", "#projects", true);

      await page.locator('a[href="#all-projects"]').click();
      await checkAnchor("#all-projects");
      await checkReload("#about", "#all-projects");
      results.push({ path, width, passed: true, hardReloadChecked: isChromium });
    }
  } finally {
    if (initialViewport) await page.setViewportSize(initialViewport);
  }

  return results;
}
