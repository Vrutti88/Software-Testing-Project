package tests;

import base.BaseTest;
import com.aventstack.extentreports.Status;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.LoginPage;
import pages.MaintenanceRequestPage;
import pages.ManagerDashboardPage;
import pages.ResidentDashboardPage;
import pages.TechnicianDashboardPage;
import utilities.ExtentManager;
import utilities.LoggerUtility;

/**
 * End-to-End Selenium TestNG Suite covering the 6 mandatory FixMyFlat scenarios (SEL-001 to SEL-006).
 */
public class FixMyFlatTest extends BaseTest {

    private static final String TECH_RAHUL_VERMA_ID = "TECH-1";
    private static final String TECH_RAHUL_VERMA_NAME = "Rahul Verma";

    private void logStep(String message) {
        LoggerUtility.info(FixMyFlatTest.class, message);
        if (ExtentManager.getTest() != null) {
            ExtentManager.getTest().log(Status.INFO, message);
        }
    }

    /**
     * Reusable helper to create a unique Resident maintenance request for downstream tests.
     */
    private String prepareUniqueMaintenanceRequest(String category, String titlePrefix) {
        LoginPage loginPage = new LoginPage(driver);
        loginPage.loginAsRole("resident");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should be displayed before creating test data.");

        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();
        String uniqueTitle = titlePrefix + " " + System.currentTimeMillis();
        requestPage.fillRequestForm(
                category,
                uniqueTitle,
                "A-1204",
                "Automated test maintenance request created for workflow verification.",
                "Normal"
        );
        requestPage.clickSubmit();
        Assert.assertTrue(requestPage.isSuccessCardDisplayed(),
                "Success card must appear after submitting maintenance request.");

        String requestId = requestPage.getCreatedRequestId();
        logStep("Prepared maintenance request #" + requestId + " (" + uniqueTitle + ")");
        requestPage.returnToDashboard();
        return requestId;
    }

    @Test(priority = 1, description = "SEL-001: Verify User Login using FixMyFlat demo role-selection mechanism")
    public void SEL_001_verifyUserLogin() {
        LoginPage loginPage = new LoginPage(driver);

        logStep("Verifying FixMyFlat login and role-selection screen is displayed.");
        Assert.assertTrue(loginPage.isLoginScreenDisplayed(),
                "Login / demo role-selection screen should be visible on initial load.");

        logStep("Selecting Resident demo role and verifying pre-filled demo contact.");
        loginPage.selectRole("resident");
        Assert.assertTrue(loginPage.isRoleSelected("resident"),
                "Resident role radio button should be selected.");
        Assert.assertFalse(loginPage.getContactValue().isEmpty(),
                "Demo contact identifier should be populated for the selected role.");

        logStep("Submitting demo login form.");
        loginPage.clickLoginSubmit();

        Assert.assertTrue(loginPage.isApplicationShellDisplayed(),
                "Main application layout should appear after login.");
        Assert.assertEquals(loginPage.getLoggedInUserRoleText(), "Resident",
                "Sidebar should display Resident as the active role.");
        Assert.assertTrue(loginPage.getLatestToastMessage().contains("Signed in as"),
                "Sign-in confirmation toast should appear.");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident landing dashboard should be rendered after login.");
    }

    @Test(priority = 2, description = "SEL-002: Verify Resident Role Selection opens Resident Dashboard and isolates other roles")
    public void SEL_002_verifyResidentRoleSelection() {
        LoginPage loginPage = new LoginPage(driver);
        Assert.assertTrue(loginPage.isLoginScreenDisplayed(),
                "Login screen must be visible before selecting a role.");

        logStep("Selecting Resident role and logging in.");
        loginPage.loginAsRole("resident");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should open after selecting Resident.");
        Assert.assertTrue(residentDashboard.areResidentNavigationLinksDisplayed(),
                "Resident-specific sidebar navigation links must be visible.");
        Assert.assertTrue(residentDashboard.isManagerOrTechnicianContentHidden(),
                "Manager and Technician dashboards and navigation must NOT be displayed for Resident.");
    }

    @Test(priority = 3, description = "SEL-003: Verify Empty Maintenance Request Submission is prevented with validation errors")
    public void SEL_003_verifyEmptyMaintenanceRequestSubmission() {
        LoginPage loginPage = new LoginPage(driver);
        loginPage.loginAsRole("resident");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        int initialRequestCount = residentDashboard.getTotalRequestsStat();
        logStep("Initial Resident total request count: " + initialRequestCount);

        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();
        logStep("Clearing all mandatory fields and clicking Submit.");
        requestPage.submitEmptyForm();

        Assert.assertTrue(requestPage.areAllValidationMessagesDisplayed(),
                "Validation errors must be displayed for Category, Issue Title, Apartment/Location, and Description.");
        Assert.assertTrue(requestPage.getCategoryError().contains("select a maintenance category"),
                "Category validation message mismatch.");
        Assert.assertTrue(requestPage.getTitleError().contains("issue title"),
                "Title validation message mismatch.");
        Assert.assertTrue(requestPage.getLocationError().contains("apartment number"),
                "Location validation message mismatch.");
        Assert.assertTrue(requestPage.getDescriptionError().contains("detailed description"),
                "Description validation message mismatch.");
        Assert.assertTrue(requestPage.getLatestToastMessage().contains("complete all required fields"),
                "Validation warning toast should be displayed.");
        Assert.assertTrue(requestPage.isFormDisplayedAndUsable(),
                "Maintenance request form must remain visible and usable after validation failure.");

        logStep("Returning to Resident dashboard to verify no empty request was created.");
        residentDashboard = requestPage.cancelForm();
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Should return cleanly to Resident dashboard.");
        Assert.assertEquals(residentDashboard.getTotalRequestsStat(), initialRequestCount,
                "Total request count must remain unchanged when empty submission is rejected.");
    }

    @Test(priority = 4, description = "SEL-004: Verify Maintenance Request Creation and LocalStorage persistence across refresh")
    public void SEL_004_verifyMaintenanceRequestCreation() {
        LoginPage loginPage = new LoginPage(driver);
        loginPage.loginAsRole("resident");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();

        String uniqueTitle = "Kitchen Pipe Leak SEL004 " + System.currentTimeMillis();
        String description = "Water dripping steadily beneath the kitchen sink trap.";

        logStep("Filling maintenance request form with unique title: " + uniqueTitle);
        requestPage.fillRequestForm("Plumbing", uniqueTitle, "A-1204", description, "Normal");
        requestPage.clickSubmit();

        Assert.assertTrue(requestPage.isSuccessCardDisplayed(),
                "Submission confirmation card should be displayed.");
        String createdId = requestPage.getCreatedRequestId();
        Assert.assertTrue(createdId.startsWith("FMF-"),
                "Generated Request ID should follow FMF-XXXX format. Actual: " + createdId);
        Assert.assertTrue(requestPage.getLatestToastMessage().contains(createdId),
                "Success toast should reference created request ID #" + createdId);

        logStep("Returning to dashboard and verifying request #" + createdId + " appears.");
        residentDashboard = requestPage.returnToDashboard();
        Assert.assertTrue(residentDashboard.isRequestDisplayedInActiveList(createdId),
                "Newly created request #" + createdId + " must appear in Resident active list.");
        Assert.assertEquals(residentDashboard.getRequestCardTitle(createdId), uniqueTitle,
                "Displayed request card title must match submitted title.");
        Assert.assertEquals(residentDashboard.getRequestCardStatus(createdId), "Created",
                "New request status must be 'Created'.");

        logStep("Refreshing browser to verify LocalStorage persistence.");
        driver.navigate().refresh();
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should reload automatically after refresh.");
        Assert.assertTrue(residentDashboard.isRequestDisplayedInActiveList(createdId),
                "Request #" + createdId + " must persist in LocalStorage after page refresh.");
    }

    @Test(priority = 5, description = "SEL-005: Verify Manager can assign a Technician to a maintenance request")
    public void SEL_005_verifyManagerTechnicianAssignment() {
        logStep("Preparing a new unassigned maintenance request as Resident.");
        String requestId = prepareUniqueMaintenanceRequest("Plumbing", "SEL005 Pipe Repair");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.logout();
        logStep("Logging in as Facility Manager.");
        loginPage.loginAsRole("manager");

        ManagerDashboardPage managerDashboard = new ManagerDashboardPage(driver);
        Assert.assertTrue(managerDashboard.isManagerDashboardDisplayed(),
                "Facility Manager dashboard should be displayed.");

        managerDashboard.openRequestManagementScreen();
        managerDashboard.searchRequest(requestId);
        Assert.assertTrue(managerDashboard.isRequestVisibleInTable(requestId),
                "Prepared request #" + requestId + " must be visible in Manager request table.");

        logStep("Assigning Technician " + TECH_RAHUL_VERMA_NAME + " (" + TECH_RAHUL_VERMA_ID + ") to #" + requestId);
        managerDashboard.assignTechnicianToRequest(requestId, TECH_RAHUL_VERMA_ID);

        Assert.assertTrue(managerDashboard.getLatestToastMessage().contains(TECH_RAHUL_VERMA_NAME),
                "Assignment confirmation toast should display assigned technician name.");
        Assert.assertEquals(managerDashboard.getAssignedTechnicianName(requestId), TECH_RAHUL_VERMA_NAME,
                "Request row must display the assigned technician name.");
        Assert.assertEquals(managerDashboard.getRequestStatus(requestId), "Assigned",
                "Request status must update to 'Assigned' after assignment.");
    }

    @Test(priority = 6, description = "SEL-006: Verify Technician can update assigned request status and persist after refresh")
    public void SEL_006_verifyTechnicianStatusUpdate() {
        logStep("Preparing and assigning request to Technician " + TECH_RAHUL_VERMA_NAME);
        String requestId = prepareUniqueMaintenanceRequest("Plumbing", "SEL006 Valve Replacement");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.logout();
        loginPage.loginAsRole("manager");

        ManagerDashboardPage managerDashboard = new ManagerDashboardPage(driver);
        managerDashboard.openRequestManagementScreen();
        managerDashboard.searchRequest(requestId);
        managerDashboard.assignTechnicianToRequest(requestId, TECH_RAHUL_VERMA_ID);
        Assert.assertEquals(managerDashboard.getRequestStatus(requestId), "Assigned",
                "Precondition failed: request should be in Assigned state.");

        logStep("Logging out Manager and logging in as Technician (" + TECH_RAHUL_VERMA_NAME + ").");
        loginPage.logout();
        loginPage.loginAsRole("technician");

        TechnicianDashboardPage techDashboard = new TechnicianDashboardPage(driver);
        Assert.assertTrue(techDashboard.isTechnicianDashboardDisplayed(),
                "Technician workspace should be displayed.");
        Assert.assertTrue(techDashboard.isAssignedRequestVisible(requestId),
                "Assigned request #" + requestId + " should appear in Technician queue.");

        logStep("Opening request #" + requestId + " details and stepping through supported status transitions.");
        techDashboard.openRequestDetails(requestId);
        Assert.assertEquals(techDashboard.getDetailStatus(), "Assigned",
                "Initial request status on detail view should be 'Assigned'.");

        techDashboard.acceptRequest();
        Assert.assertEquals(techDashboard.getDetailStatus(), "Accepted",
                "Status should transition to 'Accepted'.");

        techDashboard.startWork();
        Assert.assertEquals(techDashboard.getDetailStatus(), "In Progress",
                "Status should transition to 'In Progress'.");

        techDashboard.markCompleted();
        Assert.assertEquals(techDashboard.getDetailStatus(), "Completed",
                "Status should transition to 'Completed'.");

        logStep("Refreshing application to verify updated status persistence.");
        driver.navigate().refresh();
        Assert.assertTrue(techDashboard.isTechnicianDashboardDisplayed(),
                "Technician dashboard should reload after refresh.");
        Assert.assertTrue(techDashboard.isAssignedRequestVisible(requestId),
                "Completed request #" + requestId + " should remain visible in Technician open queue until Manager closure.");
        Assert.assertEquals(techDashboard.getCardStatus(requestId), "Completed",
                "Updated 'Completed' status must persist after page refresh.");
    }
}
