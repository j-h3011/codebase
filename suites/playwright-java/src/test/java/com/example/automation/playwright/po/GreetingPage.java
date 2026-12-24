package com.example.automation.playwright.po;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

import com.example.automation.playwright.dto.GreetingData;
import com.example.automation.playwright.locator.GreetingLocators;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;

public class GreetingPage {
    private final Page page;

    public GreetingPage(Page page) {
        this.page = page;
    }

    public void open() {
        page.navigate(System.getenv().getOrDefault("BASE_URL", "http://127.0.0.1:4173/"));
    }

    public String heading() {
        Locator heading = page.locator(GreetingLocators.HEADING);
        assertThat(heading).isVisible();
        return heading.textContent();
    }

    public void greet(GreetingData data) {
        page.locator(GreetingLocators.NAME).fill(data.name());
        page.locator(GreetingLocators.SUBMIT).click();
    }

    public String result(String expected) {
        Locator result = page.locator(GreetingLocators.RESULT);
        assertThat(result).hasText(expected);
        return result.textContent();
    }
}
