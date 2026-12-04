package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import utilities.LoggerUtility;

/**
 * Page Object representing the FixMyFlat Resident Dashboard.
 */
public class ResidentDashboardPage extends BasePage {

    private static final By RESIDENT_DASHBOARD = By.cssSelector("[data-testid='resident-dashboard']");
    private static final By RESIDENT_TITLE = By.cssSelector(".resident-title");
    private static final By RESIDENT_STATS_GRID = By.cssSelector("[data-testid='resident-stats-grid']");
    private static final By STAT_TOTAL = By.id("stat-resident-total");
    private static final By NEW_REQUEST_BTN = By.id("btn-open-raise-request");
    private static final By ACTIVE_REQUESTS_LIST = By.id("resident-active-list");

    // Resident sidebar navigation links
    private static final By NAV_RESIDENT_HOME = By.id("nav-resident-home");
    private static final By NAV_RESIDENT_REQUESTS = By.id("nav-resident-requests");
    private static final By NAV_RESIDENT_RAISE = By.id("nav-resident-raise");
    private static final By NAV_RESIDENT_NOTIFS = By.id("nav-resident-notifs");
    private static final By NAV_RESIDENT_PROFILE = By.id("nav-resident-profile");

    // Non-Resident selectors used to verify role isolation
    private static final By MANAGER_DASHBOARD = By.cssSelector("[data-testid='manager-dashboard']");
    private static final By TECHNICIAN_DASHBOARD = By.cssSelector("[data-testid='technician-dashboard']");
    private static final By NAV_MANAGER_HOME = By.id("nav-manager-home");
    private static final By NAV_TECH_HOME = By.id("nav-tech-home");

    public ResidentDashboardPage(WebDriver driver) {
        super(driver);
    }

    public boolean isResidentDashboardDisplayed() {
        waitForVisible(RESIDENT_DASHBOARD);
        return isElementVisible(RESIDENT_DASHBOARD) && isElementVisible(RESIDENT_STATS_GRID);
    }

    public String getGreetingTitle() {
        return getText(RESIDENT_TITLE);
    }

    public boolean areResidentNavigationLinksDisplayed() {
        return isElementVisible(NAV_RESIDENT_HOME)
                && isElementVisible(NAV_RESIDENT_REQUESTS)
                && isElementVisible(NAV_RESIDENT_RAISE)
                && isElementVisible(NAV_RESIDENT_NOTIFS)
                && isElementVisible(NAV_RESIDENT_PROFILE);
    }

    public boolean isManagerOrTechnicianContentHidden() {
        return !isElementVisible(MANAGER_DASHBOARD)
                && !isElementVisible(TECHNICIAN_DASHBOARD)
                && !isElementVisible(NAV_MANAGER_HOME)
                && !isElementVisible(NAV_TECH_HOME);
    }

    public MaintenanceRequestPage openNewMaintenanceRequestForm() {
        LoggerUtility.info(ResidentDashboardPage.class, "Opening New Maintenance Request form from Resident Dashboard.");
        waitForToastsToDismiss();
        click(NEW_REQUEST_BTN);
        MaintenanceRequestPage requestPage = new MaintenanceRequestPage(driver);
        requestPage.waitUntilFormLoaded();
        return requestPage;
    }

    public int getTotalRequestsStat() {
        return Integer.parseInt(getText(STAT_TOTAL));
    }

    public boolean isRequestDisplayedInActiveList(String requestId) {
        waitForVisible(ACTIVE_REQUESTS_LIST);
        By cardLocator = By.cssSelector("#resident-active-list [data-testid='request-card-" + requestId + "']");
        return isElementVisible(cardLocator);
    }

    public String getRequestCardTitle(String requestId) {
        By titleLocator = By.cssSelector("[data-testid='request-card-" + requestId + "'] .card-title");
        return getText(titleLocator);
    }

    public String getRequestCardStatus(String requestId) {
        By statusLocator = By.cssSelector("[data-testid='request-card-" + requestId + "'] [data-testid='status-badge']");
        return getText(statusLocator);
    }
}
