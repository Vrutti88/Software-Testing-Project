package utilities;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

/**
 * Factory class responsible for initializing and configuring ChromeDriver instances.
 */
public final class DriverFactory {

    private DriverFactory() {
        // Utility class
    }

    /**
     * Creates a configured ChromeDriver instance.
     * Supports headless mode via system property -Dheadless=true (default: true for CI stability).
     */
    public static WebDriver createChromeDriver() {
        boolean headless = Boolean.parseBoolean(System.getProperty("headless", "true"));

        ChromeOptions options = new ChromeOptions();
        options.addArguments("--window-size=1440,900");
        options.addArguments("--disable-notifications");
        options.addArguments("--remote-allow-origins=*");

        if (headless) {
            options.addArguments("--headless=new");
            options.addArguments("--no-sandbox");
            options.addArguments("--disable-dev-shm-usage");
            options.addArguments("--disable-gpu");
        } else {
            options.addArguments("--start-maximized");
        }

        LoggerUtility.info(DriverFactory.class,
                "Initializing ChromeDriver (headless=" + headless + ")");

        WebDriver driver = new ChromeDriver(options);
        if (!headless) {
            driver.manage().window().maximize();
        }
        return driver;
    }
}
