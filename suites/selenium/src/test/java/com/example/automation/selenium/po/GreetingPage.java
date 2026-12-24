package com.example.automation.selenium.po;

import com.example.automation.selenium.dto.GreetingData;
import com.example.automation.selenium.locator.GreetingLocators;
import java.time.Duration;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class GreetingPage {
    private final WebDriver driver;

    public GreetingPage(WebDriver driver) {
        this.driver = driver;
    }

    public void open() {
        open(null);
    }

    public void open(String defect) {
        String base = System.getenv().getOrDefault("BASE_URL", "http://127.0.0.1:4173/");
        if (defect != null) {
            String[] parts = base.split("#", 2);
            base = parts[0] + (parts[0].contains("?") ? "&" : "?") + "fixtureFault=" + defect;
            if (parts.length == 2) {
                base += "#" + parts[1];
            }
        }
        driver.get(base);
    }

    public String heading() {
        return driver.findElement(GreetingLocators.HEADING).getText();
    }

    public void greet(GreetingData data) {
        driver.findElement(GreetingLocators.NAME).sendKeys(data.name());
        driver.findElement(GreetingLocators.SUBMIT).click();
    }

    public String result() {
        new WebDriverWait(driver, Duration.ofSeconds(10))
            .until(ExpectedConditions.not(ExpectedConditions.textToBe(GreetingLocators.RESULT, "")));
        return driver.findElement(GreetingLocators.RESULT).getText();
    }
}
