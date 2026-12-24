package com.example.automation.playwright.steps;

import com.example.automation.playwright.dto.GreetingData;
import com.example.automation.playwright.support.ScenarioContext;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.testng.Assert;

public class SmokeSteps {
    private final ScenarioContext context;

    public SmokeSteps(ScenarioContext context) {
        this.context = context;
    }

    @Given("the automation fixture is open")
    public void openFixture() {
        context.greetingPage.open();
        Assert.assertEquals(context.greetingPage.heading(), "Automation fixture");
    }

    @Given("^the automation fixture is open with a (behavior|locator) defect$")
    public void openFixtureWithDefect(String defect) {
        context.greetingPage.open(defect);
        Assert.assertEquals(context.greetingPage.heading(), "Automation fixture");
    }

    @When("I greet {string}")
    public void greet(String name) {
        context.greetingPage.greet(new GreetingData(name));
    }

    @Then("I see {string}")
    public void checkGreeting(String expected) {
        Assert.assertEquals(context.greetingPage.result(), expected);
    }
}
