package com.example.automation.playwright;

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;

@CucumberOptions(
    features = "src/test/resources/Features",
    glue = "com.example.automation.playwright",
    plugin = {"pretty", "html:target/cucumber-report.html", "json:target/cucumber-report.json"}
)
public class SmokeTest extends AbstractTestNGCucumberTests {
}
