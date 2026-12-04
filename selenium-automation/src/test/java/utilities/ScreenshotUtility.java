package utilities;

import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Captures browser screenshots on test failures and stores them in reports/screenshots/.
 */
public final class ScreenshotUtility {

    private static final DateTimeFormatter TIMESTAMP_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss_SSS");

    private ScreenshotUtility() {
        // Utility class
    }

    /**
     * Resolves the reports base directory consistently whether executed from selenium-automation/ or project root.
     */
    public static Path getReportsBaseDir() {
        String configured = System.getProperty("reports.dir");
        if (configured != null && !configured.isBlank()) {
            return Paths.get(configured).toAbsolutePath().normalize();
        }
        Path parentReports = Paths.get("..", "reports").toAbsolutePath().normalize();
        if (Files.exists(parentReports) || Files.exists(Paths.get("pom.xml"))) {
            return parentReports;
        }
        return Paths.get("reports").toAbsolutePath().normalize();
    }

    /**
     * Captures a PNG screenshot for a failed test without masking the original test failure.
     *
     * @param driver   Active WebDriver instance
     * @param testName Name or ID of the test case
     * @return Absolute path to the saved screenshot, or null if capture failed
     */
    public static String captureScreenshot(WebDriver driver, String testName) {
        if (driver == null) {
            LoggerUtility.warn(ScreenshotUtility.class,
                    "Skipping screenshot capture for " + testName + ": WebDriver is null.");
            return null;
        }

        try {
            Path screenshotsDir = getReportsBaseDir().resolve("screenshots");
            Files.createDirectories(screenshotsDir);

            String safeName = (testName == null ? "unknown_test" : testName)
                    .replaceAll("[^a-zA-Z0-9_-]", "_");
            String timestamp = LocalDateTime.now().format(TIMESTAMP_FORMAT);
            String fileName = safeName + "_" + timestamp + ".png";
            Path destination = screenshotsDir.resolve(fileName);

            File srcFile = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
            Files.copy(srcFile.toPath(), destination, StandardCopyOption.REPLACE_EXISTING);

            LoggerUtility.info(ScreenshotUtility.class,
                    "Failure screenshot saved: " + destination);
            return destination.toAbsolutePath().toString();
        } catch (Exception e) {
            // Preserve the original test failure even if screenshot capture fails
            LoggerUtility.error(ScreenshotUtility.class,
                    "Failed to capture screenshot for test " + testName + ": " + e.getMessage(), e);
            return null;
        }
    }
}
