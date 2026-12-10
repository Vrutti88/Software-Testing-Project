package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import utilities.LoggerUtility;

/**
 * Page Object representing the Facility Manager Dashboard and Technician Assignment workflow.
 */
public class ManagerDashboardPage extends BasePage {

    private static final By MANAGER_DASHBOARD = By.cssSelector("[data-testid='manager-dashboard']");
    private static final By ALL_REQUESTS_BTN = By.id("btn-mgr-manage-all");
    private static final By MANAGER_REQUESTS_PAGE = By.cssSelector("[data-testid='manager-requests-page']");
    private static final By SEARCH_INPUT = By.id("mgr-search-input");
    private static final By REQUESTS_TABLE = By.cssSelector("[data-testid='requests-table']");

    private static final By ASSIGN_TECH_SELECT = By.id("assign-tech-select");
    private static final By CONFIRM_ASSIGN_BTN = By.id("btn-confirm-assign");
    private static final By MODAL_BACKDROP = By.id("app-modal-backdrop");

    public ManagerDashboardPage(WebDriver driver) {
        super(driver);
    }

    public boolean isManagerDashboardDisplayed() {
        waitForVisible(MANAGER_DASHBOARD);
        return isElementVisible(MANAGER_DASHBOARD);
    }

    public void openRequestManagementScreen() {
        LoggerUtility.info(ManagerDashboardPage.class, "Navigating to Manager Request Management screen.");
        waitForToastsToDismiss();
        click(ALL_REQUESTS_BTN);
        waitForVisible(MANAGER_REQUESTS_PAGE);
        waitForVisible(REQUESTS_TABLE);
    }

    public void searchRequest(String query) {
        clearAndType(SEARCH_INPUT, query);
    }

    public boolean isRequestVisibleInTable(String requestId) {
        By rowLocator = By.cssSelector("tr[data-testid='manager-row-" + requestId + "']");
        return isElementVisible(rowLocator);
    }

    public void openAssignModalForRequest(String requestId) {
        LoggerUtility.info(ManagerDashboardPage.class, "Opening Technician assignment modal for #" + requestId);
        By actionBtn = By.cssSelector("[data-testid='manage-request-" + requestId + "']");
        click(actionBtn);
        waitForVisible(ASSIGN_TECH_SELECT);
    }

    public void selectTechnicianById(String technicianId) {
        LoggerUtility.info(ManagerDashboardPage.class, "Selecting technician ID: " + technicianId);
        WebElement selectEl = waitForVisible(ASSIGN_TECH_SELECT);
        new Select(selectEl).selectByValue(technicianId);
    }

    public void selectTechnicianByName(String technicianName) {
        LoggerUtility.info(ManagerDashboardPage.class, "Selecting technician by name: " + technicianName);
        WebElement selectEl = waitForVisible(ASSIGN_TECH_SELECT);
        Select select = new Select(selectEl);
        for (WebElement option : select.getOptions()) {
            if (option.getText().contains(technicianName)) {
                select.selectByValue(option.getAttribute("value"));
                return;
            }
        }
        throw new IllegalStateException("Technician option not found in dropdown: " + technicianName);
    }

    public void confirmTechnicianAssignment() {
        LoggerUtility.info(ManagerDashboardPage.class, "Confirming technician assignment.");
        click(CONFIRM_ASSIGN_BTN);
        waitForInvisible(MODAL_BACKDROP);
        waitForCloudSync();
    }

    public void assignTechnicianToRequest(String requestId, String technicianId) {
        openAssignModalForRequest(requestId);
        selectTechnicianById(technicianId);
        confirmTechnicianAssignment();
    }

    public void assignTechnicianToRequestByName(String requestId, String technicianName) {
        openAssignModalForRequest(requestId);
        selectTechnicianByName(technicianName);
        confirmTechnicianAssignment();
    }

    public String getAssignedTechnicianName(String requestId) {
        By techCell = By.cssSelector("[data-testid='row-tech-" + requestId + "']");
        return getText(techCell);
    }

    public String getRequestStatus(String requestId) {
        By statusBadge = By.cssSelector("tr[data-testid='manager-row-" + requestId + "'] [data-testid='status-badge']");
        return getText(statusBadge);
    }
}
