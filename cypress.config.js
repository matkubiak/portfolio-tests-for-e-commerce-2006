const { defineConfig } = require('cypress');

/**
 * Cypress Configuration for Amazing Shop E2E Test Suite
 * ===================================================
 *
 * Architecture Decision:
 * - baseUrl is set to amazing-shop.com to avoid repeating it in every cy.visit() call.
 * - defaultCommandTimeout is raised to 10s because amazing-shop.com is a heavy SPA
 *   with dynamic content loading; the default 4s causes flaky failures.
 * - pageLoadTimeout is set to 30s for the same reason.
 * - chromeWebSecurity is disabled to prevent cross-origin errors when Amazing Shop
 *   redirects through auth subdomains or CDN origins.
 * - Video is disabled for local development speed; enable in CI pipelines.
 * - retries are configured differently for CI vs local to balance speed and reliability.
 * - viewportWidth/Height simulate a standard desktop resolution.
 */
module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://www.amazing-shop.com',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',

    // Timeouts tuned for a large production website
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    requestTimeout: 10000,
    responseTimeout: 15000,

    // Viewport simulates a standard 1920x1080 desktop monitor
    viewportWidth: 1440,
    viewportHeight: 900,

    // Disable chromeWebSecurity to handle Amazing Shop's cross-origin redirects
    chromeWebSecurity: false,

    // Disable video recording for faster local runs; enable in CI
    video: false,
    screenshotOnRunFailure: true,

    // Retry configuration: more retries in CI, fewer locally
    retries: {
      runMode: 2,    // CI pipelines: retry failed tests twice
      openMode: 0,   // Local dev: no retries to surface real failures fast
    },

    setupNodeEvents(on, config) {
      // Node event listeners for plugins
      // Future: add cypress-mochawesome-reporter, code coverage, etc.
      on('task', {
        /**
         * Custom task to log messages to the terminal.
         * Useful for debugging in headless/CI mode where console.log
         * from the browser context is not visible.
         */
        log(message) {
          console.log(`  [TASK LOG] ${message}`);
          return null;
        },
      });

      return config;
    },
  },
});
