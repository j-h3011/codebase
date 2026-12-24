const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const stageReport = require("./stage-pages.cjs");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(__dirname, "automation-pages-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function write(root, relative, contents) {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

const html = (body) => `<!doctype html><html><head><title>Report</title></head><body>${body}</body></html>`;
const cucumber = (name) => JSON.stringify([{ name, elements: [{ name, steps: [] }] }]);

test("stages Cucumber reports for Java and JavaScript suites", (t) => {
  const root = fixture(t);
  write(root, "suites/selenium/target/cucumber-report.html", html("selenium"));
  write(root, "reports/cypress/cucumber-report.html", html("cypress"));
  write(root, "suites/selenium/target/cucumber-report.json", cucumber("selenium"));
  write(root, "reports/cypress/cucumber-report.json", cucumber("cypress"));
  stageReport(root, "selenium", "default");
  stageReport(root, "cypress", "cucumber");
  assert.match(fs.readFileSync(path.join(root, "site/selenium/index.html"), "utf8"), /name="self-heal-report" content="v1"/);
  assert.match(fs.readFileSync(path.join(root, "site/cypress/index.html"), "utf8"), /cypress/);
  assert.equal(fs.readFileSync(path.join(root, "site/cypress/results/cucumber-report.json"), "utf8"), cucumber("cypress"));
  assert.equal(fs.readFileSync(path.join(root, "site/cypress/results/self-heal.json"), "utf8"), cucumber("cypress"));
  assert.match(fs.readFileSync(path.join(root, "site/selenium/results/index.html"), "utf8"), /cucumber-report\.json/);
});

test("stages Serenity and Allure reports with their assets", (t) => {
  const root = fixture(t);
  write(root, "suites/serenity/target/site/serenity/index.html", html("serenity"));
  write(root, "suites/serenity/target/site/serenity/assets/style.css", "style");
  write(root, "suites/serenity/target/site/serenity/outcome.json", JSON.stringify({ name: "Scenario", result: "FAILURE", testSteps: [] }));
  write(root, "suites/serenity/target/site/serenity/other.json", "{}");
  write(root, "reports/playwright-java/allure/index.html", html("allure"));
  write(root, "reports/playwright-java/allure/data/result.json", "{}");
  write(root, "suites/playwright-java/target/allure-results/first-result.json", JSON.stringify({
    uuid: "first", name: "Fails", fullName: "spec.js", status: "failed",
    statusDetails: { message: "Missing element", trace: "at spec.js:5" },
  }));
  write(root, "suites/playwright-java/target/allure-results/second-result.json", JSON.stringify({ uuid: "second", name: "Passes", status: "passed" }));
  write(root, "suites/playwright-java/target/allure-results/screen.png", "attachment");
  stageReport(root, "serenity", "default");
  stageReport(root, "playwright-java", "allure");
  assert.equal(fs.readFileSync(path.join(root, "site/serenity/assets/style.css"), "utf8"), "style");
  assert.equal(fs.readFileSync(path.join(root, "site/playwright-java/data/result.json"), "utf8"), "{}");
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, "site/serenity/results/serenity-outcomes.json"))).length, 1);
  const suite = JSON.parse(fs.readFileSync(path.join(root, "site/playwright-java/data/suites.json")));
  assert.deepEqual(suite.children.map((entry) => entry.status), ["failed", "passed"]);
  const detail = JSON.parse(fs.readFileSync(path.join(root, "site/playwright-java/data/test-cases", `${suite.children[0].uid}.json`)));
  assert.equal(detail.statusDetails.trace, "at spec.js:5");
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, "site/playwright-java/results/self-heal.json")))[0].statusDetails.trace, "at spec.js:5");
  assert.equal(fs.readFileSync(path.join(root, "site/playwright-java/results/allure-results/screen.png"), "utf8"), "attachment");
  assert.match(fs.readFileSync(path.join(root, "site/playwright-java/results/index.html"), "utf8"), /screen\.png/);
});

test("stages the Cucumber report when explicitly selected for Serenity", (t) => {
  const root = fixture(t);
  write(root, "suites/serenity/target/cucumber-report.html", html("cucumber"));
  write(root, "suites/serenity/target/cucumber-report.json", cucumber("Scenario"));
  stageReport(root, "serenity", "cucumber");
  assert.match(fs.readFileSync(path.join(root, "site/serenity/index.html"), "utf8"), /cucumber/);
});

test("stages JavaScript Allure results and preserves existing suite data", (t) => {
  const root = fixture(t);
  write(root, "reports/cypress/allure/index.html", html("viewer"));
  const existing = '{"children":[{"uid":"a","name":"A","status":"passed"}]}';
  write(root, "reports/cypress/allure/data/suites.json", existing);
  write(root, "reports/cypress/allure-results/a-result.json", '{"uuid":"a","name":"A","status":"passed"}');
  stageReport(root, "cypress", "allure");
  assert.equal(fs.readFileSync(path.join(root, "site/cypress/data/suites.json"), "utf8"), existing);
  assert.ok(fs.existsSync(path.join(root, "site/cypress/results/allure-results/a-result.json")));
});

test("rejects incompatible existing Allure suite data instead of publishing a broken link", (t) => {
  const root = fixture(t);
  write(root, "reports/cypress/allure/index.html", "viewer");
  write(root, "reports/cypress/allure/data/suites.json", '{"children":[]}');
  write(root, "reports/cypress/allure-results/a-result.json", '{"name":"A","status":"passed"}');
  assert.throws(() => stageReport(root, "cypress", "allure"), /not supported/);
});

test("fails staging when structured results are missing, malformed or too large", (t) => {
  const root = fixture(t);
  write(root, "reports/cypress/cucumber-report.html", "viewer");
  assert.throws(() => stageReport(root, "cypress", "cucumber"), /ENOENT/);
  fs.rmSync(path.join(root, "site"), { recursive: true, force: true });
  write(root, "reports/cypress/cucumber-report.json", "{}");
  assert.throws(() => stageReport(root, "cypress", "cucumber"), /Invalid or empty Cucumber/);
  fs.rmSync(path.join(root, "site"), { recursive: true, force: true });
  write(root, "reports/cypress/cucumber-report.json", " ".repeat(2 * 1024 * 1024 + 1));
  assert.throws(() => stageReport(root, "cypress", "cucumber"), /2 MB/);
});

test("rejects unsupported selections and missing report entries", (t) => {
  const root = fixture(t);
  assert.throws(() => stageReport(root, "selenium", "serenity"), /Unsupported/);
  assert.throws(() => stageReport(root, "other", "allure"), /Unsupported/);
  assert.throws(() => stageReport(root, "cypress", "allure"), /ENOENT/);
});
