const GreetingLocators = require("../locator/greeting-locators.cjs");

class GreetingPage {
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto(process.env.BASE_URL || "http://127.0.0.1:4173/");
  }

  async heading() {
    const heading = this.page.locator(GreetingLocators.heading);
    await heading.waitFor({ state: "visible" });
    return heading.textContent();
  }

  async greet(data) {
    await this.page.locator(GreetingLocators.nameInput).fill(data.name);
    await this.page.locator(GreetingLocators.submit).click();
  }

  async result(expected) {
    const result = this.page.locator(GreetingLocators.result);
    await result.filter({ hasText: expected }).waitFor();
    return result.textContent();
  }
}

module.exports = GreetingPage;
