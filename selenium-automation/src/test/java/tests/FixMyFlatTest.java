package tests;

import base.BaseTest;
import com.aventstack.extentreports.Status;
import org.testng.Assert;
import org.testng.SkipException;
import org.testng.annotations.Test;
import pages.LoginPage;
import pages.MaintenanceRequestPage;
import pages.ManagerDashboardPage;
import pages.ResidentDashboardPage;
import pages.TechnicianDashboardPage;
import utilities.ExtentManager;
import utilities.LoggerUtility;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

/**
 * End-to-End Selenium TestNG Suite covering the 6 mandatory FixMyFlat scenarios (SEL-001 to SEL-006)
 * against the Firebase Authentication + Cloud Firestore application under least-privilege security rules.
 *
 * Elevated-role workflows (SEL-005 Manager, SEL-006 Technician) require pre-provisioned Custom Claim
 * accounts via environment variables or Maven properties (never hardcoded in source):
 *   FMF_MANAGER_EMAIL / FMF_MANAGER_PASSWORD  (-Dmanager.email=... -Dmanager.password=...)
 *   FMF_TECH_EMAIL    / FMF_TECH_PASSWORD     (-Dtech.email=...    -Dtech.password=...)
 */
public class FixMyFlatTest extends BaseTest {

    private static final String RUN_ID = String.valueOf(System.currentTimeMillis());
    private static final String RES_NAME = "QA Resident";
    private static final String RES_EMAIL = "fmf.res." + RUN_ID + "@example.com";
    private static final String RES_PASS = "FixMyFlat#" + RUN_ID.substring(Math.max(0, RUN_ID.length() - 6));

    private static boolean residentCreated = false;
    private static final Properties LOCAL_CREDENTIALS = loadLocalCredentials();

    private static Properties loadLocalCredentials() {
        Properties props = new Properties();
        Path[] candidates = new Path[] {
                Path.of("test-credentials.properties"),
                Path.of("selenium-automation", "test-credentials.properties")
        };
        for (Path candidate : candidates) {
            if (Files.isRegularFile(candidate)) {
                try (InputStream in = Files.newInputStream(candidate)) {
                    props.load(in);
                    LoggerUtility.info(FixMyFlatTest.class,
                            "Loaded local staff test configuration from " + candidate.toAbsolutePath().normalize());
                } catch (IOException e) {
                    LoggerUtility.warn(FixMyFlatTest.class,
                            "Unable to read " + candidate + ": " + e.getMessage());
                }
                break;
            }
        }
        return props;
    }

    private void logStep(String message) {
        LoggerUtility.info(FixMyFlatTest.class, message);
        if (ExtentManager.getTest() != null) {
            ExtentManager.getTest().log(Status.INFO, message);
        }
    }

    private String resolveConfig(String sysProp, String envVar) {
        String val = System.getProperty(sysProp);
        if (val == null || val.trim().isEmpty()) {
            val = System.getenv(envVar);
        }
        if (val == null || val.trim().isEmpty()) {
            val = LOCAL_CREDENTIALS.getProperty(sysProp);
        }
        if (val != null) {
            String trimmed = val.trim();
            boolean isPlaceholder = trimmed.startsWith("REPLACE_WITH_")
                    || trimmed.startsWith("YOUR_")
                    || (trimmed.startsWith("<") && trimmed.endsWith(">"));
            if (!isPlaceholder) {
                return trimmed;
            }
        }
        return "";
    }

    private void ensureResidentLoggedIn(LoginPage loginPage) {
        if (!residentCreated) {
            loginPage.signUpAsRole(RES_NAME, RES_EMAIL, RES_PASS, "resident", "A-1204");
            residentCreated = true;
        } else {
            loginPage.loginWithEmail(RES_EMAIL, RES_PASS);
        }
    }

    /**
     * Reusable helper to create a unique Resident maintenance request for downstream tests.
     */
    private String prepareUniqueMaintenanceRequest(String category, String titlePrefix) {
        LoginPage loginPage = new LoginPage(driver);
        ensureResidentLoggedIn(loginPage);

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should be displayed before creating test data.");

        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();
        String uniqueTitle = titlePrefix + " " + System.currentTimeMillis();
        requestPage.fillRequestForm(
                category,
                uniqueTitle,
                "A-1204",
                "Automated test maintenance request created for Cloud Firestore workflow verification.",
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

    @Test(priority = 1, description = "SEL-001: Verify User Login using Firebase Email/Password Authentication")
    public void SEL_001_verifyUserLogin() {
        LoginPage loginPage = new LoginPage(driver);

        logStep("Verifying FixMyFlat authentication screen and Firebase Cloud connection banner.");
        Assert.assertTrue(loginPage.isLoginScreenDisplayed(),
                "Authentication screen should be visible on initial load.");
        Assert.assertTrue(loginPage.getBackendBannerText().contains("Firebase Cloud Connected"),
                "Backend status banner should confirm Firebase Cloud Connected.");

        logStep("Registering Resident account and verifying Email/Password Sign In.");
        ensureResidentLoggedIn(loginPage);
        loginPage.logout();
        loginPage.loginWithEmail(RES_EMAIL, RES_PASS);

        Assert.assertTrue(loginPage.isApplicationShellDisplayed(),
                "Main application layout should appear after Firebase Sign In.");
        Assert.assertEquals(loginPage.getLoggedInUserRoleText(), "Resident",
                "Sidebar should display Resident as the active role.");
        Assert.assertTrue(loginPage.waitForToastMessageContaining("Signed in as").contains("Signed in as"),
                "Sign-in confirmation toast should appear.");

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident landing dashboard should be rendered after login.");
    }

    @Test(priority = 2, description = "SEL-002: Verify Resident Role Selection, privilege-escalation guard, and dashboard isolation")
    public void SEL_002_verifyResidentRoleSelection() {
        LoginPage loginPage = new LoginPage(driver);
        Assert.assertTrue(loginPage.isLoginScreenDisplayed(),
                "Authentication screen must be visible before selecting a role.");

        logStep("Verifying public Create Account restricts registration to Resident role only.");
        loginPage.selectRole("resident");
        Assert.assertTrue(loginPage.isRoleSelected("resident"),
                "Resident role radio button should be selected.");
        Assert.assertTrue(loginPage.isSignupRolePolicyDisplayed(),
                "Public sign-up policy message restricting self-registration to Resident must be visible.");
        Assert.assertTrue(loginPage.areElevatedRolesBlockedInSignup(),
                "Elevated Manager, Technician, and Committee roles must NOT be available in public sign-up.");

        logStep("Signing in as Resident and verifying dashboard isolation.");
        loginPage.openSignInTab();
        ensureResidentLoggedIn(loginPage);

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should open after signing in as Resident.");
        Assert.assertTrue(residentDashboard.areResidentNavigationLinksDisplayed(),
                "Resident-specific sidebar navigation links must be visible.");
        Assert.assertTrue(residentDashboard.isManagerOrTechnicianContentHidden(),
                "Manager and Technician dashboards and navigation must NOT be displayed for Resident.");
    }

    @Test(priority = 3, description = "SEL-003: Verify Empty Maintenance Request Validation and Spark photo-upload restriction")
    public void SEL_003_verifyEmptyMaintenanceRequestSubmission() {
        LoginPage loginPage = new LoginPage(driver);
        ensureResidentLoggedIn(loginPage);

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        int initialRequestCount = residentDashboard.getTotalRequestsStat();
        logStep("Initial Resident total request count: " + initialRequestCount);

        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();
        Assert.assertTrue(requestPage.isPhotoUploadUnavailableNoticeDisplayed(),
                "Spark photo upload unavailability message must be shown and file upload input disabled.");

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

    @Test(priority = 4, description = "SEL-004: Verify Maintenance Request Creation and Cloud Firestore persistence across refresh")
    public void SEL_004_verifyMaintenanceRequestCreation() {
        LoginPage loginPage = new LoginPage(driver);
        ensureResidentLoggedIn(loginPage);

        ResidentDashboardPage residentDashboard = new ResidentDashboardPage(driver);
        MaintenanceRequestPage requestPage = residentDashboard.openNewMaintenanceRequestForm();

        String uniqueTitle = "Kitchen Pipe Leak SEL004 " + System.currentTimeMillis();
        String description = "Water dripping steadily beneath the kitchen sink trap.";

        logStep("Filling maintenance request form with unique title (without photo): " + uniqueTitle);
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

        logStep("Refreshing browser to verify Cloud Firestore persistence.");
        driver.navigate().refresh();
        residentDashboard.waitForCloudSync();
        Assert.assertTrue(residentDashboard.isResidentDashboardDisplayed(),
                "Resident dashboard should reload automatically after refresh.");
        Assert.assertTrue(residentDashboard.isRequestDisplayedInActiveList(createdId),
                "Request #" + createdId + " must persist in Cloud Firestore after page refresh.");
    }

    @Test(priority = 5, description = "SEL-005: Verify Manager can assign a Technician to a maintenance request")
    public void SEL_005_verifyManagerTechnicianAssignment() {
        String mgrEmail = resolveConfig("manager.email", "FMF_MANAGER_EMAIL");
        String mgrPass = resolveConfig("manager.password", "FMF_MANAGER_PASSWORD");
        if (mgrEmail.isEmpty() || mgrPass.isEmpty()) {
            logStep("Skipping SEL-005: Elevated Manager credentials (FMF_MANAGER_EMAIL / FMF_MANAGER_PASSWORD) are not configured.");
            throw new SkipException(
                    "Provision a trusted Manager account via scripts/provision-role.js and set FMF_MANAGER_EMAIL / FMF_MANAGER_PASSWORD to run SEL-005.");
        }

        logStep("Preparing a new unassigned maintenance request as Resident.");
        String requestId = prepareUniqueMaintenanceRequest("Plumbing", "SEL005 Pipe Repair");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.logout();
        logStep("Signing in as provisioned Facility Manager.");
        loginPage.loginWithEmail(mgrEmail, mgrPass);

        ManagerDashboardPage managerDashboard = new ManagerDashboardPage(driver);
        Assert.assertTrue(managerDashboard.isManagerDashboardDisplayed(),
                "Facility Manager dashboard should be displayed.");

        managerDashboard.openRequestManagementScreen();
        managerDashboard.searchRequest(requestId);
        Assert.assertTrue(managerDashboard.isRequestVisibleInTable(requestId),
                "Prepared request #" + requestId + " must be visible in Manager request table.");

        String techName = resolveConfig("tech.name", "FMF_TECH_NAME");
        if (techName.isEmpty()) {
            techName = "Rahul Verma";
        }
        logStep("Assigning Technician " + techName + " to #" + requestId);
        managerDashboard.assignTechnicianToRequestByName(requestId, techName);

        Assert.assertTrue(managerDashboard.getLatestToastMessage().contains(techName),
                "Assignment confirmation toast should display assigned technician name.");
        Assert.assertEquals(managerDashboard.getAssignedTechnicianName(requestId), techName,
                "Request row must display the assigned technician name.");
        Assert.assertEquals(managerDashboard.getRequestStatus(requestId), "Assigned",
                "Request status must update to 'Assigned' after assignment.");
    }

    @Test(priority = 6, description = "SEL-006: Verify Technician can update assigned request status and persist in Cloud Firestore")
    public void SEL_006_verifyTechnicianStatusUpdate() {
        String mgrEmail = resolveConfig("manager.email", "FMF_MANAGER_EMAIL");
        String mgrPass = resolveConfig("manager.password", "FMF_MANAGER_PASSWORD");
        String techEmail = resolveConfig("tech.email", "FMF_TECH_EMAIL");
        String techPass = resolveConfig("tech.password", "FMF_TECH_PASSWORD");

        if (mgrEmail.isEmpty() || mgrPass.isEmpty() || techEmail.isEmpty() || techPass.isEmpty()) {
            logStep("Skipping SEL-006: Elevated Manager and Technician credentials are not configured.");
            throw new SkipException(
                    "Provision trusted Manager and Technician accounts via scripts/provision-role.js and set FMF_MANAGER_* and FMF_TECH_* to run SEL-006.");
        }

        logStep("Preparing maintenance request as Resident.");
        String requestId = prepareUniqueMaintenanceRequest("Plumbing", "SEL006 Valve Replacement");

        LoginPage loginPage = new LoginPage(driver);
        loginPage.logout();
        loginPage.loginWithEmail(mgrEmail, mgrPass);

        String techName = resolveConfig("tech.name", "FMF_TECH_NAME");
        if (techName.isEmpty()) {
            techName = "Rahul Verma";
        }

        ManagerDashboardPage managerDashboard = new ManagerDashboardPage(driver);
        managerDashboard.openRequestManagementScreen();
        managerDashboard.searchRequest(requestId);
        managerDashboard.assignTechnicianToRequestByName(requestId, techName);
        Assert.assertEquals(managerDashboard.getRequestStatus(requestId), "Assigned",
                "Precondition failed: request should be in Assigned state.");

        logStep("Logging out Manager and signing in as provisioned Technician.");
        loginPage.logout();
        loginPage.loginWithEmail(techEmail, techPass);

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

        logStep("Refreshing application to verify updated status persistence in Cloud Firestore.");
        driver.navigate().refresh();
        techDashboard.waitForCloudSync();
        Assert.assertTrue(techDashboard.isTechnicianDashboardDisplayed(),
                "Technician dashboard should reload after refresh.");
        Assert.assertTrue(techDashboard.isAssignedRequestVisible(requestId),
                "Completed request #" + requestId + " should remain visible in Technician open queue until Manager closure.");
        Assert.assertEquals(techDashboard.getCardStatus(requestId), "Completed",
                "Updated 'Completed' status must persist in Cloud Firestore after page refresh.");
    }
}
