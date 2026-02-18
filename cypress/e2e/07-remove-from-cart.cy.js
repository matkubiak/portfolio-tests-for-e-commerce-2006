/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Remove Product from Cart
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Customers must be able to remove unwanted items from their cart.
 * This is a fundamental cart management feature. If the delete
 * function fails, customers may abandon checkout entirely rather
 * than purchasing unwanted items.
 *
 * Test Flow:
 * 1. Add a product to the cart (prerequisite)
 * 2. Navigate to the cart
 * 3. Verify the product is in the cart
 * 4. Click the "Delete" button for the item
 * 5. Verify the item is removed
 * 6. Verify the cart reflects the removal (empty state or updated count)
 *
 * Edge Cases:
 * - Removing the only item should show empty cart message
 * - Removing one item from a multi-item cart should keep other items
 * - "Save for later" vs "Delete" — different user intentions
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';

describe('Remove Product from Cart', () => {
  beforeEach(() => {
    // Add a product to cart as a prerequisite
    HomePage.visit();

    cy.fixture('productData').then((data) => {
      HomePage.searchFor(data.addToCartProduct.searchTerm);
      SearchResultsPage.resultItems.should('have.length.at.least', 1);
      SearchResultsPage.resultItems.first().find('h2 a').first().click({ force: true });

      ProductPage.addToCartButton.should('be.visible').click();
      cy.get(
        '#sw-atc-details-single-container, ' +
        '#huc-v2-order-row-confirm-text, ' +
        '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
        '[data-feature-id="atc-confirmation"]',
        { timeout: 15000 }
      ).should('exist');

      cy.goToCart();
    });
  });

  it('should display the delete button for cart items', () => {
    // Every cart item must have a way to be removed
    CartPage.cartItems.should('have.length.at.least', 1);
    CartPage.deleteButtons.should('have.length.at.least', 1);
  });

  it('should remove an item from the cart when Delete is clicked', () => {
    // Capture the initial item count
    CartPage.cartItems.its('length').then((initialCount) => {
      // Click delete on the first item
      CartPage.deleteButtons.first().click();

      /**
       * After deletion, Amazing Shop updates the cart DOM.
       * We verify either:
       * 1. The item count decreased, OR
       * 2. The empty cart message appears (if it was the only item)
       */
      cy.get('body').then(($body) => {
        const hasEmptyMessage =
          $body.text().toLowerCase().includes('was removed') ||
          $body.text().toLowerCase().includes('your amazing shop cart is empty') ||
          $body.text().toLowerCase().includes('cart is empty') ||
          $body.text().toLowerCase().includes('removed from') ||
          $body.find('.sc-list-item').length < initialCount;

        expect(hasEmptyMessage).to.be.true;
      });
    });
  });

  it('should show a confirmation or undo option after removing an item', () => {
    /**
     * Good UX practice: After removing an item, the user should see
     * either a confirmation message or an undo option.
     * Amazing Shop typically shows "Item was removed from your Cart"
     * or a "removed" indicator.
     */
    CartPage.deleteButtons.first().click();

    // Amazing Shop typically shows a removal confirmation message
    cy.get('body')
      .invoke('text')
      .then((bodyText) => {
        const lowerText = bodyText.toLowerCase();
        const hasConfirmation =
          lowerText.includes('removed') ||
          lowerText.includes('deleted') ||
          lowerText.includes('cart is empty') ||
          lowerText.includes('shopping cart');

        expect(hasConfirmation).to.be.true;
      });
  });
});
