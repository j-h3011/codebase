module.exports = {
  default: {
    paths: ["suites/playwright-js/Features/**/*.feature"],
    require: ["suites/playwright-js/support/**/*.cjs", "suites/playwright-js/steps/**/*.cjs"],
    format: [
      "progress",
      "html:reports/playwright-js/cucumber-report.html",
      "json:reports/playwright-js/cucumber-report.json",
    ],
    publishQuiet: true,
  },
};
