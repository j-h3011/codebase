const { Before, After, Status, setDefaultTimeout } = require("@cucumber/cucumber");
const { chromium } = require("playwright");
const GreetingPage = require("../po/greeting-page.cjs");

setDefaultTimeout(30 * 1000);

Before(async function () {
  this.browser = await chromium.launch({ headless: process.env.HEADLESS !== "false" });
  this.page = await this.browser.newPage();
  this.greetingPage = new GreetingPage(this.page);
});

After(async function ({ result }) {
  try {
    if (result?.status === Status.FAILED && this.page) {
      await this.attach(await this.page.screenshot(), "image/png");
    }
  } finally {
    if (this.browser) await this.browser.close();
  }
});
