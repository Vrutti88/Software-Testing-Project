/// <reference types="cypress" />

describe("FixMyFlat - Maintenance Request Validation", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.window().then((win) => {
      if (win.indexedDB && typeof win.indexedDB.deleteDatabase === "function") {
        win.indexedDB.deleteDatabase("firebaseLocalStorageDb");
      }
    });
    cy.visit("/");
    cy.get('[data-testid="login-screen"]').should("be.visible");
    cy.get('[data-testid="auth-backend-banner"]').should("contain.text", "Firebase Cloud Connected");
  });

  it("CYP-001: Verify Empty Maintenance Request Submission is rejected with validation messages", () => {
    cy.fixture("validationMessages").then((data) => {
      const uniqueEmail = `cyp.res.${Date.now()}@example.com`;

      // Register a Resident account via Firebase Create Account flow
      cy.get("#tab-signup").click();
      cy.get('[data-testid="signup-name-input"]').clear().type("Cypress Resident");
      cy.get('[data-testid="signup-email-input"]').clear().type(uniqueEmail);
      cy.get('[data-testid="signup-password-input"]').clear().type("FixMyFlat@123");
      cy.get('[data-testid="role-card-resident"]').click();
      cy.get('[data-testid="role-radio-resident"]').should("be.checked");
      cy.get('[data-testid="signup-submit-btn"]').click();

      // Wait for Resident Dashboard & Cloud Firestore initial sync
      cy.get('[data-testid="resident-dashboard"]').should("be.visible");
      cy.window().its("__fmfCloudReady", { timeout: 15000 }).should("eq", true);

      cy.get("#stat-resident-total")
        .invoke("text")
        .then((initialCountText) => {
          const initialCount = Number(initialCountText.trim());

          // Wait for sign-in toast overlay to clear, then open the request form
          cy.get('[data-testid="toast-notification"]').should("not.exist");
          cy.contains("button", "New Maintenance Request").click();
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          // Verify Spark plan photo restriction message and disabled file input
          cy.get('[data-testid="photo-upload-unavailable"]')
            .should("be.visible")
            .and("contain.text", "Photo uploads are currently unavailable");
          cy.get("#file-photo-input").should("be.disabled");

          // Leave all mandatory fields empty (clear pre-filled apartment field)
          cy.get('[data-testid="req-category-select"]').should("have.value", "");
          cy.get('[data-testid="req-title-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-location-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-desc-input"]').clear().should("have.value", "");

          // Click Submit
          cy.get('[data-testid="submit-request-btn"]').click();

          // Verify validation messages appear for all mandatory fields
          cy.get('[data-testid="req-category-error"]')
            .should("be.visible")
            .and("contain.text", data.expectedValidationMessages.category);

          cy.get('[data-testid="req-title-error"]')
            .should("be.visible")
            .and("contain.text", data.expectedValidationMessages.title);

          cy.get('[data-testid="req-location-error"]')
            .should("be.visible")
            .and("contain.text", data.expectedValidationMessages.location);

          cy.get('[data-testid="req-desc-error"]')
            .should("be.visible")
            .and("contain.text", data.expectedValidationMessages.description);

          cy.get('[data-testid="toast-notification"]')
            .should("be.visible")
            .and("contain.text", data.expectedValidationMessages.toast);

          // Verify no request is created and total count remains unchanged
          cy.get('[data-testid="request-success-card"]').should("not.exist");
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          cy.get('[data-testid="cancel-request-btn"]').click();
          cy.get('[data-testid="resident-dashboard"]').should("be.visible");
          cy.get("#stat-resident-total").should("have.text", String(initialCount));
        });
    });
  });
});
