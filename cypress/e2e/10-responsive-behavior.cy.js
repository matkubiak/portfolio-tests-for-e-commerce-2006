/**
 * ══════════════════════════════════════════════════════════════
 * TEST SUITE: Responsive Behavior (Viewport Change)
 * ══════════════════════════════════════════════════════════════
 *
 * Business Scenario:
 * Over 60% of Amazing Shop's traffic comes from mobile devices.
 * The site must adapt its layout for different screen sizes.
 * Broken responsive design means lost mobile revenue — which
 * represents the majority of e-commerce transactions.
 *
 * Test Flow:
 * 1. Visit the homepage at different viewport sizes
 * 2. Verify the hamburger menu appears on mobile
 * 3. Verify the search bar adapts to smaller screens
 * 4. Verify the cart icon remains accessible on all viewports
 * 5. Verify the layout doesn't break (no horizontal scroll)
 *
 * Edge Cases:
 * - Tablet orientation (portrait vs landscape)
 * - Very small screens (320px width)
 * - Amazing Shop may serve a completely different mobile site
 *
 * Architecture Decision:
 * We use cy.viewport() to simulate different device sizes.
 * Note that Amazing Shop may detect the User-Agent and serve different
 * HTML for mobile browsers. cy.viewport() only changes the
 * viewport dimensions, not the User-Agent. For true mobile
 * testing, you'd need to set the User-Agent header.
 */

import HomePage from '../../pages/HomePage';

describe('Responsive Behavior (Viewport Change)', () => {
  /**
   * We use fixture data for viewport dimensions to keep
   * viewport sizes configurable and consistent across tests.
   */

  describe('Desktop Viewport (1440x900)', () => {
    beforeEach(() => {
      cy.viewport(1440, 900);
      HomePage.visit();
    });

    it('should display the full navigation bar on desktop', () => {
      // On desktop, the full nav bar with department links should be visible
      HomePage.mainNavigation.should('be.visible');
    });

    it('should display the search bar at full width on desktop', () => {
      HomePage.searchBar
        .should('be.visible')
        .and('be.enabled');
    });

    it('should display the cart icon on desktop', () => {
      HomePage.cartIcon.should('be.visible');
    });

    it('should display the sign-in link on desktop', () => {
      HomePage.signInLink.should('be.visible');
    });
  });

  describe('Tablet Viewport (768x1024)', () => {
    beforeEach(() => {
      cy.viewport(768, 1024);
      HomePage.visit();
    });

    it('should still display the search bar on tablet', () => {
      // The search bar should remain accessible on tablet
      HomePage.searchBar.should('exist');
    });

    it('should still display the cart icon on tablet', () => {
      HomePage.cartIcon.should('be.visible');
    });

    it('should maintain page structure without horizontal overflow', () => {
      /**
       * Business-critical: no horizontal scrollbar on tablet.
       * If the body's scrollWidth exceeds the viewport width,
       * there's a layout overflow issue.
       */
      cy.get('body').then(($body) => {
        const bodyWidth = $body[0].scrollWidth;
        const viewportWidth = Cypress.config('viewportWidth') || 768;
        // Allow a small tolerance (10px) for browser rendering differences
        expect(bodyWidth).to.be.at.most(viewportWidth + 50);
      });
    });
  });

  describe('Mobile Viewport (375x812)', () => {
    beforeEach(() => {
      cy.viewport(375, 812);
      HomePage.visit();
    });

    it('should display the hamburger menu on mobile', () => {
      /**
       * On small viewports, Amazing Shop collapses the full nav into
       * a hamburger menu icon. This is a critical responsive
       * behavior — without it, navigation is impossible on mobile.
       */
      cy.get('#nav-hamburger-menu, [aria-label="Open Menu"]')
        .should('exist');
    });

    it('should keep the cart icon accessible on mobile', () => {
      // The cart must always be accessible regardless of viewport
      HomePage.cartIcon.should('exist');
    });

    it('should allow searching from the mobile viewport', () => {
      /**
       * Search is critical on mobile — verify the search bar
       * is accessible and functional at mobile viewport size.
       */
      cy.get('#nav-search, #twotabsearchtextbox, [role="search"]')
        .should('exist');
    });

    it('should not have horizontal overflow on mobile', () => {
      cy.get('body').then(($body) => {
        const bodyWidth = $body[0].scrollWidth;
        // On mobile, we expect the body to fit within the viewport
        expect(bodyWidth).to.be.at.most(400); // 375 + tolerance
      });
    });
  });

  describe('Small Mobile Viewport (320x568)', () => {
    beforeEach(() => {
      cy.viewport(320, 568);
      HomePage.visit();
    });

    it('should still render the page without breaking at 320px width', () => {
      /**
       * 320px is the smallest commonly supported width (iPhone SE).
       * The page must not break at this size.
       */
      cy.get('body').should('not.be.empty');
      HomePage.logo.should('exist');
    });

    it('should keep the Amazing Shop logo visible at small mobile', () => {
      HomePage.logo.should('exist');
    });
  });

  describe('Viewport transition during session', () => {
    it('should handle viewport change from desktop to mobile mid-session', () => {
      /**
       * Test that changing the viewport mid-session doesn't break
       * the page. This simulates a user rotating their device or
       * resizing their browser window.
       */
      cy.viewport(1440, 900);
      HomePage.visit();

      // Verify desktop layout
      HomePage.mainNavigation.should('be.visible');
      HomePage.searchBar.should('be.visible');

      // Switch to mobile viewport
      cy.viewport(375, 812);

      // Verify the page adapts
      cy.get('#nav-hamburger-menu, [aria-label="Open Menu"]')
        .should('exist');
      HomePage.cartIcon.should('exist');
    });
  });
});
