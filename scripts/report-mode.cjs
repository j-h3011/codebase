function reportMode() {
  const mode = process.env.REPORT === undefined ? "default" : process.env.REPORT;
  if (!["default", "cucumber", "allure"].includes(mode)) {
    throw new Error(`Unsupported JavaScript report mode "${mode}"; use default, cucumber, or allure (serenity is only available for the Serenity suite)`);
  }
  return mode;
}

module.exports = reportMode;
