package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import utilities.LoggerUtility;

/**
 * Page Object representing the Technician Workspace and Request Status Update workflow.
 */
public class TechnicianDashboardPage extends BasePage {

    private static final By TECH_DASHBOARD = By.cssSelector("[data-testid='technician-dashboard']");
    private static final By TECH_REQUESTS_LIST = By.id("tech-requests-list");
    private static final By TECH_DETAILS_VIEW = By.cssSelector("[data-testid='tech-request-details']");
    private static final By DETAIL_STATUS_BADGE = By.cssSelector("[data-testid='tech-detail-status'] [data-testid='status-badge']");

    private static final By ACCEPT_BTN = By.id("btn-tech-accept");
    private static final By START_BTN = By.id("btn-tech-start");
    private static final By COMPLETE_BTN = By.id("btn-tech-complete");
    private static final By CONFIRM_COMPLETE_BTN = By.id("btn-confirm-complete");
    private static final By MODAL_BACKDROP = By.id("app-modal-backdrop");
    private static final By BACK_TO_WORKSPACE_BTN = By.id("btn-tech-back");

    public TechnicianDashboardPage(WebDriver driver) {
        super(driver);
    }

    public boolean isTechnicianDashboardDisplayed() {
        waitForVisible(TECH_DASHBOARD);
        waitForVisible(TECH_REQUESTS_LIST);
        return isElementVisible(TECH_DASHBOARD);
    }

    public boolean isAssignedRequestVisible(String requestId) {
        waitForVisible(TECH_REQUESTS_LIST);
        By cardLocator = By.cssSelector("[data-testid='tech-card-" + requestId + "']");
        return isElementVisible(cardLocator);
    }

    public String getCardStatus(String requestId) {
        By statusLocator = By.cssSelector("[data-testid='tech-card-" + requestId + "'] [data-testid='status-badge']");
        return getText(statusLocator);
    }

    public void openRequestDetails(String requestId) {
        LoggerUtility.info(TechnicianDashboardPage.class, "Opening Technician request details for #" + requestId);
        By openBtn = By.cssSelector("[data-testid='tech-open-" + requestId + "']");
        click(openBtn);
        waitForVisible(TECH_DETAILS_VIEW);
    }

    public String getDetailStatus() {
        return getText(DETAIL_STATUS_BADGE);
    }

    public void acceptRequest() {
        LoggerUtility.info(TechnicianDashboardPage.class, "Updating request status: Assigned -> Accepted.");
        click(ACCEPT_BTN);
        wait.until(ExpectedConditions.textToBePresentInElementLocated(DETAIL_STATUS_BADGE, "Accepted"));
        waitForCloudSync();
    }

    public void startWork() {
        LoggerUtility.info(TechnicianDashboardPage.class, "Updating request status: Accepted -> In Progress.");
        click(START_BTN);
        wait.until(ExpectedConditions.textToBePresentInElementLocated(DETAIL_STATUS_BADGE, "In Progress"));
        waitForCloudSync();
    }

    public void markCompleted() {
        LoggerUtility.info(TechnicianDashboardPage.class, "Updating request status: In Progress -> Completed.");
        click(COMPLETE_BTN);
        click(CONFIRM_COMPLETE_BTN);
        waitForInvisible(MODAL_BACKDROP);
        wait.until(ExpectedConditions.textToBePresentInElementLocated(DETAIL_STATUS_BADGE, "Completed"));
        waitForCloudSync();
    }

    public void returnToWorkspace() {
        click(BACK_TO_WORKSPACE_BTN);
        isTechnicianDashboardDisplayed();
    }
}
