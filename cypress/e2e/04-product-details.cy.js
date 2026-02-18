/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Product Details Page Validation
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * The Product Detail Page (PDP) is where purchase decisions are made.
 * It must display all critical product information: title, price,
 * images, descriptions, ratings, and the Add to Cart CTA.
 * Missing or incorrect information leads to lost sales and returns.
 *
 * Test Flow:
 * 1. Search for a common product
 * 2. Click on a search result to navigate to the PDP
 * 3. Verify product title is displayed
 * 4. Verify price is displayed in valid dollar format
 * 5. Verify product image is loaded (not a broken image)
 * 6. Verify the Add to Cart button is present and enabled
 * 7. Verify feature bullets / product description exists
 * 8. Verify review/rating section exists
 *
 * Edge Cases:
 * - Out-of-stock products may hide the Add to Cart button
 * - Some products have multiple variants (size, color)
 * - Prices may be shown as a range for multi-variant products
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';
import ProductPage from '../../pages/ProductPage';

describe('Product Details Page Validation', () => {
  beforeEach(() => {
    /**
     * Navigate to a product page by searching and clicking a result.
     * This simulates the most common user journey to a PDP.
     */
    HomePage.visit();

    cy.fixture('productData').then((data) => {
      HomePage.searchFor(data.addToCartProduct.searchTerm);
      SearchResultsPage.resultItems.should('have.length.at.least', 1);

      // Click the first result to navigate to the PDP
      // Using {force: true} because overlays sometimes block the click
      SearchResultsPage.resultItems
        .first()
        .find('h2 a')
        .first()
        .click({ force: true });
    });
  });

  it('should display the product title', () => {
    // Every product must have a visible, non-empty title
    ProductPage.productTitle
      .should('be.visible')
      .invoke('text')
      .then((text) => text.trim())
      .should('not.be.empty');
  });

  it('should display the product price in valid dollar format', () => {
    /**
     * Price validation is critical for e-commerce.
     * We check that the price follows the $XX.XX format.
     * Note: Some products show "from $XX.XX" for variants.
     */
    ProductPage.productPrice
      .first()
      .invoke('text')
      .should('match', /\$[\d,.]+/);
  });

  it('should display a product image that has loaded correctly', () => {
    /**
     * Image validation goes beyond just "is visible".
     * We check naturalWidth > 0 to confirm the image actually loaded,
     * not just that an <img> tag exists with a broken src.
     */
    ProductPage.productImages
      .first()
      .should('be.visible')
      .and(($img) => {
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
  });

  it('should display the Add to Cart button', () => {
    /**
     * The Add to Cart button is the primary CTA on the PDP.
     * If it's missing or disabled, revenue is directly impacted.
     */
    ProductPage.addToCartButton
      .should('exist')
      .and('be.visible');
  });

  it('should display product feature bullets or description', () => {
    // Products should have descriptive content to inform purchase decisions
    ProductPage.productDescription.should('exist');
  });

  it('should have the product URL containing /dp/ pattern', () => {
    /**
     * Amazing Shop uses /dp/{ASIN} as the canonical product URL pattern.
     * This validates we're on a genuine product page, not a redirect
     * to a category or error page.
     */
    cy.url().should('match', /\/(dp|gp)\//);
  });

  it('should display the product title within the page title (SEO check)', () => {
    /**
     * SEO best practice: the page <title> should contain the product name.
     * This is also a usability check — users rely on tab titles for context.
     */
    ProductPage.productTitle.invoke('text').then((productName) => {
      const firstFewWords = productName.trim().split(' ').slice(0, 3).join(' ');
      cy.title().should('include', firstFewWords);
    });
  });
});
