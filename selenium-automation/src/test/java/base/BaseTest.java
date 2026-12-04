package base;

import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.MediaEntityBuilder;
import com.aventstack.extentreports.Status;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.BeforeSuite;
import utilities.DriverFactory;
import utilities.ExtentManager;
import utilities.LoggerUtility;
import utilities.ScreenshotUtility;

import java.lang.reflect.Method;
import java.nio.file.Path;
import java.time.Duration;

/**
 * Base test class providing WebDriver setup, explicit wait configuration,
 * clean LocalStorage state per test, ExtentReports logging, and failure screenshots.
 */
public abstract class BaseTest {

    protected WebDriver driver;
    protected WebDriverWait wait;
    protected String appUrl;

    @BeforeSuite(alwaysRun = true)
    public void beforeSuite() {
        appUrl = System.getProperty("app.url", "https://fixmyflat-software.vercel.app/");
        ExtentManager.getInstance();
        LoggerUtility.info(BaseTest.class, "Starting FixMyFlat Selenium Suite against URL: " + appUrl);
    }

    @BeforeMethod(alwaysRun = true)
    public void setUp(Method method) {
        appUrl = System.getProperty("app.url", "https://fixmyflat-software.vercel.app/");

        String testName = method.getName();
        org.testng.annotations.Test testAnnotation = method.getAnnotation(org.testng.annotations.Test.class);
        String description = (testAnnotation != null && !testAnnotation.description().isEmpty())
                ? testAnnotation.description()
                : testName;

        ExtentManager.createTest(testName, description);
        LoggerUtility.info(BaseTest.class, "===== Starting Test: " + testName + " =====");

        driver = DriverFactory.createChromeDriver();
        wait = new WebDriverWait(driver, Duration.ofSeconds(15));

        LoggerUtility.info(BaseTest.class, "Navigating to application URL: " + appUrl);
        driver.get(appUrl);

        // Ensure isolated, deterministic LocalStorage state for every test execution
        clearApplicationStorage();
        driver.navigate().refresh();
    }

    /**
     * Clears FixMyFlat LocalStorage keys so tests never depend on stale browser state.
     */
    protected void clearApplicationStorage() {
        if (driver instanceof JavascriptExecutor js) {
            js.executeScript("window.localStorage.clear();");
            LoggerUtility.debug(BaseTest.class, "Cleared browser LocalStorage for clean test session.");
        }
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        String testName = result.getMethod().getMethodName();
        ExtentTest extentTest = ExtentManager.getTest();

        try {
            if (result.getStatus() == ITestResult.SUCCESS) {
                LoggerUtility.info(BaseTest.class, "PASSED: " + testName);
                if (extentTest != null) {
                    extentTest.log(Status.PASS, "Test execution passed.");
                }
            } else if (result.getStatus() == ITestResult.FAILURE) {
                Throwable throwable = result.getThrowable();
                String errorMsg = (throwable != null) ? throwable.getMessage() : "Unknown failure";
                LoggerUtility.error(BaseTest.class, "FAILED: " + testName + " - " + errorMsg, throwable);

                String screenshotPath = ScreenshotUtility.captureScreenshot(driver, testName);
                if (extentTest != null) {
                    extentTest.fail(throwable);
                    if (screenshotPath != null) {
                        Path extentDir = ScreenshotUtility.getReportsBaseDir().resolve("extent-reports");
                        String relativePath = extentDir.relativize(Path.of(screenshotPath)).toString()
                                .replace("\\", "/");
                        extentTest.fail("Failure Screenshot:",
                                MediaEntityBuilder.createScreenCaptureFromPath(relativePath).build());
                    }
                }
            } else if (result.getStatus() == ITestResult.SKIP) {
                LoggerUtility.warn(BaseTest.class, "SKIPPED: " + testName);
                if (extentTest != null) {
                    extentTest.skip(result.getThrowable() != null
                            ? result.getThrowable()
                            : new RuntimeException("Test skipped."));
                }
            }
        } finally {
            ExtentManager.removeTest();
            if (driver != null) {
                driver.quit();
                LoggerUtility.info(BaseTest.class, "Closed ChromeDriver for test: " + testName);
            }
            LoggerUtility.info(BaseTest.class, "===== Finished Test: " + testName + " =====");
        }
    }

    @AfterSuite(alwaysRun = true)
    public void afterSuite() {
        ExtentManager.flushReports();
        LoggerUtility.info(BaseTest.class, "FixMyFlat Selenium Suite completed.");
    }
}
