package com.example.automation.serenity.steps;

import com.example.automation.serenity.dto.GreetingData;
import com.example.automation.serenity.po.GreetingPage;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import net.serenitybdd.annotations.Managed;
import org.junit.Assert;
import org.openqa.selenium.WebDriver;

public class SmokeSteps {
    @Managed(driver = "chrome")
    WebDriver driver;
    private GreetingPage greetingPage;

    @Given("the automation fixture is open")
    public void openFixture() {
        greetingPage = new GreetingPage(driver);
        greetingPage.open();
        Assert.assertEquals("Automation fixture", greetingPage.heading());
    }

    @Given("^the automation fixture is open with a (behavior|locator) defect$")
    public void openFixtureWithDefect(String defect) {
        greetingPage = new GreetingPage(driver);
        greetingPage.open(defect);
        Assert.assertEquals("Automation fixture", greetingPage.heading());
    }

    @When("I greet {string}")
    public void greet(String name) {
        greetingPage.greet(new GreetingData(name));
    }

    @Then("I see {string}")
    public void checkGreeting(String expected) {
        Assert.assertEquals(expected, greetingPage.result());
    }
}
