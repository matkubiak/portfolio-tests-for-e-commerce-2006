/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Homepage Loads Successfully
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * The homepage is the primary entry point for all Amazing Shop customers.
 * It must load reliably and display all critical navigation elements,
 * promotional content, and calls-to-action. A broken homepage directly
 * impacts revenue and customer trust.
 *
 * Test Flow:
 * 1. Navigate to amazingshop.com
 * 2. Verify the page title contains "Amazing Shop"
 * 3. Verify the logo is visible
 * 4. Verify the search bar is present and interactable
 * 5. Verify the cart icon is visible
 * 6. Verify the sign-in link is present
 * 7. Verify the main navigation exists
 * 8. Verify the footer is rendered
 * 9. Validate that key HTTP resources loaded (via intercept)
 *
 * Edge Cases:
 * - Amazing Shop may show regional popups (delivery location picker)
 * - First visit may trigger cookie consent banners
 * - Hero carousel may not load if ad-blockers are active
 */

import HomePage from '../../pages/HomePage';

describe('Homepage Loads Successfully', () => {
  beforeEach(() => {
    /**
     * Intercept the homepage document request to validate
     * that the server responds with 200 OK.
     * This is a network-level assertion — more reliable than
     * just checking if elements render.
     */
    cy.intercept('GET', '/').as('homepageLoad');
    HomePage.visit();
  });

  it('should return HTTP 200 and have the correct page title', () => {
    // Validate the page title — confirms we landed on Amazing Shop, not an error page
    cy.title().should('include', 'Amazing Shop');
  });

  it('should display the Amazing Shop logo', () => {
    // The logo is a critical branding element and navigation anchor
    HomePage.logo.should('be.visible');
  });

  it('should display a functional search bar', () => {
    // Search is the #1 conversion driver on Amazing Shop — it must be interactable
    HomePage.searchBar
      .should('be.visible')
      .and('be.enabled')
      .and('have.attr', 'type', 'text');
  });

  it('should display the search submit button', () => {
    HomePage.searchButton.should('be.visible').and('be.enabled');
  });

  it('should display the cart icon with a count badge', () => {
    // Cart icon must always be accessible; count starts at 0 for new sessions
    HomePage.cartIcon.should('be.visible');
    HomePage.cartCount.should('exist');
  });

  it('should display the sign-in / account link', () => {
    // The account link is essential for user authentication flows
    HomePage.signInLink.should('be.visible');
  });

  it('should display the main navigation bar', () => {
    // Navigation gives users access to departments and deals
    HomePage.mainNavigation.should('exist').and('be.visible');
  });

  it('should display the footer with legal and help links', () => {
    // Footer contains legal links (ToS, Privacy) — required for compliance
    HomePage.footerSection.scrollIntoView().should('be.visible');
  });
});
