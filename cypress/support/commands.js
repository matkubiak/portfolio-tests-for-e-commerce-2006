/**
 * Custom Cypress Commands
 * =======================
 *
 * Architecture Decision:
 * Custom commands abstract repetitive test actions into reusable functions.
 * They are registered globally via Cypress.Commands.add() and become available
 * on the `cy` object throughout all test files.
 *
 * Naming Convention:
 * Commands are named with camelCase and prefixed semantically:
 * - search*   → search-related actions
 * - add*      → cart/wishlist additions
 * - assert*   → assertion helpers
 * - intercept* → network intercept helpers
 *
 * Why Custom Commands over Helper Functions?
 * 1. Commands are chainable and integrate with Cypress's retry-ability.
 * 2. They appear in the Cypress Command Log for better debugging.
 * 3. They follow the Cypress ecosystem convention, making the project
 *    immediately readable by other QA engineers.
 */

// ─────────────────────────────────────────────────────────────
// SEARCH COMMANDS
// ─────────────────────────────────────────────────────────────

/**
 * Perform a search from any page by targeting the global search bar.
 * @param {string} term - The search query.
 *
 * Usage: cy.searchFor('wireless headphones')
 */
Cypress.Commands.add('searchFor', (term) => {
  cy.get('#twotabsearchtextbox').clear().type(term);
  cy.get('#nav-search-submit-button').click();
});

/**
 * Perform a search and wait for the search results API response.
 * Uses cy.intercept() to validate that the network request completes
 * before proceeding — eliminates the need for arbitrary waits.
 *
 * @param {string} term - The search query.
 *
 * Usage: cy.searchForAndWait('laptop')
 */
Cypress.Commands.add('searchForAndWait', (term) => {
  // Intercept Amazing Shop's search request (HTML page load with search params)
  cy.intercept('GET', '**/s?k=*').as('searchRequest');
  cy.get('#twotabsearchtextbox').clear().type(term);
  cy.get('#nav-search-submit-button').click();
  cy.wait('@searchRequest');
});

// ─────────────────────────────────────────────────────────────
// CART COMMANDS
// ─────────────────────────────────────────────────────────────

/**
 * Add the current product to cart and verify the confirmation.
 * Handles the most common Amazing Shop "Add to Cart" flow.
 *
 * Usage: cy.addCurrentProductToCart()
 */
Cypress.Commands.add('addCurrentProductToCart', () => {
  cy.get('#add-to-cart-button').click();
  // Wait for confirmation — Amazing Shop may show a sidebar or a full-page confirmation
  cy.get(
    '#sw-atc-details-single-container, ' +
    '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
    '#huc-v2-order-row-confirm-text, ' +
    '[data-feature-id="atc-confirmation"]',
    { timeout: 15000 }
  ).should('exist');
});

/**
 * Navigate to the shopping cart.
 * Uses the nav cart icon, which is present on every Amazing Shop page.
 *
 * Usage: cy.goToCart()
 */
Cypress.Commands.add('goToCart', () => {
  cy.get('#nav-cart').click();
  cy.url().should('include', 'cart');
});

// ─────────────────────────────────────────────────────────────
// ASSERTION COMMANDS
// ─────────────────────────────────────────────────────────────

/**
 * Assert that the page title contains a specific string.
 * Useful for verifying navigation to the correct page.
 *
 * @param {string} expectedTitle - Partial text expected in <title>.
 *
 * Usage: cy.assertPageTitle('Amazing Shop')
 */
Cypress.Commands.add('assertPageTitle', (expectedTitle) => {
  cy.title().should('include', expectedTitle);
});

/**
 * Assert that the URL contains a specific path or query parameter.
 * @param {string} expectedPath - Partial URL string.
 *
 * Usage: cy.assertUrlContains('/dp/')
 */
Cypress.Commands.add('assertUrlContains', (expectedPath) => {
  cy.url().should('include', expectedPath);
});

/**
 * Assert that the cart count badge shows a specific number.
 * @param {string|number} expectedCount - Expected number displayed.
 *
 * Usage: cy.assertCartCount('1')
 */
Cypress.Commands.add('assertCartCount', (expectedCount) => {
  cy.get('#nav-cart-count')
    .should('be.visible')
    .and('contain.text', expectedCount.toString());
});

// ─────────────────────────────────────────────────────────────
// INTERCEPT COMMANDS
// ─────────────────────────────────────────────────────────────

/**
 * Set up a network intercept for search API calls.
 * This allows tests to wait for search results without arbitrary delays.
 *
 * @param {string} alias - The alias to assign (without @).
 *
 * Usage: cy.interceptSearchAPI('searchCall')
 *        cy.wait('@searchCall')
 */
Cypress.Commands.add('interceptSearchAPI', (alias = 'searchAPI') => {
  cy.intercept('GET', '**/s?k=*').as(alias);
  cy.intercept('GET', '**/s/ref=*').as(`${alias}Ref`);
});

/**
 * Set up a network intercept for Add-to-Cart API calls.
 * Amazing Shop sends a POST request when adding items to cart.
 *
 * @param {string} alias - The alias to assign (without @).
 *
 * Usage: cy.interceptAddToCart('addCart')
 */
Cypress.Commands.add('interceptAddToCart', (alias = 'addToCartAPI') => {
  cy.intercept('POST', '**/cart/add-to-cart/**').as(alias);
  cy.intercept('POST', '**/gp/product/handle-buy-box/**').as(`${alias}BuyBox`);
});

// ─────────────────────────────────────────────────────────────
// UTILITY COMMANDS
// ─────────────────────────────────────────────────────────────

/**
 * Dismiss any popups, modals, or overlays that Amazing Shop may show.
 * Amazing Shop frequently displays location pickers, cookie banners,
 * and promotional modals that block test interactions.
 *
 * Usage: cy.dismissPopups()
 */
Cypress.Commands.add('dismissPopups', () => {
  cy.get('body').then(($body) => {
    // Dismiss location/delivery popup
    const dismissSelectors = [
      '#nav-global-location-popover-link',
      '.glow-toaster-button-dismiss',
      '#sp-cc-accept',
      '.a-modal-close',
    ];

    dismissSelectors.forEach((selector) => {
      if ($body.find(selector).length > 0) {
        cy.get(selector).first().click({ force: true });
      }
    });
  });
});

/**
 * Set the viewport to a predefined device type.
 * Encapsulates common viewport sizes for responsive testing.
 *
 * @param {'desktop'|'tablet'|'mobile'} device - The device type.
 *
 * Usage: cy.setDevice('mobile')
 */
Cypress.Commands.add('setDevice', (device) => {
  const viewports = {
    desktop: [1440, 900],
    tablet: [768, 1024],
    mobile: [375, 812],
  };

  const [width, height] = viewports[device] || viewports.desktop;
  cy.viewport(width, height);
});
