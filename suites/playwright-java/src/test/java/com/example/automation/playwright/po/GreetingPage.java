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
            if ("locator".equals(defect)) {
                page.setDefaultTimeout(5000);
            }
        }
        page.navigate(base);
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

    public String result() {
        Locator result = page.locator(GreetingLocators.RESULT);
        assertThat(result).not().hasText("");
        return result.textContent();
    }
}
