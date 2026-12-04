/// <reference types="cypress" />

describe("FixMyFlat - Maintenance Request Validation", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit("/");
    cy.get('[data-testid="login-screen"]').should("be.visible");
  });

  it("CYP-001: Verify Empty Maintenance Request Submission is rejected with validation messages", () => {
    cy.fixture("validationMessages").then((data) => {
      // Step 2: Select Resident role using the existing demo login mechanism
      cy.get('[data-testid="role-card-resident"]').click();
      cy.get('[data-testid="role-radio-resident"]').should("be.checked");
      cy.get('[data-testid="login-submit-btn"]').click();

      // Verify Resident Dashboard loads and record initial request count
      cy.get('[data-testid="resident-dashboard"]').should("be.visible");
      cy.get("#stat-resident-total")
        .invoke("text")
        .then((initialCountText) => {
          const initialCount = Number(initialCountText.trim());

          // Step 3: Navigate to the maintenance request form (wait for login toast overlay to dismiss)
          cy.get('[data-testid="toast-notification"]').should("not.exist");
          cy.contains("button", "New Maintenance Request").click();
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          // Step 4: Leave all mandatory fields empty (clear pre-filled apartment field)
          cy.get('[data-testid="req-category-select"]').should("have.value", "");
          cy.get('[data-testid="req-title-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-location-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-desc-input"]').clear().should("have.value", "");

          // Step 5: Click Submit
          cy.get('[data-testid="submit-request-btn"]').click();

          // Step 6: Verify validation messages appear for all mandatory fields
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

          // Step 7: Verify the form does not create an empty request
          cy.get('[data-testid="request-success-card"]').should("not.exist");
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          // Return to dashboard and verify total request count did not increase
          cy.get('[data-testid="cancel-request-btn"]').click();
          cy.get('[data-testid="resident-dashboard"]').should("be.visible");
          cy.get("#stat-resident-total").should("have.text", String(initialCount));
        });
    });
  });
});
