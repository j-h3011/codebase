package com.example.automation.serenity.locator;

import org.openqa.selenium.By;

public final class GreetingLocators {
    public static final By HEADING = By.tagName("h1");
    public static final By NAME = By.id("name");
    public static final By SUBMIT = By.cssSelector("button[type='submit']");
    public static final By RESULT = By.id("result");

    private GreetingLocators() {
    }
}
