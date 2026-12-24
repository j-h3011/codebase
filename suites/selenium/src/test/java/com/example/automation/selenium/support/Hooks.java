package com.example.automation.selenium.support;

import com.example.automation.selenium.po.GreetingPage;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.Scenario;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

public class Hooks {
    private final ScenarioContext context;

    public Hooks(ScenarioContext context) {
        this.context = context;
    }

    @Before
    public void startBrowser() {
        ChromeOptions options = new ChromeOptions();
        if (!"false".equalsIgnoreCase(System.getenv("HEADLESS"))) {
            options.addArguments("--headless=new");
        }
        context.driver = new ChromeDriver(options);
        context.greetingPage = new GreetingPage(context.driver);
    }

    @After
    public void stopBrowser(Scenario scenario) {
        try {
            if (scenario.isFailed() && context.driver != null) {
                byte[] screenshot = ((TakesScreenshot) context.driver).getScreenshotAs(OutputType.BYTES);
                scenario.attach(screenshot, "image/png", "Failure screenshot");
            }
        } finally {
            if (context.driver != null) {
                context.driver.quit();
            }
        }
    }
}
