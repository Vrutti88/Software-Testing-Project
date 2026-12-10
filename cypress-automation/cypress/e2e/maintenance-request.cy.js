/// <reference types="cypress" />

describe("FixMyFlat - Full-Stack Firebase E2E Suite", () => {
  const registerResidentAndWaitForSync = (label = "Cypress Resident") => {
    const uniqueEmail = `cyp.res.${Date.now()}.${Math.floor(Math.random() * 1000)}@example.com`;
    const pass = "FixMyFlat@123";

    cy.get("#tab-signup").click();
    cy.get('[data-testid="signup-name-input"]').clear().type(label);
    cy.get('[data-testid="signup-email-input"]').clear().type(uniqueEmail);
    cy.get('[data-testid="signup-password-input"]').clear().type(pass);
    cy.get("#signup-flat").clear().type("B-304");
    cy.get("#signup-tower").clear().type("Tower B");
    cy.get('[data-testid="role-card-resident"]').click();
    cy.get('[data-testid="role-radio-resident"]').should("be.checked");
    cy.get('[data-testid="signup-submit-btn"]').click();

    cy.get('[data-testid="resident-dashboard"]').should("be.visible");
    cy.window().its("__fmfCloudReady", { timeout: 15000 }).should("eq", true);

    return { email: uniqueEmail, password: pass };
  };

  const signInWithEmailAndWait = (email, password) => {
    cy.get("#tab-signin").click();
    cy.get("#login-email").clear().type(email);
    cy.get("#login-password").clear().type(password, { log: false });
    cy.get("#btn-login-submit").click();
    cy.get("#app-main-layout").should("be.visible");
    cy.window().its("__fmfCloudReady", { timeout: 15000 }).should("eq", true);
  };

  const signOutSession = () => {
    cy.get('[data-testid="toast-notification"]').should("not.exist");
    cy.get("#btn-sidebar-logout").click();
    cy.get("#btn-confirm-logout").click();
    cy.get('[data-testid="login-screen"]').should("be.visible");
  };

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

  it("CYP-001: Empty Maintenance Request Validation & Spark Photo Restriction", () => {
    cy.fixture("validationMessages").then((data) => {
      registerResidentAndWaitForSync("Cypress Resident CYP001");

      cy.get("#stat-resident-total")
        .invoke("text")
        .then((initialCountText) => {
          const initialCount = Number(initialCountText.trim());

          cy.get('[data-testid="toast-notification"]').should("not.exist");
          cy.contains("button", "New Maintenance Request").click();
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          // Verify Firebase Spark plan photo upload restriction message and disabled input
          cy.get('[data-testid="photo-upload-unavailable"]')
            .should("be.visible")
            .and("contain.text", "Photo uploads are currently unavailable");
          cy.get("#file-photo-input").should("be.disabled");

          // Leave all mandatory fields empty (clear pre-filled apartment field)
          cy.get('[data-testid="req-category-select"]').should("have.value", "");
          cy.get('[data-testid="req-title-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-location-input"]').clear().should("have.value", "");
          cy.get('[data-testid="req-desc-input"]').clear().should("have.value", "");

          cy.get('[data-testid="submit-request-btn"]').click();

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

          cy.get('[data-testid="request-success-card"]').should("not.exist");
          cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

          cy.get('[data-testid="cancel-request-btn"]').click();
          cy.get('[data-testid="resident-dashboard"]').should("be.visible");
          cy.get("#stat-resident-total").should("have.text", String(initialCount));
        });
    });
  });

  it("CYP-002: Successful Resident Registration and Email/Password Login", () => {
    const creds = registerResidentAndWaitForSync("Cypress Resident CYP002");
    cy.get(".sidebar-user-card .current-user-role").should("have.text", "Resident");

    signOutSession();
    signInWithEmailAndWait(creds.email, creds.password);

    cy.get('[data-testid="resident-dashboard"]').should("be.visible");
    cy.get(".sidebar-user-card .current-user-role").should("have.text", "Resident");
    cy.contains('[data-testid="toast-notification"]', "Signed in as").should("be.visible");
  });

  it("CYP-003: Successful Maintenance Request Creation without Photo", () => {
    registerResidentAndWaitForSync("Cypress Resident CYP003");
    const uniqueTitle = `AC Cooling Failure CYP003 ${Date.now()}`;

    cy.get('[data-testid="toast-notification"]').should("not.exist");
    cy.get("#btn-open-raise-request").click();
    cy.get('[data-testid="maintenance-request-form"]').should("be.visible");

    cy.get("#req-category").select("Electrical");
    cy.get("#req-title").clear().type(uniqueTitle);
    cy.get("#req-location").clear().type("Flat B-304, Tower B");
    cy.get("#req-desc").clear().type("Bedroom split AC unit trips the MCB after 2 minutes.");
    cy.get('[data-testid="priority-normal"]').click();

    cy.get("#btn-submit-request").click();
    cy.get('[data-testid="request-success-card"]', { timeout: 15000 }).should("be.visible");
    cy.get('[data-testid="created-request-id"]').invoke("text").should("match", /#FMF-\d+/);

    cy.get("#btn-return-home").click();
    cy.get('[data-testid="resident-dashboard"]').should("be.visible");
    cy.contains("#resident-active-list", uniqueTitle).should("be.visible");
  });

  it("CYP-004: Maintenance Request Persistence in Cloud Firestore After Refresh", () => {
    registerResidentAndWaitForSync("Cypress Resident CYP004");
    const uniqueTitle = `Bathroom Drain Block CYP004 ${Date.now()}`;

    cy.get('[data-testid="toast-notification"]').should("not.exist");
    cy.get("#btn-open-raise-request").click();
    cy.get("#req-category").select("Plumbing");
    cy.get("#req-title").clear().type(uniqueTitle);
    cy.get("#req-location").clear().type("Flat B-304, Utility Area");
    cy.get("#req-desc").clear().type("Water draining slowly; verifying Cloud Firestore reload persistence.");
    cy.get("#btn-submit-request").click();

    cy.get('[data-testid="request-success-card"]', { timeout: 15000 }).should("be.visible");
    cy.get('[data-testid="created-request-id"]')
      .invoke("text")
      .then((rawId) => {
        const requestId = rawId.replace("#", "").trim();
        cy.get("#btn-return-home").click();
        cy.get(`[data-testid="request-card-${requestId}"]`).should("be.visible");

        cy.reload();
        cy.get('[data-testid="resident-dashboard"]', { timeout: 15000 }).should("be.visible");
        cy.window().its("__fmfCloudReady", { timeout: 15000 }).should("eq", true);
        cy.get(`[data-testid="request-card-${requestId}"]`)
          .should("be.visible")
          .and("contain.text", uniqueTitle);
      });
  });

  it("CYP-005: Unauthorized Resident Access & Role Escalation Restrictions", () => {
    cy.get("#tab-signup").click();
    cy.get('[data-testid="signup-role-policy"]').should("be.visible");
    cy.get("#role-option-manager").should("not.exist");
    cy.get("#role-option-technician").should("not.exist");
    cy.get("#role-option-committee").should("not.exist");

    registerResidentAndWaitForSync("Cypress Resident CYP005");

    // Verify Manager and Technician navigation items and dashboards are absent
    cy.get("#nav-manager-home").should("not.exist");
    cy.get("#nav-tech-home").should("not.exist");
    cy.get('[data-testid="manager-dashboard"]').should("not.exist");
    cy.get('[data-testid="technician-dashboard"]').should("not.exist");

    // Verify route guard blocks direct navigation to Manager route for Resident role
    cy.window().then((win) => {
      win.eval("if (typeof AppNavigation !== 'undefined') AppNavigation.navigateTo('manager-home');");
    });
    cy.get('[data-testid="resident-dashboard"]').should("be.visible");
    cy.get('[data-testid="manager-dashboard"]').should("not.exist");
  });

  it("CYP-006: Manager Technician Assignment (requires provisioned FMF_MANAGER_* env)", function () {
    const mgrEmail = Cypress.env("FMF_MANAGER_EMAIL");
    const mgrPass = Cypress.env("FMF_MANAGER_PASSWORD");
    const techName = Cypress.env("FMF_TECH_NAME") || "Rahul Verma";

    if (!mgrEmail || !mgrPass) {
      this.skip();
    }

    registerResidentAndWaitForSync("Cypress Resident CYP006");
    const uniqueTitle = `Manager Dispatch CYP006 ${Date.now()}`;

    cy.get('[data-testid="toast-notification"]').should("not.exist");
    cy.get("#btn-open-raise-request").click();
    cy.get("#req-category").select("Plumbing");
    cy.get("#req-title").clear().type(uniqueTitle);
    cy.get("#req-location").clear().type("Flat C-102");
    cy.get("#req-desc").clear().type("Request created for Manager Technician dispatch test.");
    cy.get("#btn-submit-request").click();
    cy.get('[data-testid="request-success-card"]', { timeout: 15000 }).should("be.visible");

    cy.get('[data-testid="created-request-id"]')
      .invoke("text")
      .then((rawId) => {
        const requestId = rawId.replace("#", "").trim();
        cy.get("#btn-return-home").click();
        signOutSession();

        signInWithEmailAndWait(mgrEmail, mgrPass);
        cy.get('[data-testid="manager-dashboard"]').should("be.visible");
        cy.get('[data-testid="toast-notification"]').should("not.exist");
        cy.get("#btn-mgr-manage-all").click();
        cy.get("#mgr-search-input").clear().type(requestId);
        cy.get(`tr[data-testid="manager-row-${requestId}"]`).should("be.visible");

        cy.get(`[data-testid="manage-request-${requestId}"]`).click();
        cy.get("#assign-tech-select option")
          .contains(techName)
          .then(($opt) => {
            cy.get("#assign-tech-select").select($opt.val());
          });
        cy.get("#btn-confirm-assign").click();
        cy.get("#app-modal-backdrop").should("not.be.visible");

        cy.get(`[data-testid="row-tech-${requestId}"]`).should("have.text", techName);
        cy.get(`[data-testid="row-status-${requestId}"]`).should("contain.text", "Assigned");
      });
  });

  it("CYP-007: Technician Status Update (requires provisioned FMF_MANAGER_* and FMF_TECH_* env)", function () {
    const mgrEmail = Cypress.env("FMF_MANAGER_EMAIL");
    const mgrPass = Cypress.env("FMF_MANAGER_PASSWORD");
    const techEmail = Cypress.env("FMF_TECH_EMAIL");
    const techPass = Cypress.env("FMF_TECH_PASSWORD");
    const techName = Cypress.env("FMF_TECH_NAME") || "Rahul Verma";

    if (!mgrEmail || !mgrPass || !techEmail || !techPass) {
      this.skip();
    }

    registerResidentAndWaitForSync("Cypress Resident CYP007");
    const uniqueTitle = `Tech Lifecycle CYP007 ${Date.now()}`;

    cy.get('[data-testid="toast-notification"]').should("not.exist");
    cy.get("#btn-open-raise-request").click();
    cy.get("#req-category").select("Plumbing");
    cy.get("#req-title").clear().type(uniqueTitle);
    cy.get("#req-location").clear().type("Flat D-205");
    cy.get("#req-desc").clear().type("Request created for Technician status update test.");
    cy.get("#btn-submit-request").click();
    cy.get('[data-testid="request-success-card"]', { timeout: 15000 }).should("be.visible");

    cy.get('[data-testid="created-request-id"]')
      .invoke("text")
      .then((rawId) => {
        const requestId = rawId.replace("#", "").trim();
        cy.get("#btn-return-home").click();
        signOutSession();

        signInWithEmailAndWait(mgrEmail, mgrPass);
        cy.get("#btn-mgr-manage-all").click();
        cy.get("#mgr-search-input").clear().type(requestId);
        cy.get(`[data-testid="manage-request-${requestId}"]`).click();
        cy.get("#assign-tech-select option")
          .contains(techName)
          .then(($opt) => {
            cy.get("#assign-tech-select").select($opt.val());
          });
        cy.get("#btn-confirm-assign").click();
        cy.get("#app-modal-backdrop").should("not.be.visible");
        signOutSession();

        signInWithEmailAndWait(techEmail, techPass);
        cy.get('[data-testid="technician-dashboard"]').should("be.visible");
        cy.get(`[data-testid="tech-open-${requestId}"]`).click();
        cy.get('[data-testid="tech-request-details"]').should("be.visible");

        cy.get("#btn-tech-accept").click();
        cy.get('[data-testid="tech-detail-status"]').should("contain.text", "Accepted");
        cy.get("#btn-tech-start").click();
        cy.get('[data-testid="tech-detail-status"]').should("contain.text", "In Progress");
        cy.get("#btn-tech-complete").click();
        cy.get("#btn-confirm-complete").click();
        cy.get("#app-modal-backdrop").should("not.be.visible");
        cy.get('[data-testid="tech-detail-status"]').should("contain.text", "Completed");
      });
  });

  it("CYP-008: Firebase Authentication & Cloud Error Handling", () => {
    cy.get("#tab-signin").click();

    // Verify empty credential validation blocks submission locally
    cy.get("#btn-login-submit").click();
    cy.get("#login-email-error").should("be.visible").and("not.be.empty");
    cy.get("#login-password-error").should("be.visible").and("not.be.empty");
    cy.get("#app-main-layout").should("not.be.visible");

    // Verify Firebase Auth rejection displays user-friendly error in #auth-server-error
    cy.get("#login-email").clear().type("unregistered.cypress.user@example.com");
    cy.get("#login-password").clear().type("WrongPassword@123", { log: false });
    cy.get("#btn-login-submit").click();

    cy.get("#auth-server-error", { timeout: 15000 })
      .should("be.visible")
      .and("not.be.empty");
    cy.get('[data-testid="login-screen"]').should("be.visible");
    cy.get("#app-main-layout").should("not.be.visible");
  });
});
