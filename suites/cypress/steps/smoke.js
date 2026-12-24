import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { GreetingData } from "../dto/greeting";
import { greetingPage } from "../po/greeting-page";

Given("the automation fixture is open", () => {
  greetingPage.open();
  greetingPage.headingShouldBe("Automation fixture");
});

Given(/^the automation fixture is open with a (behavior|locator) defect$/, (defect) => {
  greetingPage.open(defect);
  greetingPage.headingShouldBe("Automation fixture");
});

When("I greet {string}", (name) => {
  greetingPage.greet(new GreetingData(name));
});

Then("I see {string}", (expected) => {
  greetingPage.resultShouldBe(expected);
});
