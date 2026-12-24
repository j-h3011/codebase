const { defineConfig } = require("cypress");
const path = require("node:path");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const reportMode = require("../../scripts/report-mode.cjs");
const cypressOnFix = require("cypress-on-fix");
const { allureCypress } = require("allure-cypress/reporter");
const allure = reportMode() === "allure";

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.BASE_URL || "http://127.0.0.1:4173/",
    specPattern: "suites/cypress/Features/**/*.feature",
    supportFile: allure ? "suites/cypress/support/allure.js" : false,
    async setupNodeEvents(on, config) {
      on = cypressOnFix(on);
      await addCucumberPreprocessorPlugin(on, config);
      on("file:preprocessor", createBundler({
        plugins: [createEsbuildPlugin(config)],
      }));
      if (allure) {
        allureCypress(on, config, {
          resultsDir: path.resolve(__dirname, "../../reports/cypress/allure-results"),
        });
      }
      return config;
    },
  },
});
