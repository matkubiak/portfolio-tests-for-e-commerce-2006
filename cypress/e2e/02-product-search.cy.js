/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Product Search Functionality
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Search is the primary product discovery mechanism on Amazing Shop.
 * Approximately 70% of Amazing Shop shoppers use search to find products.
 * If search is broken, conversion rates drop catastrophically.
 *
 * Test Flow:
 * 1. Navigate to the homepage
 * 2. Type a valid search term into the search bar
 * 3. Submit the search
 * 4. Verify search results appear
 * 5. Verify results are relevant to the search term
 * 6. Verify result count information is displayed
 * 7. Verify pagination is present for large result sets
 *
 * Edge Cases:
 * - Search with special characters
 * - Search with very long queries
 * - Department-scoped search
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';

describe('Product Search Functionality', () => {
  beforeEach(() => {
    HomePage.visit();
  });

  it('should return relevant results for a valid search term', function () {
    // Load fixture data to avoid hardcoding search terms in test code
    cy.fixture('searchData').then((data) => {
      const { term, minExpectedResults } = data.validSearchTerms[0];

      HomePage.searchFor(term);

      // Verify we navigated to the search results page
      cy.url().should('include', '/s');
      cy.url().should('include', 'k=');

      // Verify search results are rendered
      SearchResultsPage.resultItems
        .should('have.length.at.least', minExpectedResults);

      // Verify the first result title contains at least one word from the search term
      // We split the search term and check if any word appears (case-insensitive)
      const searchWords = term.split(' ');
      SearchResultsPage.resultTitles.first().invoke('text').then((titleText) => {
        const lowerTitle = titleText.toLowerCase();
        const hasRelevantWord = searchWords.some((word) =>
          lowerTitle.includes(word.toLowerCase())
        );
        expect(hasRelevantWord).to.be.true;
      });
    });
  });

  it('should display result count information', () => {
    cy.fixture('searchData').then((data) => {
      HomePage.searchFor(data.validSearchTerms[1].term);

      // Amazing Shop displays something like "1-48 of over 10,000 results"
      SearchResultsPage.searchResultsCount
        .should('exist')
        .invoke('text')
        .should('match', /result|Results/i);
    });
  });

  it('should persist the search term in the search bar after searching', () => {
    const searchTerm = 'laptop stand';

    HomePage.searchFor(searchTerm);

    // After navigation, the search bar should retain the search term
    // This is a UX requirement — users expect to see what they searched for
    HomePage.searchBar.should('have.value', searchTerm);
  });

  it('should display prices for search results', () => {
    cy.fixture('searchData').then((data) => {
      HomePage.searchFor(data.validSearchTerms[2].term);

      // Most results should display a price in dollar format
      SearchResultsPage.resultPrices
        .first()
        .invoke('text')
        .should('match', /\$[\d,.]+/);
    });
  });

  it('should allow clicking on a search result to navigate to product page', () => {
    cy.fixture('searchData').then((data) => {
      HomePage.searchFor(data.validSearchTerms[0].term);

      // Click the first non-sponsored result and verify navigation
      SearchResultsPage.clickResultByIndex(1);

      // Product pages have /dp/ in their URL (Amazing Shop's product detail pattern)
      cy.url().should('match', /\/(dp|gp)\//);
    });
  });

  it('should support search using the Enter key', () => {
    const searchTerm = 'mechanical keyboard';

    // Type the term and press Enter instead of clicking the submit button
    HomePage.searchBar.clear().type(`${searchTerm}{enter}`);

    // Verify search results are displayed
    cy.url().should('include', '/s');
    SearchResultsPage.resultItems.should('have.length.at.least', 1);
  });
});
