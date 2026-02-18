/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Update Quantity in Cart
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Customers frequently change the quantity of items in their cart.
 * This feature directly impacts order value (AOV) and must work
 * correctly. When the quantity changes, the subtotal must update
 * to reflect the new total.
 *
 * Test Flow:
 * 1. Add a product to the cart (prerequisite)
 * 2. Navigate to the cart
 * 3. Verify the initial quantity is 1
 * 4. Update the quantity to 2
 * 5. Verify the cart subtotal changes accordingly
 *
 * Edge Cases:
 * - Quantity dropdown vs. text input (Amazing Shop uses a custom dropdown)
 * - Max quantity limits (typically 30 for most items)
 * - Items with quantity restrictions (e.g., limited availability)
 */

import HomePage from '../../pages/HomePage';
import SearchResultsPage from '../../pages/SearchResultsPage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';

describe('Update Quantity in Cart', () => {
  /**
   * Prerequisite: Add a product to the cart before each test.
   * This ensures each test starts with a known cart state.
   *
   * Architecture Decision: We put the "add to cart" flow in beforeEach
   * rather than using API calls because:
   * 1. Amazing Shop's cart API requires authentication tokens
   * 2. We're testing the full user journey, not just the cart page
   * 3. This approach validates the end-to-end flow works
   */
  beforeEach(() => {
    HomePage.visit();

    cy.fixture('productData').then((data) => {
      HomePage.searchFor(data.quantityUpdateProduct.searchTerm);
      SearchResultsPage.resultItems.should('have.length.at.least', 1);
      SearchResultsPage.resultItems.first().find('h2 a').first().click({ force: true });

      // Add to cart and wait for confirmation
      ProductPage.addToCartButton.should('be.visible').click();
      cy.get(
        '#sw-atc-details-single-container, ' +
        '#huc-v2-order-row-confirm-text, ' +
        '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
        '[data-feature-id="atc-confirmation"]',
        { timeout: 15000 }
      ).should('exist');

      // Navigate to cart
      cy.goToCart();
    });
  });

  it('should display the cart with the added product', () => {
    // Verify the cart page loaded and has at least one item
    CartPage.cartItems.should('have.length.at.least', 1);
    CartPage.cartSubtotal.should('exist');
  });

  it('should update the quantity and reflect the change in the cart', () => {
    /**
     * Amazing Shop's quantity selector is a custom dropdown component.
     * When you click it, a popover appears with quantity options.
     *
     * We capture the subtotal before and after the quantity change
     * to validate the business logic — not just that the dropdown changed.
     */
    CartPage.cartSubtotal.invoke('text').then((initialSubtotal) => {
      // Click the quantity dropdown for the first item
      CartPage.cartQuantityDropdowns.first().should('exist').click();

      // Select quantity "2" from the dropdown popover
      cy.get('.a-popover-wrapper .a-dropdown-link, .a-dropdown-item')
        .contains('2')
        .click();

      /**
       * After changing quantity, Amazing Shop refreshes the cart.
       * We wait for the cart to re-render by checking that the subtotal
       * element still exists (it may briefly disappear during update).
       */
      CartPage.cartSubtotal.should('exist');

      // Verify the subtotal has changed (it should increase with qty 2)
      CartPage.cartSubtotal.invoke('text').should('not.eq', initialSubtotal);
    });
  });

  it('should display a valid subtotal amount in dollar format', () => {
    // Business validation: the subtotal must be a valid price
    CartPage.verifySubtotalDisplayed();
  });
});
