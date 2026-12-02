Run `npm.cmd run lint` for ESLint, `npx.cmd tsc --noEmit` for TypeScript, and `npm.cmd run build` for a production build.

For the project reveal regression checks, start `npm.cmd run dev`, navigate to the local app with Playwright MCP, then call `browser_run_code_unsafe` with the absolute path to `tests/projects-pagination.browser.js` as `filename`.

The browser checks cover all three languages at desktop and mobile widths, initial counts, keyboard activation and focus, the final partial batch, project order, category resets, small categories, and horizontal overflow. Mobile runs with reduced motion enabled. Expected totals reflect the current 11-project collection; update them when the content changes.

For scroll animations, use the same Playwright MCP command with the absolute path to `tests/scroll-animations.browser.js`. It checks one-, two-, and three-column project grids, synchrony within a row, and separation between rows. It also checks grouped reveals across the page, pause and reversal, the scroll-position fallback, reduced motion, and direct Projects links with JavaScript disabled.

Use `tests/project-stories.browser.js` with the same command to check the featured case studies in all three languages. It verifies stage pinning and release, reversible image masks and caption handoffs, lazy loading, repeated case-study navigation, compact and landscape layouts, reduced motion, and keyboard access to the full project list.

Use `tests/reload-scroll.browser.js` with the same command to verify that reloads preserve the current scroll position and that in-page links work in all three languages. Chromium and Firefox also check fresh Projects links. Chromium checks a hard reload that bypasses the cache.
