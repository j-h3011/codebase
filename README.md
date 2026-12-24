# Self-heal automation starter

Independent browser automation examples for an application under test:

| Suite | Language | Runner | Command |
| --- | --- | --- | --- |
| Selenium WebDriver | Java | Cucumber / TestNG | `mvn -pl suites/selenium test` |
| Serenity BDD | Java | Cucumber / JUnit | `mvn -pl suites/serenity verify` |
| Playwright JS | JavaScript | Cucumber | `npm run test:playwright` |
| Playwright Java | Java | Cucumber / TestNG | `mvn -pl suites/playwright-java test` |
| Cypress | JavaScript | Cucumber | `npm run test:cypress` |

These are starter tests, **not self-healing implementations**. Each suite tests
the same local fixture, so the repository can be exercised before details of
the self-heal application are available. Replace the sample scenarios and
selectors with application-specific behavior before targeting that application.

## Suite structure

Each suite separates the same responsibilities:

- `Features`: Gherkin scenarios.
- `steps`: step definitions that describe the scenario and call page objects.
- `po`: page objects containing browser interactions.
- `locator`: selectors used by page objects.
- `dto`: data passed to page objects.

The Java packages are under `src/test/java`, with `Features` under
`src/test/resources`; the JavaScript folders are directly under their suite.
The Selenium and both Playwright suites also have a `support` folder for
scenario-scoped browser setup and cleanup.

## Prerequisites

- Node.js 22, 24, or 26+ and npm.
- JDK 25 and Maven 3.9+ for the Java suites.
- Google Chrome for Selenium, Serenity and Cypress. Selenium Manager obtains the
  matching ChromeDriver when needed.
- Network access to install the dependencies and browser binaries.

From the repository root, install the JavaScript dependencies and the
Playwright Chromium browser:

```sh
npm ci
npx cypress install
npx playwright install chromium
```

The explicit Cypress install also works with npm configurations that block
dependency lifecycle scripts. Playwright Java installs its browser on first
use; on Linux, install the required system dependencies as described in the
[Playwright Java CI documentation](https://playwright.dev/java/docs/ci).

In a separate terminal, start the fixture and leave it running:

```sh
npm run fixture
```

Run any of the commands in the table from the repository root. The fixture
listens on `http://127.0.0.1:4173/`. To use another port, set `PORT` for the
fixture and set `BASE_URL` to the corresponding URL in the test terminal.
For example, in PowerShell:

```powershell
$env:PORT = "4174"
npm run fixture
# In a second terminal:
$env:BASE_URL = "http://127.0.0.1:4174/"
npm run test:playwright
```

All suites use `BASE_URL` if set. The example scenarios expect the fixture's
heading, form and result at that URL; changing only the URL will not make
them compatible with another application. Do not put credentials in the
repository. Selenium and Playwright run headless by default; set
`HEADLESS=false` to show their browser. Cypress runs Chrome headlessly.
Serenity's Chrome options are in
`suites/serenity/src/test/resources/serenity.conf`.

## Reports

| Suite | HTML report | Machine-readable results |
| --- | --- | --- |
| Selenium | `suites/selenium/target/cucumber-report.html` | `suites/selenium/target/cucumber-report.json` and `suites/selenium/target/surefire-reports/` |
| Serenity | `suites/serenity/target/site/serenity/index.html` | `suites/serenity/target/failsafe-reports/` and Serenity results in `suites/serenity/target/site/serenity/` |
| Playwright JS | `reports/playwright-js/cucumber-report.html` | `reports/playwright-js/cucumber-report.json` |
| Playwright Java | `suites/playwright-java/target/cucumber-report.html` | `suites/playwright-java/target/cucumber-report.json` and `suites/playwright-java/target/surefire-reports/` |
| Cypress | `reports/cypress/cucumber-report.html` | `reports/cypress/cucumber-report.json` |

Use `mvn -pl suites/serenity verify` to run Serenity and generate its report,
including on test failure. Serenity runs during Maven's integration-test phase,
so `mvn test` does not run that suite. The verify command still fails when a
test fails.
Selenium and both Playwright suites attach a screenshot to their Cucumber
reports when a scenario fails. Cypress attaches failure screenshots to its
Cucumber report and also saves them under `cypress/screenshots/`. Serenity
includes its own screenshots in its report.

The GitHub Actions workflow runs all five examples against the local fixture
and uploads reports as `reports-<suite>` artifacts, including after failures.
It does not access the self-heal application or require application secrets.
Reports and screenshots may contain application data; handle them accordingly.
