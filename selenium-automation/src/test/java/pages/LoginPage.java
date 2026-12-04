package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import utilities.LoggerUtility;

/**
 * Page Object representing the FixMyFlat Welcome, Demo Login, and Role Selection screen.
 */
public class LoginPage extends BasePage {

    private static final By LOGIN_SCREEN = By.id("login-screen-view");
    private static final By LOGIN_FORM = By.id("login-demo-form");
    private static final By CONTACT_INPUT = By.id("login-contact");
    private static final By CONTACT_ERROR = By.id("login-contact-error");
    private static final By ROLE_ERROR = By.id("login-role-error");
    private static final By LOGIN_SUBMIT_BTN = By.id("btn-login-submit");

    private static final By APP_MAIN_LAYOUT = By.id("app-main-layout");
    private static final By SIDEBAR_USER_ROLE = By.cssSelector(".sidebar-user-card .current-user-role");
    private static final By SIDEBAR_USER_NAME = By.cssSelector(".sidebar-user-card .current-user-name");

    public LoginPage(WebDriver driver) {
        super(driver);
    }

    public void openApplication(String url) {
        LoggerUtility.info(LoginPage.class, "Opening FixMyFlat application URL: " + url);
        driver.get(url);
        waitForVisible(LOGIN_FORM);
    }

    public boolean isLoginScreenDisplayed() {
        WebElement loginSection = waitForVisible(LOGIN_SCREEN);
        String classes = loginSection.getAttribute("class");
        boolean notHidden = classes == null || !classes.contains("hidden");
        return notHidden && isElementVisible(LOGIN_FORM);
    }

    public void selectRole(String roleKey) {
        LoggerUtility.info(LoginPage.class, "Selecting demo role: " + roleKey);
        By roleOption = By.id("role-option-" + roleKey);
        click(roleOption);
    }

    public boolean isRoleSelected(String roleKey) {
        By radio = By.id("radio-role-" + roleKey);
        return driver.findElement(radio).isSelected();
    }

    public String getContactValue() {
        return waitForVisible(CONTACT_INPUT).getAttribute("value");
    }

    public void enterContact(String contact) {
        clearAndType(CONTACT_INPUT, contact);
    }

    public void clickLoginSubmit() {
        LoggerUtility.info(LoginPage.class, "Clicking Continue to Dashboard submit button.");
        click(LOGIN_SUBMIT_BTN);
    }

    /**
     * Completes the demo login flow for the specified role key ("resident", "manager", "technician", "committee").
     */
    public void loginAsRole(String roleKey) {
        waitForVisible(LOGIN_FORM);
        selectRole(roleKey);
        clickLoginSubmit();
        waitForVisible(APP_MAIN_LAYOUT);
        LoggerUtility.info(LoginPage.class, "Logged in successfully as role: " + roleKey);
    }

    public boolean isApplicationShellDisplayed() {
        WebElement shell = waitForVisible(APP_MAIN_LAYOUT);
        String classes = shell.getAttribute("class");
        return classes == null || !classes.contains("hidden");
    }

    public String getLoggedInUserRoleText() {
        return getText(SIDEBAR_USER_ROLE);
    }

    public String getLoggedInUserNameText() {
        return getText(SIDEBAR_USER_NAME);
    }

    public String getContactValidationError() {
        return isElementVisible(CONTACT_ERROR) ? getText(CONTACT_ERROR) : "";
    }

    public String getRoleValidationError() {
        return isElementVisible(ROLE_ERROR) ? getText(ROLE_ERROR) : "";
    }
}
