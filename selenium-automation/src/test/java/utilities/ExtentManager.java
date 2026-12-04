package utilities;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.aventstack.extentreports.reporter.configuration.Theme;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Manages the lifecycle of ExtentReports HTML test execution reporting.
 */
public final class ExtentManager {

    private static ExtentReports extentReports;
    private static final ThreadLocal<ExtentTest> TEST_THREAD_LOCAL = new ThreadLocal<>();

    private ExtentManager() {
        // Utility class
    }

    public static synchronized ExtentReports getInstance() {
        if (extentReports == null) {
            try {
                Path extentDir = ScreenshotUtility.getReportsBaseDir().resolve("extent-reports");
                Files.createDirectories(extentDir);

                Path reportPath = extentDir.resolve("FixMyFlat_ExtentReport.html");
                ExtentSparkReporter sparkReporter = new ExtentSparkReporter(reportPath.toFile());
                sparkReporter.config().setTheme(Theme.STANDARD);
                sparkReporter.config().setDocumentTitle("FixMyFlat Selenium Automation Report");
                sparkReporter.config().setReportName("FixMyFlat - Functional UI Test Execution Summary");
                sparkReporter.config().setTimeStampFormat("yyyy-MM-dd HH:mm:ss");

                extentReports = new ExtentReports();
                extentReports.attachReporter(sparkReporter);
                extentReports.setSystemInfo("Application Under Test", "FixMyFlat");
                extentReports.setSystemInfo("AUT URL", System.getProperty("app.url", "https://fixmyflat-software.vercel.app/"));
                extentReports.setSystemInfo("Framework", "Selenium WebDriver + TestNG + POM");
                extentReports.setSystemInfo("Java Version", System.getProperty("java.version"));
                extentReports.setSystemInfo("OS", System.getProperty("os.name"));

                LoggerUtility.info(ExtentManager.class,
                        "Initialized ExtentReports at: " + reportPath);
            } catch (Exception e) {
                LoggerUtility.error(ExtentManager.class,
                        "Failed to initialize ExtentReports: " + e.getMessage(), e);
            }
        }
        return extentReports;
    }

    public static ExtentTest createTest(String testName, String description) {
        ExtentReports extent = getInstance();
        ExtentTest test = extent.createTest(testName, description);
        TEST_THREAD_LOCAL.set(test);
        return test;
    }

    public static ExtentTest getTest() {
        return TEST_THREAD_LOCAL.get();
    }

    public static void removeTest() {
        TEST_THREAD_LOCAL.remove();
    }

    public static synchronized void flushReports() {
        if (extentReports != null) {
            extentReports.flush();
            LoggerUtility.info(ExtentManager.class, "ExtentReports flushed successfully.");
        }
    }
}
