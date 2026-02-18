/**
 * SearchResultsPage Page Object
 * =============================
 *
 * Encapsulates all interactions with Amazing Shop's search results page.
 *
 * Selector Strategy:
 * Amazing Shop's search results use data-component-type attributes for result items,
 * which are more stable than class-based selectors. We leverage these
 * alongside ARIA labels and semantic HTML elements.
 */
class SearchResultsPage {
  // ──────────────────────────────────────────────
  // Selectors
  // ──────────────────────────────────────────────

  get resultItems() {
    return cy.get('[data-component-type="s-search-result"]');
  }

  get resultTitles() {
    return cy.get('[data-component-type="s-search-result"] h2 a span');
  }

  get resultPrices() {
    return cy.get('.a-price .a-offscreen');
  }

  get noResultsMessage() {
    // Amazing Shop shows different no-results layouts; capture the most common patterns
    return cy.get(
      '.s-no-outline .a-section, ' +
      '[data-component-type="s-no-result"], ' +
      '.s-main-slot .a-text-center'
    );
  }

  get searchResultsCount() {
    return cy.get('.s-breadcrumb .a-text-bold, [data-component-type="s-result-info-bar"]');
  }

  get sortDropdown() {
    return cy.get('#s-result-sort-select, [aria-label="Sort by:"]');
  }

  get filterSidebar() {
    return cy.get('#s-refinements, .s-navigation');
  }

  get brandFilters() {
    return cy.get('#s-refinements .a-section .a-checkbox-label, #brandsRefinements .a-checkbox-label');
  }

  get priceRangeFilters() {
    return cy.get('#priceRefinements a, #low-price, #high-price');
  }

  get paginationNext() {
    return cy.get('.s-pagination-next');
  }

  get paginationItems() {
    return cy.get('.s-pagination-item');
  }

  get sponsoredBadge() {
    return cy.get('.puis-sponsored-label-text, .s-label-popover-default');
  }

  // ──────────────────────────────────────────────
  // Actions
  // ──────────────────────────────────────────────

  /**
   * Click on a search result by its index (0-based).
   * Scrolls to the element first to ensure it's in view.
   */
  clickResultByIndex(index) {
    this.resultItems.eq(index).scrollIntoView().find('h2 a').first().click();
    return this;
  }

  /**
   * Sort results by a given option value.
   * Common values: 'relevanceblender', 'price-asc-rank', 'price-desc-rank',
   *                'review-rank', 'date-desc-rank'
   */
  sortBy(optionValue) {
    this.sortDropdown.select(optionValue);
    return this;
  }

  /**
   * Apply a brand filter by clicking a checkbox label.
   * @param {string} brandName - Partial or full brand name text.
   */
  filterByBrand(brandName) {
    cy.get('#s-refinements').contains(brandName).click();
    return this;
  }

  /**
   * Verify that search results contain a specific term.
   * Uses a case-insensitive regex match against result titles.
   * @param {string} term - Expected term in result titles.
   */
  verifyResultsContainTerm(term) {
    const regex = new RegExp(term, 'i');
    this.resultTitles.first().invoke('text').should('match', regex);
    return this;
  }

  /**
   * Get the count of visible search results on the current page.
   */
  getResultCount() {
    return this.resultItems.its('length');
  }

  /**
   * Navigate to the next page of results.
   */
  goToNextPage() {
    this.paginationNext.click();
    return this;
  }
}

export default new SearchResultsPage();
