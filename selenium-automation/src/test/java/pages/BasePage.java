package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.NoSuchElementException;
import org.openqa.selenium.StaleElementReferenceException;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import utilities.LoggerUtility;

import java.time.Duration;
import java.util.List;

/**
 * Shared base page providing explicit waits, safe element interactions,
 * toast reading, and role-switching helpers for all FixMyFlat Page Objects.
 */
public abstract class BasePage {

    protected final WebDriver driver;
    protected final WebDriverWait wait;

    private static final By TOAST_ITEM = By.cssSelector("[data-testid='toast-notification']");
    private static final By TOAST_MESSAGE = By.cssSelector("[data-testid='toast-notification'] .toast-message");
    private static final By SWITCH_ROLE_BTN = By.id("btn-sidebar-switch-role");
    private static final By LOGOUT_BTN = By.id("btn-sidebar-logout");
    private static final By CONFIRM_LOGOUT_BTN = By.id("btn-confirm-logout");
    private static final By MODAL_BACKDROP = By.id("app-modal-backdrop");

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    protected WebElement waitForVisible(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    protected WebElement waitForClickable(By locator) {
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }

    protected void waitForInvisible(By locator) {
        wait.until(ExpectedConditions.invisibilityOfElementLocated(locator));
    }

    protected void click(By locator) {
        WebElement element = waitForClickable(locator);
        scrollIntoView(element);
        element.click();
    }

    protected void clearAndType(By locator, String text) {
        WebElement element = waitForVisible(locator);
        scrollIntoView(element);
        element.clear();
        if (text != null && !text.isEmpty()) {
            element.sendKeys(text);
        }
    }

    protected String getText(By locator) {
        return waitForVisible(locator).getText().trim();
    }

    protected boolean isElementVisible(By locator) {
        try {
            List<WebElement> elements = driver.findElements(locator);
            return !elements.isEmpty() && elements.get(0).isDisplayed();
        } catch (NoSuchElementException | StaleElementReferenceException e) {
            return false;
        }
    }

    protected void scrollIntoView(WebElement element) {
        if (driver instanceof JavascriptExecutor js) {
            js.executeScript("arguments[0].scrollIntoView({block: 'center', inline: 'nearest'});", element);
        }
    }

    /**
     * Waits for any auto-dismissing toast notification overlay to disappear
     * so top-right header buttons are not click-intercepted.
     */
    protected void waitForToastsToDismiss() {
        if (!driver.findElements(TOAST_ITEM).isEmpty()) {
            wait.until(d -> d.findElements(TOAST_ITEM).isEmpty());
        }
    }

    /**
     * Waits for initial Cloud Firestore snapshot load and any pending Firestore writes to finish.
     */
    public void waitForCloudSync() {
        if (driver instanceof JavascriptExecutor js) {
            wait.until(d -> Boolean.TRUE.equals(js.executeScript(
                    "var ready = !window.FirebaseBackend || !window.FirebaseBackend.isCloudEnabled || window.__fmfCloudReady === true;" +
                    "var pending = window.__fmfPendingWrites || 0;" +
                    "return ready && pending === 0;"
            )));
        }
    }

    /**
     * Reads the latest visible toast notification text.
     */
    public String getLatestToastMessage() {
        try {
            List<WebElement> toasts = wait.until(ExpectedConditions.visibilityOfAllElementsLocatedBy(TOAST_MESSAGE));
            return toasts.get(toasts.size() - 1).getText().trim();
        } catch (TimeoutException e) {
            return "";
        }
    }

    /**
     * Explicitly waits until a visible toast notification contains the expected text.
     */
    public String waitForToastMessageContaining(String expectedSubstring) {
        try {
            return wait.until(d -> {
                List<WebElement> toasts = d.findElements(TOAST_MESSAGE);
                for (int i = toasts.size() - 1; i >= 0; i--) {
                    WebElement el = toasts.get(i);
                    if (el.isDisplayed()) {
                        String text = el.getText().trim();
                        if (text.contains(expectedSubstring)) {
                            return text;
                        }
                    }
                }
                return null;
            });
        } catch (TimeoutException e) {
            return getLatestToastMessage();
        }
    }

    /**
     * Signs out via the sidebar Sign Out button and confirmation modal.
     */
    public void logout() {
        LoggerUtility.info(getClass(), "Signing out of current session.");
        waitForToastsToDismiss();
        click(LOGOUT_BTN);
        click(CONFIRM_LOGOUT_BTN);
        waitForInvisible(MODAL_BACKDROP);
        waitForVisible(By.id("login-auth-form"));
        waitForToastsToDismiss();
    }

    /**
     * Switches active demo role via the Switch Role modal while preserving LocalStorage data.
     */
    public void switchRole(String roleKey) {
        LoggerUtility.info(getClass(), "Switching demo role to: " + roleKey);
        click(SWITCH_ROLE_BTN);
        By roleCard = By.cssSelector("[data-switch-role='" + roleKey + "']");
        click(roleCard);
        waitForInvisible(MODAL_BACKDROP);
    }
}
