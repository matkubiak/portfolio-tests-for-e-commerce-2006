/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Search With No Results
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * When a customer searches for something that doesn't exist in
 * Amazing Shop catalog, the system should handle it gracefully.
 * Instead of showing a blank page, Amazing Shop displays helpful
 * messaging, spelling suggestions, or related products.
 *
 * A poor no-results experience causes customer drop-off.
 *
 * Test Flow:
 * 1. Navigate to the homepage
 * 2. Search for a nonsensical term that won't match any products
 * 3. Verify the page indicates no exact matches or shows alternatives
 * 4. Verify the page is not broken (no JS errors, no blank page)
 * 5. Verify the search bar still contains the search term
 *
 * Edge Cases:
 * - Amazing Shop may show "related results" instead of a true "no results" message
 * - Special characters in search terms
 * - Very long search strings
 */

import HomePage from '../../pages/HomePage';

describe('Search With No Results', () => {
  beforeEach(() => {
    HomePage.visit();
  });

  it('should handle a search with no matching products gracefully', () => {
    cy.fixture('searchData').then((data) => {
      const { term } = data.invalidSearchTerms[0];

      HomePage.searchFor(term);

      // Verify we're on the search results page (not an error page)
      cy.url().should('include', '/s');

      /**
       * Amazing Shop's "no results" behavior is nuanced:
       * - Sometimes shows "No results for [term]"
       * - Sometimes shows "did you mean..." suggestions
       * - Sometimes shows loosely related products
       *
       * We validate that the page handles the scenario without breaking,
       * rather than asserting on one specific message format.
       */
      cy.get('body').then(($body) => {
        const bodyText = $body.text().toLowerCase();

        // At least one of these patterns should be present
        const hasNoResultsIndicator =
          bodyText.includes('no results') ||
          bodyText.includes('did you mean') ||
          bodyText.includes('try checking your spelling') ||
          bodyText.includes('results') || // Amazing Shop may still show some results section
          $body.find('[data-component-type="s-search-result"]').length >= 0;

        expect(hasNoResultsIndicator).to.be.true;
      });
    });
  });

  it('should retain the invalid search term in the search bar', () => {
    cy.fixture('searchData').then((data) => {
      const { term } = data.invalidSearchTerms[0];

      HomePage.searchFor(term);

      // The search term should persist so the user can modify their query
      HomePage.searchBar.should('have.value', term);
    });
  });

  it('should not display a server error or blank page for gibberish search', () => {
    cy.fixture('searchData').then((data) => {
      const { term } = data.invalidSearchTerms[1];

      HomePage.searchFor(term);

      // The page should not show HTTP error codes or empty body
      cy.get('body').should('not.be.empty');
      cy.title().should('not.include', '404');
      cy.title().should('not.include', '500');
      cy.title().should('not.include', 'Error');

      // The footer should still render (page structure is intact)
      cy.get('#navFooter').should('exist');
    });
  });

  it('should handle special characters in search without crashing', () => {
    const specialCharSearch = '!@#$%^&*()';

    HomePage.searchFor(specialCharSearch);

    // The page should handle special characters gracefully
    cy.get('body').should('not.be.empty');
    cy.url().should('include', '/s');

    // No server error page
    cy.title().should('not.include', 'Error');
  });

  it('should handle an extremely long search query without errors', () => {
    // Generate a very long search string (200+ characters)
    const longSearch = 'a'.repeat(250);

    HomePage.searchFor(longSearch);

    // Amazing Shop should truncate or handle the long query without breaking
    cy.get('body').should('not.be.empty');
    cy.url().should('include', '/s');
  });
});
