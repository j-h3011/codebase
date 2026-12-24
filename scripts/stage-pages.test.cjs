const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const stageReport = require("./stage-pages.cjs");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "automation-pages-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function write(root, relative, contents) {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

test("stages Cucumber reports for Java and JavaScript suites", (t) => {
  const root = fixture(t);
  write(root, "suites/selenium/target/cucumber-report.html", "selenium");
  write(root, "reports/cypress/cucumber-report.html", "cypress");
  stageReport(root, "selenium", "default");
  stageReport(root, "cypress", "cucumber");
  assert.equal(fs.readFileSync(path.join(root, "site/selenium/index.html"), "utf8"), "selenium");
  assert.equal(fs.readFileSync(path.join(root, "site/cypress/index.html"), "utf8"), "cypress");
});

test("stages Serenity and Allure reports with their assets", (t) => {
  const root = fixture(t);
  write(root, "suites/serenity/target/site/serenity/index.html", "serenity");
  write(root, "suites/serenity/target/site/serenity/assets/style.css", "style");
  write(root, "reports/playwright-java/allure/index.html", "allure");
  write(root, "reports/playwright-java/allure/data/result.json", "{}");
  stageReport(root, "serenity", "default");
  stageReport(root, "playwright-java", "allure");
  assert.equal(fs.readFileSync(path.join(root, "site/serenity/assets/style.css"), "utf8"), "style");
  assert.equal(fs.readFileSync(path.join(root, "site/playwright-java/data/result.json"), "utf8"), "{}");
});

test("stages the Cucumber report when explicitly selected for Serenity", (t) => {
  const root = fixture(t);
  write(root, "suites/serenity/target/cucumber-report.html", "cucumber");
  stageReport(root, "serenity", "cucumber");
  assert.equal(fs.readFileSync(path.join(root, "site/serenity/index.html"), "utf8"), "cucumber");
});

test("rejects unsupported selections and missing report entries", (t) => {
  const root = fixture(t);
  assert.throws(() => stageReport(root, "selenium", "serenity"), /Unsupported/);
  assert.throws(() => stageReport(root, "other", "allure"), /Unsupported/);
  assert.throws(() => stageReport(root, "cypress", "allure"), /ENOENT/);
});
