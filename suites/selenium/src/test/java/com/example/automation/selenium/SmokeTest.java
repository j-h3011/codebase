package com.example.automation.selenium;

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;

@CucumberOptions(
    features = "src/test/resources/Features",
    glue = "com.example.automation.selenium",
    plugin = {"pretty", "html:target/cucumber-report.html", "json:target/cucumber-report.json"}
)
public class SmokeTest extends AbstractTestNGCucumberTests {
}
