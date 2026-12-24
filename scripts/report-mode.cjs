function reportMode() {
  const configuredMode = process.env.REPORT === undefined ? "allure" : process.env.REPORT;
  const mode = configuredMode === "default" ? "allure" : configuredMode;
  if (!["default", "cucumber", "allure"].includes(mode)) {
    throw new Error(`Unsupported JavaScript report mode "${mode}"; use default, cucumber, or allure (serenity is only available for the Serenity suite)`);
  }
  return mode;
}

module.exports = reportMode;
