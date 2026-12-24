const { Given, When, Then } = require("@cucumber/cucumber");
const assert = require("node:assert/strict");
const GreetingData = require("../dto/greeting.cjs");

Given("the automation fixture is open", async function () {
  await this.greetingPage.open();
  assert.equal(await this.greetingPage.heading(), "Automation fixture");
});

Given(/^the automation fixture is open with a (behavior|locator) defect$/, async function (defect) {
  await this.greetingPage.open(defect);
  assert.equal(await this.greetingPage.heading(), "Automation fixture");
});

When("I greet {string}", async function (name) {
  await this.greetingPage.greet(new GreetingData(name));
});

Then("I see {string}", async function (expected) {
  assert.equal(await this.greetingPage.result(), expected);
});
