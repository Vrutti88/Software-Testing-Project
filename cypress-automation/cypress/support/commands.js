// Custom Cypress commands for FixMyFlat (Firebase Authentication + Cloud Firestore)

Cypress.Commands.add("registerResident", (name, email, password, flat = "A-1204", tower = "Tower A") => {
  cy.get("#tab-signup").click();
  cy.get('[data-testid="signup-name-input"]').clear().type(name);
  cy.get('[data-testid="signup-email-input"]').clear().type(email);
  cy.get('[data-testid="signup-password-input"]').clear().type(password, { log: false });
  cy.get("#signup-flat").clear().type(flat);
  cy.get("#signup-tower").clear().type(tower);
  cy.get('[data-testid="role-card-resident"]').click();
  cy.get('[data-testid="role-radio-resident"]').should("be.checked");
  cy.get('[data-testid="signup-submit-btn"]').click();
  cy.get('[data-testid="resident-dashboard"]').should("be.visible");
  cy.window().its("__fmfCloudReady", { timeout: 15000 }).should("eq", true);
});
