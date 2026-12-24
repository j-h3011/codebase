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
        driver.get(System.getenv().getOrDefault("BASE_URL", "http://127.0.0.1:4173/"));
    }

    public String heading() {
        return driver.findElement(GreetingLocators.HEADING).getText();
    }

    public void greet(GreetingData data) {
        driver.findElement(GreetingLocators.NAME).sendKeys(data.name());
        driver.findElement(GreetingLocators.SUBMIT).click();
    }

    public String result(String expected) {
        new WebDriverWait(driver, Duration.ofSeconds(10))
            .until(ExpectedConditions.textToBe(GreetingLocators.RESULT, expected));
        return driver.findElement(GreetingLocators.RESULT).getText();
    }
}
