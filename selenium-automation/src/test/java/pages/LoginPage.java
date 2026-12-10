package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import utilities.LoggerUtility;

/**
 * Page Object representing the FixMyFlat Firebase Authentication (Sign In / Create Account) screen.
 */
public class LoginPage extends BasePage {

    private static final By LOGIN_SCREEN = By.id("login-screen-view");
    private static final By BACKEND_BANNER = By.cssSelector("[data-testid='auth-backend-banner']");
    private static final By SIGNIN_TAB = By.id("tab-signin");
    private static final By SIGNUP_TAB = By.id("tab-signup");

    private static final By LOGIN_AUTH_FORM = By.id("login-auth-form");
    private static final By LOGIN_EMAIL_INPUT = By.id("login-email");
    private static final By LOGIN_PASSWORD_INPUT = By.id("login-password");
    private static final By LOGIN_SUBMIT_BTN = By.id("btn-login-submit");
    private static final By LOGIN_EMAIL_ERROR = By.id("login-email-error");
    private static final By LOGIN_PASSWORD_ERROR = By.id("login-password-error");
    private static final By AUTH_SERVER_ERROR = By.id("auth-server-error");

    private static final By SIGNUP_AUTH_FORM = By.id("signup-auth-form");
    private static final By SIGNUP_NAME_INPUT = By.id("signup-name");
    private static final By SIGNUP_EMAIL_INPUT = By.id("signup-email");
    private static final By SIGNUP_PASSWORD_INPUT = By.id("signup-password");
    private static final By SIGNUP_FLAT_INPUT = By.id("signup-flat");
    private static final By SIGNUP_TOWER_INPUT = By.id("signup-tower");
    private static final By SIGNUP_SPECIALTY_SELECT = By.id("signup-specialty");
    private static final By SIGNUP_SUBMIT_BTN = By.id("btn-signup-submit");
    private static final By SIGNUP_ROLE_POLICY = By.cssSelector("[data-testid='signup-role-policy']");

    private static final By APP_MAIN_LAYOUT = By.id("app-main-layout");
    private static final By SIDEBAR_USER_ROLE = By.cssSelector(".sidebar-user-card .current-user-role");
    private static final By SIDEBAR_USER_NAME = By.cssSelector(".sidebar-user-card .current-user-name");

    public LoginPage(WebDriver driver) {
        super(driver);
    }

    public void openApplication(String url) {
        LoggerUtility.info(LoginPage.class, "Opening FixMyFlat application URL: " + url);
        driver.get(url);
        waitForVisible(LOGIN_AUTH_FORM);
    }

    public boolean isLoginScreenDisplayed() {
        WebElement loginSection = waitForVisible(LOGIN_SCREEN);
        String classes = loginSection.getAttribute("class");
        boolean notHidden = classes == null || !classes.contains("hidden");
        return notHidden && (isElementVisible(LOGIN_AUTH_FORM) || isElementVisible(SIGNUP_AUTH_FORM));
    }

    public String getBackendBannerText() {
        return getText(BACKEND_BANNER);
    }

    public boolean isSignupRolePolicyDisplayed() {
        openSignUpTab();
        return isElementVisible(SIGNUP_ROLE_POLICY);
    }

    public boolean areElevatedRolesBlockedInSignup() {
        openSignUpTab();
        return !isElementVisible(By.id("role-option-manager"))
                && !isElementVisible(By.id("role-option-technician"))
                && !isElementVisible(By.id("role-option-committee"));
    }

    public void openSignInTab() {
        if (!isElementVisible(LOGIN_AUTH_FORM)) {
            click(SIGNIN_TAB);
            waitForVisible(LOGIN_AUTH_FORM);
        }
    }

    public void openSignUpTab() {
        if (!isElementVisible(SIGNUP_AUTH_FORM)) {
            click(SIGNUP_TAB);
            waitForVisible(SIGNUP_AUTH_FORM);
        }
    }

    public void selectRole(String roleKey) {
        LoggerUtility.info(LoginPage.class, "Selecting account role on Create Account tab: " + roleKey);
        openSignUpTab();
        click(By.id("role-option-" + roleKey));
    }

    public boolean isRoleSelected(String roleKey) {
        By radio = By.id("radio-role-" + roleKey);
        return driver.findElement(radio).isSelected();
    }

    public void enterSignInCredentials(String email, String password) {
        openSignInTab();
        clearAndType(LOGIN_EMAIL_INPUT, email);
        clearAndType(LOGIN_PASSWORD_INPUT, password);
    }

    public void clickLoginSubmit() {
        LoggerUtility.info(LoginPage.class, "Clicking Sign In submit button.");
        click(LOGIN_SUBMIT_BTN);
    }

    public void loginWithEmail(String email, String password) {
        LoggerUtility.info(LoginPage.class, "Signing in with Firebase email account.");
        enterSignInCredentials(email, password);
        clickLoginSubmit();
        wait.until(d -> isElementVisible(APP_MAIN_LAYOUT) || isElementVisible(AUTH_SERVER_ERROR));
        if (isElementVisible(AUTH_SERVER_ERROR)) {
            throw new AssertionError("Firebase Sign-In rejected for '" + email + "': " + getAuthServerError());
        }
        waitForVisible(APP_MAIN_LAYOUT);
        waitForCloudSync();
        waitForToastMessageContaining("Signed in as");
    }

    public void signUpAsRole(String name, String email, String password, String roleKey, String flatOrSpecialty) {
        LoggerUtility.info(LoginPage.class, "Registering new Firebase account for role: " + roleKey);
        openSignUpTab();
        clearAndType(SIGNUP_NAME_INPUT, name);
        clearAndType(SIGNUP_EMAIL_INPUT, email);
        clearAndType(SIGNUP_PASSWORD_INPUT, password);
        selectRole(roleKey);

        if ("resident".equalsIgnoreCase(roleKey) && flatOrSpecialty != null && !flatOrSpecialty.isEmpty()) {
            clearAndType(SIGNUP_FLAT_INPUT, flatOrSpecialty);
            clearAndType(SIGNUP_TOWER_INPUT, "Tower A");
        } else if ("technician".equalsIgnoreCase(roleKey) && flatOrSpecialty != null && !flatOrSpecialty.isEmpty()) {
            WebElement selectEl = waitForVisible(SIGNUP_SPECIALTY_SELECT);
            new Select(selectEl).selectByValue(flatOrSpecialty);
        }

        click(SIGNUP_SUBMIT_BTN);
        waitForVisible(APP_MAIN_LAYOUT);
        waitForCloudSync();
        waitForToastMessageContaining("Account created");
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

    public String getAuthServerError() {
        return isElementVisible(AUTH_SERVER_ERROR) ? getText(AUTH_SERVER_ERROR) : "";
    }

    public String getLoginEmailError() {
        return isElementVisible(LOGIN_EMAIL_ERROR) ? getText(LOGIN_EMAIL_ERROR) : "";
    }

    public String getLoginPasswordError() {
        return isElementVisible(LOGIN_PASSWORD_ERROR) ? getText(LOGIN_PASSWORD_ERROR) : "";
    }
}
