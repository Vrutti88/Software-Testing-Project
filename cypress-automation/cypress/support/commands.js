// Custom Cypress commands for FixMyFlat

Cypress.Commands.add("loginAsRole", (roleKey) => {
  cy.get(`[data-testid="role-card-${roleKey}"]`).click();
  cy.get('[data-testid="login-submit-btn"]').click();
  cy.get('[data-testid="app-shell"]').should("be.visible");
});
