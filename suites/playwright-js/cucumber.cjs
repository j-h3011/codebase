const reportMode = require("../../scripts/report-mode.cjs");
const allure = reportMode() === "allure";

module.exports = {
  default: {
    paths: ["suites/playwright-js/Features/**/*.feature"],
    require: ["suites/playwright-js/support/**/*.cjs", "suites/playwright-js/steps/**/*.cjs"],
    format: [
      "progress",
      "html:reports/playwright-js/cucumber-report.html",
      "json:reports/playwright-js/cucumber-report.json",
      ...(allure ? ["allure-cucumberjs/reporter"] : []),
    ],
    ...(allure ? { formatOptions: { resultsDir: "reports/playwright-js/allure-results" } } : {}),
    publishQuiet: true,
  },
};
