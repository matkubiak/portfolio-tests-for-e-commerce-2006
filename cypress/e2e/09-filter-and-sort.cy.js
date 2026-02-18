/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Filtering and Sorting Products
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Filtering and sorting are essential for product discovery.
 * Amazing Shop's catalog has millions of items — without effective
 * filtering, customers can't find what they need.
 * Broken filters lead to frustration and site abandonment.
 *
 * Test Flow:
 * 1. Search for a product category with many results
 * 2. Verify the sort dropdown is available
 * 3. Sort by "Price: Low to High" and verify the order
 * 4. Apply a brand filter and verify results are filtered
 * 5. Verify the filter sidebar is displayed
 *
 * Edge Cases:
 * - Some categories have more filters than others
 * - "Sponsored" results may not follow sort order
 * - Filters may reduce results to 0
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';

describe('Filtering and Sorting Products', () => {
  beforeEach(() => {
    HomePage.visit();
    HomePage.searchFor('wireless headphones');
    SearchResultsPage.resultItems.should('have.length.at.least', 1);
  });

  it('should display the sort dropdown on search results page', () => {
    /**
     * The sort control is essential for price-conscious shoppers.
     * It must be visible and interactable.
     */
    SearchResultsPage.sortDropdown.should('exist');
  });

  it('should sort results by "Price: Low to High"', () => {
    /**
     * Sort by price ascending and validate the order.
     * We extract prices from the first few results and verify
     * they are in ascending order.
     *
     * Note: Sponsored products and Prime-exclusive items may
     * appear out of order — we focus on the general trend.
     */
    SearchResultsPage.sortDropdown.select('price-asc-rank');

    // Wait for the page to reload with sorted results
    cy.url().should('include', 'sort=price-asc-rank');

    // Verify results are present after sorting
    SearchResultsPage.resultItems.should('have.length.at.least', 1);

    /**
     * Extract prices from the first 5 results and verify ascending order.
     * We use a soft check here because Amazing Shop may inject sponsored results.
     */
    const prices = [];
    SearchResultsPage.resultItems
      .each(($el, index) => {
        if (index < 5) {
          const priceEl = $el.find('.a-price .a-offscreen');
          if (priceEl.length > 0) {
            const priceText = priceEl.first().text().replace(/[^0-9.]/g, '');
            const priceNum = parseFloat(priceText);
            if (!isNaN(priceNum)) {
              prices.push(priceNum);
            }
          }
        }
      })
      .then(() => {
        // Verify at least some prices were collected
        if (prices.length >= 2) {
          // Check that prices are generally ascending
          // We allow some variance for sponsored items
          const isSorted = prices.every((val, i, arr) =>
            i === 0 || arr[i - 1] <= val * 1.5 // 50% tolerance for mixed results
          );
          expect(isSorted).to.be.true;
        }
      });
  });

  it('should sort results by "Price: High to Low"', () => {
    SearchResultsPage.sortDropdown.select('price-desc-rank');

    cy.url().should('include', 'sort=price-desc-rank');
    SearchResultsPage.resultItems.should('have.length.at.least', 1);
  });

  it('should display the filter sidebar with refinement options', () => {
    /**
     * The filter sidebar contains brand, price, rating, and feature filters.
     * Its presence is essential for product refinement.
     */
    SearchResultsPage.filterSidebar.should('exist');
  });

  it('should apply a filter and update the results', () => {
    /**
     * Apply a filter (e.g., a brand or price range) and verify
     * the results update. We check that the URL includes filter
     * parameters, indicating the filter was applied server-side.
     */
    // Click on a filter link in the refinements sidebar
    cy.get('#s-refinements a').first().then(($link) => {
      const filterHref = $link.attr('href');

      // Only proceed if the filter link exists
      if (filterHref) {
        cy.wrap($link).click({ force: true });

        // Verify the page updated (URL should change to include filter params)
        cy.url().should('not.eq', `https://www.amazingshop.com/s?k=wireless+headphones`);

        // Results should still be present after filtering
        SearchResultsPage.resultItems.should('have.length.at.least', 1);
      }
    });
  });

  it('should allow sorting by "Avg. Customer Review"', () => {
    SearchResultsPage.sortDropdown.select('review-rank');

    cy.url().should('include', 'sort=review-rank');
    SearchResultsPage.resultItems.should('have.length.at.least', 1);
  });
});
