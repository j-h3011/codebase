const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const suites = ["selenium", "serenity", "playwright-js", "playwright-java", "cypress"];
const modes = ["default", "cucumber", "serenity", "allure"];
const maxJsonBytes = 2 * 1024 * 1024;

function writeJson(file, value) {
  const content = JSON.stringify(value);
  if (Buffer.byteLength(content) > maxJsonBytes) {
    throw new Error(`Structured report exceeds the Self Heal 2 MB limit: ${file}`);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function readJson(file) {
  if (fs.statSync(file).size > maxJsonBytes) throw new Error(`Structured report exceeds the Self Heal 2 MB limit: ${file}`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeResultsIndex(destination, links) {
  const escape = (text) => String(text).replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const items = links.map(({ href, label }) => `<li><a href="${escape(href)}">${escape(label)}</a></li>`).join("\n");
  fs.writeFileSync(path.join(destination, "results", "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Structured results</title></head><body><h1>Structured results</h1><p><a href="../">Back to report</a></p><ul>${items}</ul></body></html>`);
}

function markReportEntry(destination) {
  const file = path.join(destination, "index.html");
  const html = fs.readFileSync(file, "utf8");
  if (!/<head\b[^>]*>/i.test(html) || /<meta\b[^>]*\bname\s*=\s*["']self-heal-report["']/i.test(html)) {
    throw new Error("Cannot add the Self Heal marker to this report HTML.");
  }
  fs.writeFileSync(file, html.replace(/<head\b[^>]*>/i, '$&\n<meta name="self-heal-report" content="v1">'));
}

function stageAllureData(root, suite, destination, javaSuite) {
  const source = javaSuite
    ? path.join(root, "suites", suite, "target", "allure-results")
    : path.join(root, "reports", suite, "allure-results");
  const files = fs.readdirSync(source).filter((name) => name.endsWith("-result.json")).sort();
  if (!files.length) throw new Error(`No Allure result JSON files found in ${source}`);

  const resultsDirectory = path.join(destination, "results", "allure-results");
  fs.cpSync(source, resultsDirectory, { recursive: true });
  const children = [];
  const details = [];
  const selfHealResults = [];
  for (const name of files) {
    const result = readJson(path.join(source, name));
    if (!result || typeof result !== "object" || typeof result.name !== "string" ||
        typeof result.status !== "string" || !result.status) {
      throw new Error(`Invalid Allure result: ${name}`);
    }
    const uid = crypto.createHash("sha256").update(name).digest("hex");
    const statusDetails = result.statusDetails && typeof result.statusDetails === "object" ? result.statusDetails : {};
    children.push({ uid, name: result.name, fullName: result.fullName || "", status: result.status });
    details.push({ uid, fullName: result.fullName || "", statusDetails });
    selfHealResults.push({ uuid: uid, name: result.name, fullName: result.fullName || "", status: result.status, statusDetails });
  }
  writeJson(path.join(destination, "results", "self-heal.json"), selfHealResults);

  // Allure 3's viewer does not provide the Allure 2 suite endpoint used by Self Heal.
  const suitePath = path.join(destination, "data", "suites.json");
  if (fs.existsSync(suitePath)) {
    const hasTests = (node) => {
      if (!node || typeof node !== "object") return false;
      const children = Array.isArray(node.children) ? node.children : [];
      return !!(node.status && (node.uid || node.uuid || node.fullName || !children.length)) || children.some(hasTests);
    };
    const existing = readJson(suitePath);
    if (!Array.isArray(existing.children) || !hasTests(existing)) {
      throw new Error("Existing Allure suite data is not supported by Self Heal.");
    }
  } else {
    const detailsDirectory = path.join(destination, "data", "test-cases");
    if (fs.existsSync(detailsDirectory)) throw new Error("Cannot add Self Heal data: test-cases already exists.");
    writeJson(suitePath, { children });
    for (const detail of details) writeJson(path.join(detailsDirectory, `${detail.uid}.json`), detail);
  }
  const links = fs.readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ name }) => ({ href: `allure-results/${encodeURIComponent(name)}`, label: name }));
  writeResultsIndex(destination, links);
}

function stageCucumberData(root, suite, destination, javaSuite) {
  const source = javaSuite
    ? path.join(root, "suites", suite, "target", "cucumber-report.json")
    : path.join(root, "reports", suite, "cucumber-report.json");
  const data = readJson(source);
  if (!Array.isArray(data) || !data.some((feature) => {
    const scenarios = feature && (feature.elements || feature.scenarios);
    return Array.isArray(scenarios) && scenarios.some((scenario) => scenario && scenario.type !== "background");
  })) throw new Error(`Invalid or empty Cucumber JSON report: ${source}`);
  writeJson(path.join(destination, "results", "cucumber-report.json"), data);
  writeJson(path.join(destination, "results", "self-heal.json"), data);
  writeResultsIndex(destination, [{ href: "cucumber-report.json", label: "Cucumber JSON report" }]);
}

function stageSerenityData(source, destination) {
  const outcomes = fs.readdirSync(source).filter((name) => name.endsWith(".json")).sort()
    .map((name) => readJson(path.join(source, name)))
    .filter((data) => data && typeof data === "object" && Array.isArray(data.testSteps));
  if (!outcomes.length) throw new Error(`No Serenity outcome JSON files found in ${source}`);
  writeJson(path.join(destination, "results", "serenity-outcomes.json"), outcomes);
  writeJson(path.join(destination, "results", "self-heal.json"), outcomes);
  writeResultsIndex(destination, [{ href: "serenity-outcomes.json", label: "Serenity outcome JSON" }]);
}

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
  if (fs.existsSync(path.join(destination, "results"))) {
    throw new Error("Cannot stage structured results: report already contains a results directory.");
  }
  fs.mkdirSync(path.join(destination, "results"));
  if (mode === "allure") stageAllureData(root, suite, destination, javaSuite);
  else if (directory) stageSerenityData(source, destination);
  else stageCucumberData(root, suite, destination, javaSuite);
  markReportEntry(destination);
}

if (require.main === module) {
  stageReport(process.cwd(), process.argv[2], process.argv[3]);
}

module.exports = stageReport;
