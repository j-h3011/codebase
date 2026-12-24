const GreetingLocators = require("../locator/greeting-locators.cjs");

class GreetingPage {
  constructor(page) {
    this.page = page;
  }

  async open(defect) {
    const url = new URL(process.env.BASE_URL || "http://127.0.0.1:4173/");
    if (defect) {
      url.searchParams.append("fixtureFault", defect);
      if (defect === "locator") this.page.setDefaultTimeout(5000);
    }
    await this.page.goto(url.toString());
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

  async result() {
    const result = this.page.locator(GreetingLocators.result);
    await result.filter({ hasText: /.+/ }).waitFor();
    return result.textContent();
  }
}

module.exports = GreetingPage;
