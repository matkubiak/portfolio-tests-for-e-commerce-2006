/**
 * ProductPage Page Object
 * =======================
 *
 * Encapsulates interactions with Amazing Shop's Product Detail Page (PDP).
 *
 * Selector Strategy:
 * Product pages have relatively stable IDs for key elements (e.g.,
 * #productTitle, #priceblock_ourprice). We use these IDs wherever possible
 * for maximum selector resilience.
 */
class ProductPage {
  // ──────────────────────────────────────────────
  // Selectors
  // ──────────────────────────────────────────────

  get productTitle() {
    return cy.get('#productTitle');
  }

  get productPrice() {
    // Amazing Shop has multiple price display patterns
    return cy.get(
      '.a-price .a-offscreen, ' +
      '#priceblock_ourprice, ' +
      '#priceblock_dealprice, ' +
      '.priceToPay .a-offscreen, ' +
      '#corePrice_feature_div .a-offscreen'
    );
  }

  get productRating() {
    return cy.get('#acrPopover, [data-action="acrStars498-popover"]');
  }

  get reviewCount() {
    return cy.get('#acrCustomerReviewText');
  }

  get productDescription() {
    return cy.get('#productDescription, #feature-bullets');
  }

  get productImages() {
    return cy.get('#imgTagWrapperId img, #landingImage');
  }

  get addToCartButton() {
    return cy.get('#add-to-cart-button');
  }

  get buyNowButton() {
    return cy.get('#buy-now-button');
  }

  get quantityDropdown() {
    return cy.get('#quantity, #mobileQuantityDropDown');
  }

  get availabilityStatus() {
    return cy.get('#availability, #deliveryMessageMirId');
  }

  get addedToCartConfirmation() {
    // Amazing Shop shows either a sidebar or full-page confirmation
    return cy.get(
      '#sw-atc-details-single-container, ' +
      '#NATC_SMART_WAGON_CONF_MSG_SUCCESS, ' +
      '#huc-v2-order-row-confirm-text, ' +
      '[data-feature-id="atc-confirmation"]'
    );
  }

  get cartSidebarViewCart() {
    return cy.get(
      '#sw-gtc, ' +
      '[data-csa-c-action="goToCart"], ' +
      'a[href*="cart"]'
    );
  }

  get featureBullets() {
    return cy.get('#feature-bullets ul li');
  }

  // ──────────────────────────────────────────────
  // Actions
  // ──────────────────────────────────────────────

  /**
   * Add the current product to cart by clicking the Add to Cart button.
   * Returns this for method chaining.
   */
  addToCart() {
    this.addToCartButton.click();
    return this;
  }

  /**
   * Select a specific quantity before adding to cart.
   * @param {number} qty - Desired quantity (1-30 typically).
   */
  selectQuantity(qty) {
    this.quantityDropdown.select(qty.toString());
    return this;
  }

  /**
   * Verify the product title contains expected text.
   * @param {string} expectedText - Partial text to match in the title.
   */
  verifyTitleContains(expectedText) {
    this.productTitle
      .invoke('text')
      .then((text) => text.trim())
      .should('contain', expectedText);
    return this;
  }

  /**
   * Verify that a price is displayed and is a valid dollar amount.
   */
  verifyPriceIsDisplayed() {
    this.productPrice
      .first()
      .invoke('text')
      .should('match', /\$[\d,.]+/);
    return this;
  }

  /**
   * Verify the product image has loaded correctly.
   * Checks both visibility and that the naturalWidth > 0 (image actually loaded).
   */
  verifyImageLoaded() {
    this.productImages
      .first()
      .should('be.visible')
      .and(($img) => {
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
    return this;
  }

  /**
   * Verify the product has at least one feature bullet point.
   */
  verifyFeatureBulletsExist() {
    this.featureBullets.should('have.length.at.least', 1);
    return this;
  }
}

export default new ProductPage();
