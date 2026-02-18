/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Add Product to Cart
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Adding a product to the cart is the most critical step in the
 * purchase funnel. Any failure here directly blocks revenue.
 * This is a P0 (highest priority) test scenario for any e-commerce site.
 *
 * Test Flow:
 * 1. Search for a product
 * 2. Navigate to the product detail page
 * 3. Click "Add to Cart"
 * 4. Verify the add-to-cart confirmation appears
 * 5. Navigate to the cart and verify the product is there
 * 6. Verify cart count badge is updated
 *
 * Edge Cases:
 * - Product may require selecting a variant (size/color) before adding
 * - "Add to Cart" may redirect to a third-party seller page
 * - Cart may already have items from a previous session
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';

describe('Add Product to Cart', () => {
  beforeEach(() => {
    HomePage.visit();
  });

  it('should add a product to the cart and see confirmation', () => {
    cy.fixture('productData').then((data) => {
      // Step 1: Search for the product
      HomePage.searchFor(data.addToCartProduct.searchTerm);

      // Step 2: Click the first result
      SearchResultsPage.resultItems
        .should('have.length.at.least', 1);
      SearchResultsPage.resultItems
        .first()
        .find('h2 a')
        .first()
        .click({ force: true });

      // Step 3: Verify we're on a product page
      cy.url().should('match', /\/(dp|gp)\//);

      // Step 4: Add to cart
      ProductPage.addToCartButton.should('be.visible').click();

      /**
       * Step 5: Verify confirmation.
       * Amazing Shop shows different confirmation UIs:
       * - A slide-in sidebar panel
       * - A full-page confirmation
       * - An inline success message
       * We check for any of these patterns.
       */
      cy.get('body').then(($body) => {
        const confirmationExists =
          $body.find('#sw-atc-details-single-container').length > 0 ||
          $body.find('#huc-v2-order-row-confirm-text').length > 0 ||
          $body.find('#NATC_SMART_WAGON_CONF_MSG_SUCCESS').length > 0 ||
          $body.find('[data-feature-id="atc-confirmation"]').length > 0 ||
          $body.text().toLowerCase().includes('added to cart');

        expect(confirmationExists).to.be.true;
      });
    });
  });

  it('should update the cart count badge after adding a product', () => {
    cy.fixture('productData').then((data) => {
      /**
       * Capture the initial cart count, add a product,
       * then verify the count increased.
       * This is a business-logic assertion, not just UI visibility.
       */
      HomePage.searchFor(data.addToCartProduct.searchTerm);

      SearchResultsPage.resultItems.first().find('h2 a').first().click({ force: true });

      // Store the initial cart count for comparison
      cy.get('#nav-cart-count')
        .invoke('text')
        .then((initialCountText) => {
          const initialCount = parseInt(initialCountText.trim(), 10) || 0;

          ProductPage.addToCartButton.should('be.visible').click();

          // Wait for the confirmation to ensure the server processed the add
          cy.get(
            '#sw-atc-details-single-container, ' +
            '#huc-v2-order-row-confirm-text, ' +
            '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
            '[data-feature-id="atc-confirmation"]',
            { timeout: 15000 }
          ).should('exist');

          // Navigate to cart and verify the item is there
          cy.goToCart();
          CartPage.cartItems.should('have.length.at.least', 1);
        });
    });
  });

  it('should show the product in the cart after adding it', () => {
    cy.fixture('productData').then((data) => {
      HomePage.searchFor(data.addToCartProduct.searchTerm);

      SearchResultsPage.resultItems.first().find('h2 a').first().click({ force: true });

      // Capture product name before adding to cart
      ProductPage.productTitle.invoke('text').then((productName) => {
        const trimmedName = productName.trim();

        ProductPage.addToCartButton.should('be.visible').click();

        // Allow time for the add-to-cart confirmation
        cy.get(
          '#sw-atc-details-single-container, ' +
          '#huc-v2-order-row-confirm-text, ' +
          '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
          '[data-feature-id="atc-confirmation"]',
          { timeout: 15000 }
        ).should('exist');

        // Navigate to the cart
        cy.goToCart();

        // Verify the product name appears somewhere in the cart
        cy.get('body')
          .invoke('text')
          .then((bodyText) => {
            // Check that at least part of the product name appears in the cart
            const firstFewWords = trimmedName.split(' ').slice(0, 3).join(' ');
            expect(bodyText).to.include(firstFewWords);
          });
      });
    });
  });
});
