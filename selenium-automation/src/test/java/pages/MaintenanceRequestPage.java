package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import utilities.LoggerUtility;

/**
 * Page Object representing the Resident Submit Maintenance Request form and success screen.
 */
public class MaintenanceRequestPage extends BasePage {

    private static final By RAISE_REQUEST_PAGE = By.cssSelector("[data-testid='raise-request-page']");
    private static final By REQUEST_FORM = By.id("maintenance-request-form");
    private static final By CATEGORY_SELECT = By.id("req-category");
    private static final By TITLE_INPUT = By.id("req-title");
    private static final By LOCATION_INPUT = By.id("req-location");
    private static final By DESCRIPTION_INPUT = By.id("req-desc");

    private static final By PRIORITY_NORMAL = By.cssSelector("[data-testid='priority-normal']");
    private static final By PRIORITY_EMERGENCY = By.cssSelector("[data-testid='priority-emergency']");

    private static final By CATEGORY_ERROR = By.id("req-category-error");
    private static final By TITLE_ERROR = By.id("req-title-error");
    private static final By LOCATION_ERROR = By.id("req-location-error");
    private static final By DESCRIPTION_ERROR = By.id("req-desc-error");

    private static final By SUBMIT_BTN = By.id("btn-submit-request");
    private static final By CANCEL_BTN = By.id("btn-cancel-request");
    private static final By SUCCESS_CARD = By.cssSelector("[data-testid='request-success-card']");
    private static final By CREATED_REQUEST_ID = By.cssSelector("[data-testid='created-request-id']");
    private static final By RETURN_DASHBOARD_BTN = By.id("btn-return-home");
    private static final By PHOTO_UNAVAILABLE_BOX = By.cssSelector("[data-testid='photo-upload-unavailable']");
    private static final By PHOTO_FILE_INPUT = By.id("file-photo-input");

    public MaintenanceRequestPage(WebDriver driver) {
        super(driver);
    }

    public void waitUntilFormLoaded() {
        waitForVisible(RAISE_REQUEST_PAGE);
        waitForVisible(REQUEST_FORM);
    }

    public boolean isFormDisplayedAndUsable() {
        return isElementVisible(REQUEST_FORM)
                && isElementVisible(SUBMIT_BTN)
                && waitForVisible(SUBMIT_BTN).isEnabled()
                && waitForVisible(TITLE_INPUT).isEnabled();
    }

    public boolean isPhotoUploadUnavailableNoticeDisplayed() {
        return isElementVisible(PHOTO_UNAVAILABLE_BOX)
                && getText(PHOTO_UNAVAILABLE_BOX).contains("Photo uploads are currently unavailable")
                && !driver.findElement(PHOTO_FILE_INPUT).isEnabled();
    }

    public void selectCategory(String category) {
        WebElement selectEl = waitForVisible(CATEGORY_SELECT);
        new Select(selectEl).selectByValue(category);
    }

    public void enterTitle(String title) {
        clearAndType(TITLE_INPUT, title);
    }

    public void enterLocation(String location) {
        clearAndType(LOCATION_INPUT, location);
    }

    public void enterDescription(String description) {
        clearAndType(DESCRIPTION_INPUT, description);
    }

    public void selectPriority(String priority) {
        if ("Emergency".equalsIgnoreCase(priority)) {
            click(PRIORITY_EMERGENCY);
        } else {
            click(PRIORITY_NORMAL);
        }
    }

    /**
     * Clears all mandatory fields including Apartment/Location (which defaults to user's flat).
     */
    public void clearAllMandatoryFields() {
        LoggerUtility.info(MaintenanceRequestPage.class, "Clearing all mandatory maintenance request form fields.");
        selectCategory("");
        clearAndType(TITLE_INPUT, "");
        clearAndType(LOCATION_INPUT, "");
        clearAndType(DESCRIPTION_INPUT, "");
    }

    public void fillRequestForm(String category, String title, String location, String description, String priority) {
        LoggerUtility.info(MaintenanceRequestPage.class,
                "Entering maintenance request details (category=" + category + ", title=" + title + ").");
        selectCategory(category);
        enterTitle(title);
        enterLocation(location);
        enterDescription(description);
        selectPriority(priority);
    }

    public void clickSubmit() {
        LoggerUtility.info(MaintenanceRequestPage.class, "Submitting maintenance request form.");
        click(SUBMIT_BTN);
    }

    public void submitEmptyForm() {
        clearAllMandatoryFields();
        clickSubmit();
    }

    public String getCategoryError() {
        return isElementVisible(CATEGORY_ERROR) ? getText(CATEGORY_ERROR) : "";
    }

    public String getTitleError() {
        return isElementVisible(TITLE_ERROR) ? getText(TITLE_ERROR) : "";
    }

    public String getLocationError() {
        return isElementVisible(LOCATION_ERROR) ? getText(LOCATION_ERROR) : "";
    }

    public String getDescriptionError() {
        return isElementVisible(DESCRIPTION_ERROR) ? getText(DESCRIPTION_ERROR) : "";
    }

    public boolean areAllValidationMessagesDisplayed() {
        return !getCategoryError().isEmpty()
                && !getTitleError().isEmpty()
                && !getLocationError().isEmpty()
                && !getDescriptionError().isEmpty();
    }

    public boolean isSuccessCardDisplayed() {
        waitForVisible(SUCCESS_CARD);
        waitForCloudSync();
        return isElementVisible(SUCCESS_CARD);
    }

    public String getCreatedRequestId() {
        String rawId = getText(CREATED_REQUEST_ID);
        return rawId.startsWith("#") ? rawId.substring(1).trim() : rawId.trim();
    }

    public ResidentDashboardPage cancelForm() {
        LoggerUtility.info(MaintenanceRequestPage.class, "Cancelling maintenance request form.");
        click(CANCEL_BTN);
        ResidentDashboardPage dashboardPage = new ResidentDashboardPage(driver);
        dashboardPage.isResidentDashboardDisplayed();
        return dashboardPage;
    }

    public ResidentDashboardPage returnToDashboard() {
        click(RETURN_DASHBOARD_BTN);
        ResidentDashboardPage dashboardPage = new ResidentDashboardPage(driver);
        dashboardPage.isResidentDashboardDisplayed();
        return dashboardPage;
    }
}
