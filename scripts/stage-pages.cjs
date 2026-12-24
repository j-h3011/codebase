const fs = require("node:fs");
const path = require("node:path");

const suites = ["selenium", "serenity", "playwright-js", "playwright-java", "cypress"];
const modes = ["default", "cucumber", "serenity", "allure"];

function stageReport(root, suite, mode) {
  if (!suites.includes(suite) || !modes.includes(mode) || (mode === "serenity" && suite !== "serenity")) {
    throw new Error(`Unsupported suite/report combination: ${suite}/${mode}`);
  }

  const destination = path.join(root, "site", suite);
  const javaSuite = ["selenium", "serenity", "playwright-java"].includes(suite);
  let source;
  let directory = false;
  if (mode === "allure") {
    source = path.join(root, "reports", suite, "allure");
    directory = true;
  } else if (suite === "serenity" && mode !== "cucumber") {
    source = path.join(root, "suites", suite, "target", "site", "serenity");
    directory = true;
  } else {
    source = javaSuite
      ? path.join(root, "suites", suite, "target", "cucumber-report.html")
      : path.join(root, "reports", suite, "cucumber-report.html");
  }

  const entry = directory ? path.join(source, "index.html") : source;
  if (!fs.statSync(entry).isFile()) {
    throw new Error(`Report entry is not a file: ${entry}`);
  }
  fs.mkdirSync(destination, { recursive: true });
  if (directory) {
    fs.cpSync(source, destination, { recursive: true });
  } else {
    fs.copyFileSync(source, path.join(destination, "index.html"));
  }
}

if (require.main === module) {
  stageReport(process.cwd(), process.argv[2], process.argv[3]);
}

module.exports = stageReport;
