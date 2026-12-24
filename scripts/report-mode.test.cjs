const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

function run(mode) {
  const env = { ...process.env };
  if (mode === undefined) delete env.REPORT;
  else env.REPORT = mode;
  return spawnSync(process.execPath, ["-e", "console.log(require('./scripts/report-mode.cjs')())"], {
    cwd: require("node:path").resolve(__dirname, ".."),
    encoding: "utf8",
    env,
  });
}

test("selects the default, Cucumber and Allure report modes", () => {
  for (const [mode, expected] of [[undefined, "default"], ["default", "default"], ["cucumber", "cucumber"], ["allure", "allure"]]) {
    const result = run(mode);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), expected);
  }
});

test("rejects unknown and empty report modes", () => {
  for (const mode of ["unknown", "", "serenity"]) {
    const result = run(mode);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Unsupported JavaScript report mode/);
  }
});
