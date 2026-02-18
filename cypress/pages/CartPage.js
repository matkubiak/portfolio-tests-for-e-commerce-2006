/**
 * CartPage Page Object
 * ====================
 *
 * Encapsulates interactions with the Amazing Shop Shopping Cart page.
 *
 * Selector Strategy:
 * Cart elements have stable IDs and data-attributes. We use
 * these for resilient selectors. Cart item containers use
 * data-asin attributes which uniquely identify products.
 */
class CartPage {
  // ──────────────────────────────────────────────
  // Selectors
  // ──────────────────────────────────────────────

  get cartHeading() {
    return cy.get('#sc-active-cart h1, h1:contains("Shopping Cart"), .sc-cart-header');
  }

  get cartItems() {
    return cy.get('[data-item-index], .sc-list-item');
  }

  get cartItemNames() {
    return cy.get('.sc-product-title, .sc-item-title-content');
  }

  get cartSubtotal() {
    return cy.get('#sc-subtotal-amount-activecart, #sc-subtotal-amount-buybox');
  }

  get cartQuantityDropdowns() {
    return cy.get('[data-a-selector="quantity"]');
  }

  get emptyCartMessage() {
    return cy.get(
      '.sc-empty-cart, ' +
      '#sc-active-cart .a-row h1, ' +
      'h1:contains("Your Amazing Shop Cart is empty"), ' +
      '.sc-cart-header'
    );
  }

  get proceedToCheckoutButton() {
    return cy.get('#sc-buy-box-ptc-button, [name="proceedToRetailCheckout"]');
  }

  get deleteButtons() {
    return cy.get('[data-action="delete"], input[value="Delete"]');
  }

  get saveForLaterButtons() {
    return cy.get('[data-action="save-for-later"], input[value="Save for later"]');
  }

  // ──────────────────────────────────────────────
  // Actions
  // ──────────────────────────────────────────────

  /**
   * Visit the cart page directly.
   */
  visit() {
    cy.visit('/cart');
    return this;
  }

  /**
   * Update the quantity of the first item in the cart.
   * @param {number} newQty - The new quantity to select.
   */
  updateFirstItemQuantity(newQty) {
    // Amazing Shop's quantity selector is a custom dropdown, not a standard <select>.
    // We click the dropdown trigger, then select the value.
    this.cartQuantityDropdowns
      .first()
      .click();

    // After clicking, Amazing Shop renders a popover with quantity options
    cy.get(`.a-popover-wrapper .a-dropdown-link:contains("${newQty}")`)
      .click();

    return this;
  }

  /**
   * Delete the first item in the cart.
   */
  deleteFirstItem() {
    this.deleteButtons.first().click();
    return this;
  }

  /**
   * Delete all items in the cart — useful for test cleanup.
   */
  deleteAllItems() {
    cy.get('body').then(($body) => {
      if ($body.find('[data-action="delete"], input[value="Delete"]').length > 0) {
        this.deleteButtons.each(($btn) => {
          cy.wrap($btn).click();
          // Wait for the DOM to update before clicking the next delete button
          cy.wait(500); // eslint-disable-line cypress/no-unnecessary-waiting
        });
      }
    });
    return this;
  }

  /**
   * Verify the cart subtotal is displayed and is a valid dollar amount.
   */
  verifySubtotalDisplayed() {
    this.cartSubtotal
      .invoke('text')
      .should('match', /\$[\d,.]+/);
    return this;
  }

  /**
   * Get the number of items currently in the cart.
   */
  getItemCount() {
    return this.cartItems.its('length');
  }

  /**
   * Proceed to checkout.
   */
  proceedToCheckout() {
    this.proceedToCheckoutButton.click();
    return this;
  }
}

export default new CartPage();
