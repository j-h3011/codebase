package com.example.automation.playwright.support;

import com.example.automation.playwright.po.GreetingPage;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Playwright;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.Scenario;

public class Hooks {
    private final ScenarioContext context;

    public Hooks(ScenarioContext context) {
        this.context = context;
    }

    @Before
    public void startBrowser() {
        context.playwright = Playwright.create();
        boolean headless = !"false".equalsIgnoreCase(System.getenv("HEADLESS"));
        context.browser = context.playwright.chromium()
            .launch(new BrowserType.LaunchOptions().setHeadless(headless));
        context.page = context.browser.newPage();
        context.greetingPage = new GreetingPage(context.page);
    }

    @After
    public void stopBrowser(Scenario scenario) {
        try {
            if (scenario.isFailed() && context.page != null) {
                scenario.attach(context.page.screenshot(), "image/png", "Failure screenshot");
            }
        } finally {
            try {
                if (context.browser != null) {
                    context.browser.close();
                }
            } finally {
                if (context.playwright != null) {
                    context.playwright.close();
                }
            }
        }
    }
}
