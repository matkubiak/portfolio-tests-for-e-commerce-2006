# 🛒 amazing-shop.com — Cypress E2E Test Suite

[![Cypress](https://img.shields.io/badge/Tested%20with-Cypress-04C38E?logo=cypress)](https://www.cypress.io/)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Architecture Decisions](#-architecture-decisions)
- [Project Structure](#-project-structure)
- [Test Scenarios](#-test-scenarios)
- [Getting Started](#-getting-started)
- [Running Tests](#-running-tests)
- [Design Patterns Used](#-design-patterns-used)
- [Key Engineering Decisions](#-key-engineering-decisions)
- [Known Limitations](#-known-limitations)

---

## 🎯 Project Overview

This project shows my skills through a comprehensive Cypress E2E test suite targeting amazing-shop.com. It covers critical e-commerce user journeys including:

- Homepage validation
- Product search (valid, invalid, edge cases)
- Product detail page assertions
- Cart management (add, update quantity, remove)
- Login form UI validation
- Filtering & sorting functionality
- Responsive design testing across viewports

**Total: 10 test suites containing 50+ individual test cases.**

---

## 🏗 Architecture Decisions

### Why Page Object Model (POM)?

| Concern | Decision |
|---------|----------|
| **Maintainability** | Selectors are centralized in page objects — when Amazing Shop changes their DOM, we update one file, not 50 tests. |
| **Readability** | Test files read like business requirements: `HomePage.searchFor('headphones')` instead of `cy.get('#twotabsearchtextbox').type('headphones')`. |
| **Reusability** | Page actions are reusable across multiple test suites without code duplication. |
| **Separation of Concerns** | Tests describe WHAT to validate; page objects describe HOW to interact. |

### Why Custom Commands?

Custom commands provide **globally reusable** actions that integrate with Cypress's command log and retry-ability mechanism. They're ideal for cross-cutting concerns (e.g., `cy.searchFor()`, `cy.goToCart()`, `cy.dismissPopups()`) that aren't tied to a single page.

### Why Fixtures?

Test data (search terms, user credentials, viewport sizes) lives in JSON fixture files because:
1. **Single source of truth** — change test data without touching test logic.
2. **Data-driven testing** — easily add new test cases by adding fixture entries.
3. **Clean separation** — test code stays focused on behavior, not data.

### Why Network Intercepts?

Instead of using `cy.wait(5000)` (an anti-pattern), we use `cy.intercept()` to wait for specific network requests. This makes tests:
- **Faster** — no unnecessary waiting.
- **More reliable** — waits for actual data, not arbitrary timers.
- **More informative** — validates that the correct API calls are made.

---

## 📁 Project Structure

```
amazing-shop-cypress-e2e/
├── cypress/
│   ├── e2e/                          # Test spec files
│   │   ├── 01-homepage.cy.js         # Homepage load validation
│   │   ├── 02-product-search.cy.js   # Search functionality
│   │   ├── 03-no-results-search.cy.js# No results handling
│   │   ├── 04-product-details.cy.js  # Product page validation
│   │   ├── 05-add-to-cart.cy.js      # Add to cart flow
│   │   ├── 06-update-cart-quantity.cy.js  # Quantity updates
│   │   ├── 07-remove-from-cart.cy.js # Remove from cart
│   │   ├── 08-login-validation.cy.js # Login form UI testing
│   │   ├── 09-filter-and-sort.cy.js  # Filtering & sorting
│   │   └── 10-responsive-behavior.cy.js # Responsive viewports
│   ├── fixtures/                     # Test data files
│   │   ├── searchData.json           # Search terms & expected results
│   │   ├── userData.json             # Mock user credentials
│   │   ├── productData.json          # Product-related test data
│   │   └── viewports.json            # Viewport configurations
│   ├── pages/                        # Page Object Models
│   │   ├── HomePage.js               # Homepage interactions
│   │   ├── SearchResultsPage.js      # Search results interactions
│   │   ├── ProductPage.js            # Product detail interactions
│   │   ├── CartPage.js               # Shopping cart interactions
│   │   └── LoginPage.js              # Login page interactions
│   └── support/
│       ├── commands.js               # Custom Cypress commands
│       └── e2e.js                    # Global support configuration
├── cypress.config.js                 # Cypress configuration
├── package.json                      # Project metadata & scripts
└── README.md                         # This file
```

---

## 🧪 Test Scenarios

| # | Suite | Tests | Description |
|---|-------|-------|-------------|
| 01 | Homepage | 8 | Validates logo, search bar, nav, cart, sign-in, footer |
| 02 | Product Search | 6 | Valid search, result relevance, Enter key, persistent term |
| 03 | No Results Search | 5 | Gibberish terms, special chars, long queries, graceful handling |
| 04 | Product Details | 7 | Title, price, image, Add to Cart CTA, feature bullets, SEO |
| 05 | Add to Cart | 3 | Add product, cart confirmation, cart count, product in cart |
| 06 | Update Quantity | 3 | Quantity dropdown, subtotal update, price validation |
| 07 | Remove from Cart | 3 | Delete button, item removal, confirmation message |
| 08 | Login Validation | 8 | Form elements, empty/invalid inputs, error messages, legal links |
| 09 | Filter & Sort | 6 | Sort dropdown, price ascending/descending, filter sidebar, brand filter |
| 10 | Responsive | 12 | Desktop/tablet/mobile viewports, hamburger menu, overflow check |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+
- A modern browser (Chrome, Firefox, or Edge)

### Installation

```bash
# Clone or download the project
cd "2026 Project E-commerce"

# Install dependencies
npm install
```

---

## ▶️ Running Tests

```bash
# Open Cypress Test Runner (interactive mode)
npm run cy:open

# Run all tests in headless mode
npm run cy:run

# Run with Chrome browser
npm run cy:run:chrome

# Run headed (browser visible)
npm run cy:run:headed

# Run a specific test file
npm run cy:run:spec -- "cypress/e2e/01-homepage.cy.js"
```

---

## 🧩 Design Patterns Used

### 1. Page Object Model (POM)
Each page has a dedicated class with **selectors** (getters) and **actions** (methods). 

```javascript
// Clean, readable test code
import HomePage from '../../pages/HomePage';
HomePage.visit();
HomePage.searchFor('wireless headphones');
```

### 2. Custom Commands
Reusable Cypress commands registered globally:

```javascript
cy.searchFor('laptop');        // Search from any page
cy.goToCart();                 // Navigate to cart
cy.assertCartCount('1');       // Validate cart badge
cy.interceptSearchAPI();       // Set up network intercept
cy.setDevice('mobile');        // Change viewport
cy.dismissPopups();            // Handle Amazing Shop popups
```

### 3. Fixture-Driven Data
Test data is externalized to JSON files:

```javascript
cy.fixture('searchData').then((data) => {
  HomePage.searchFor(data.validSearchTerms[0].term);
});
```

### 4. Network Intercepts
Validate and synchronize with network activity instead of arbitrary waits:

```javascript
cy.intercept('GET', '**/s?k=*').as('searchRequest');
cy.wait('@searchRequest');
```

---

## 🔑 Key Engineering Decisions

| Decision | Rationale |
|----------|-----------|
| **No hardcoded waits** | Uses Cypress's built-in retry-ability and `cy.intercept()` for synchronization. Hardcoded waits are flaky and slow. |
| **Exception suppression** | Amazing Shop's third-party scripts throw errors unrelated to our tests. We suppress these in `e2e.js` to prevent false failures. |
| **Higher timeouts** | `defaultCommandTimeout: 10s` accounts for Amazing Shop's heavy page loads. The default 4s causes flaky failures on production sites. |
| **Chrome Web Security disabled** | Amazing Shop uses multiple subdomains (auth, CDN, etc.) that trigger CORS errors in Cypress. |
| **Login tests are UI-only** | Amazing Shop's CAPTCHA and bot detection make real login automation unreliable. We validate form behavior instead. |
| **Resilient selectors** | We prioritize IDs, data-attributes, and ARIA roles over fragile CSS classes. |
| **Method chaining** | Page object actions return `this` for fluent, chainable test code. |

---

## ⚠️ Known Limitations

1. **Amazing Shop's bot detection** — Amazing Shop may block automated requests with CAPTCHAs. Tests run best with a clean browser profile.
2. **Dynamic DOM** — Amazing Shop A/B tests different layouts. Selectors are designed to handle multiple patterns.
3. **Rate limiting** — Running the full suite too frequently may trigger throttling.
4. **Login tests** — Cannot test actual authentication without a test account and CAPTCHA bypass.
5. **Geo-restrictions** — Amazing Shop serves different content by region. Results may vary.

