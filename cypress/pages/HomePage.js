/**
 * HomePage Page Object
 * ====================
 *
 * Architecture Decision:
 * We use the Page Object Model (POM) to encapsulate page-specific selectors
 * and actions. This keeps our test files clean and focused on WHAT is being
 * tested, while the POM handles HOW to interact with the page.
 *
 * Selector Strategy:
 * Amazing Shop uses dynamically generated class names that change frequently.
 * We prefer data-* attributes, IDs, and ARIA roles over brittle CSS classes.
 * Where those aren't available, we use semantic selectors (nav, form, input[type])
 * that are less likely to break across deployments.
 */
class HomePage {
  // ──────────────────────────────────────────────
  // Selectors — centralized for easy maintenance
  // ──────────────────────────────────────────────

  get logo() {
    return cy.get('#nav-logo-sprites, [aria-label="Amazing Shop"]');
  }

  get searchBar() {
    return cy.get('#twotabsearchtextbox');
  }

  get searchButton() {
    return cy.get('#nav-search-submit-button');
  }

  get searchDropdown() {
    return cy.get('#searchDropdownBox');
  }

  get cartIcon() {
    return cy.get('#nav-cart');
  }

  get cartCount() {
    return cy.get('#nav-cart-count');
  }

  get signInLink() {
    return cy.get('#nav-link-accountList');
  }

  get mainNavigation() {
    return cy.get('#nav-main');
  }

  get heroCarousel() {
    // Amazing Shop's hero banner area — multiple possible selectors
    return cy.get('.a-carousel, [data-a-carousel-options], #desktop-banner, #gw-desktop-herotator');
  }

  get categoryCards() {
    return cy.get('[data-testid="grid-card"], .a-cardui, .fst-desktop-card-wrapper');
  }

  get footerSection() {
    return cy.get('#navFooter');
  }

  // ──────────────────────────────────────────────
  // Actions — reusable page interactions
  // ──────────────────────────────────────────────

  /**
   * Visit the Amazing Shop homepage.
   * We don't pass the full URL because baseUrl is already configured.
   */
  visit() {
    cy.visit('/');
    return this;
  }

  /**
   * Perform a product search using the search bar.
   * @param {string} term - The search query to type.
   */
  searchFor(term) {
    this.searchBar.clear().type(term);
    this.searchButton.click();
    return this;
  }

  /**
   * Select a department from the search dropdown before searching.
   * @param {string} department - The visible text of the department option.
   */
  selectDepartment(department) {
    this.searchDropdown.select(department);
    return this;
  }

  /**
   * Navigate to the cart page via the cart icon.
   */
  goToCart() {
    this.cartIcon.click();
    return this;
  }

  /**
   * Hover over the Sign In area to trigger the dropdown.
   * Amazing Shop shows account options on hover — we use trigger('mouseover')
   * because .hover() is not natively supported in Cypress.
   */
  hoverSignIn() {
    this.signInLink.trigger('mouseover');
    return this;
  }

  /**
   * Navigate to the sign-in page.
   */
  goToSignIn() {
    this.signInLink.click();
    return this;
  }
}

export default new HomePage();
