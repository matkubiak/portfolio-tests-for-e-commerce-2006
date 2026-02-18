/**
 * Global Support File — e2e.js
 * ============================
 *
 * This file is automatically loaded before every spec file.
 * It's the ideal place for:
 * - Importing custom commands
 * - Setting up global before/after hooks
 * - Configuring global exception handling
 * - Adding third-party plugin imports
 *
 * Architecture Decision:
 * We keep this file lean and focused on imports/config.
 * Actual command implementations live in commands.js (or split
 * into multiple command files for larger projects).
 */

// Import custom commands
import './commands';

// ─────────────────────────────────────────────────────────────
// GLOBAL EXCEPTION HANDLING
// ─────────────────────────────────────────────────────────────

/**
 * Prevent Cypress from failing tests due to uncaught exceptions
 * from the application under test (AUT).
 *
 * Amazing-Shop.com throws various JS errors from ad trackers, analytics,
 * and third-party scripts that are unrelated to our test assertions.
 * Without this handler, these would cause false test failures.
 *
 * In a real project, you'd log these errors for monitoring instead
 * of silently swallowing them.
 */
Cypress.on('uncaught:exception', (err, runnable) => {
  // Log the error for debugging visibility
  console.warn(`[Uncaught Exception] ${err.message}`);

  // Return false to prevent Cypress from failing the test
  // This is necessary for testing production sites with third-party scripts
  return false;
});

// ─────────────────────────────────────────────────────────────
// GLOBAL BEFORE EACH HOOK
// ─────────────────────────────────────────────────────────────

/**
 * Global beforeEach hook that runs before every single test.
 *
 * We keep this minimal — only actions that EVERY test needs.
 * Test-specific setup belongs in the spec file's own beforeEach.
 */
beforeEach(() => {
  // Clear cookies and local storage for test isolation.
  // Each test should start with a clean state.
  cy.clearCookies();
  cy.clearLocalStorage();
});
