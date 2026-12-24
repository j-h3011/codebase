package com.example.automation.playwright.support;

import com.example.automation.playwright.po.GreetingPage;
import com.microsoft.playwright.Browser;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;

public class ScenarioContext {
    Playwright playwright;
    Browser browser;
    Page page;
    public GreetingPage greetingPage;
}
