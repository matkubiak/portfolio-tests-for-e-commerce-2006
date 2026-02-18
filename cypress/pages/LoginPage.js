/**
 * LoginPage Page Object
 * =====================
 *
 * Encapsulates interactions with Amazing Shop's Sign-In page.
 *
 * IMPORTANT NOTE:
 * This POM is designed for UI VALIDATION ONLY — we verify that the login
 * form renders correctly, validates inputs, and shows appropriate error
 * messages. We never attempt to log in with real credentials.
 *
 * This is a deliberate architecture decision:
 * 1. Testing auth flows with real credentials is an anti-pattern in E2E suites.
 * 2. Amazing Shop has bot detection (CAPTCHA) that would block automated logins.
 * 3. Portfolio projects shows the ability to validate UI behavior without depending on third-party auth systems.
 */
class LoginPage {
  // ──────────────────────────────────────────────
  // Selectors
  // ──────────────────────────────────────────────

  get emailInput() {
    return cy.get('#ap_email');
  }

  get passwordInput() {
    return cy.get('#ap_password');
  }

  get continueButton() {
    return cy.get('#continue');
  }

  get signInButton() {
    return cy.get('#signInSubmit');
  }

  get pageHeading() {
    return cy.get('h1, .a-spacing-small h1');
  }

  get errorMessage() {
    return cy.get(
      '#auth-error-message-box, ' +
      '.a-alert-content, ' +
      '#auth-warning-message-box, ' +
      '.a-box-inner .a-alert-content'
    );
  }

  get forgotPasswordLink() {
    return cy.get('#auth-fpp-link-bottom, a[href*="forgotpassword"]');
  }

  get createAccountLink() {
    return cy.get('#createAccountSubmit, a[href*="register"]');
  }

  get keepSignedInCheckbox() {
    return cy.get('[name="rememberMe"]');
  }

  get amazingShopLogo() {
    return cy.get('.a-icon-logo, [data-image-source-density="1"]');
  }

  get conditionsOfUseLink() {
    return cy.get('a[href*="condition_of_use"]');
  }

  get privacyNoticeLink() {
    return cy.get('a[href*="privacy"]');
  }

  // ──────────────────────────────────────────────
  // Actions
  // ──────────────────────────────────────────────

  /**
   * Visit the sign-in page directly.
   */
  visit() {
    cy.visit('/ap/signin?openid.pape.max_auth_age=0&openid.return_to=https%3A%2F%2Fwww.amazing-shop.com%2F&openid.assoc_handle=usflex&openid.mode=checkid_setup');
    return this;
  }

  /**
   * Enter an email address and click Continue.
   * @param {string} email - The email address to enter.
   */
  enterEmail(email) {
    this.emailInput.clear().type(email);
    this.continueButton.click();
    return this;
  }

  /**
   * Enter a password and click Sign-In.
   * NOTE: Only used for validation testing with fake credentials.
   * @param {string} password - The password to enter.
   */
  enterPassword(password) {
    this.passwordInput.clear().type(password, { log: false }); // log:false for security
    this.signInButton.click();
    return this;
  }

  /**
   * Verify the sign-in page has loaded correctly by checking key elements.
   */
  verifyPageLoaded() {
    this.emailInput.should('be.visible');
    this.continueButton.should('be.visible');
    this.amazingShopLogo.should('be.visible');
    return this;
  }

  /**
   * Verify an error message is displayed.
   * @param {string} expectedText - Partial text expected in the error message.
   */
  verifyErrorMessage(expectedText) {
    this.errorMessage.should('be.visible').and('contain.text', expectedText);
    return this;
  }
}

export default new LoginPage();
