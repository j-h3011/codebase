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

## Intentional failures

Each suite has five scenarios: three passing examples and two tagged
`@expected-failure`. The local fixture's `fixtureFault` query parameter
simulates either a wrong greeting (`@behavior-defect`) or a changed input ID
(`@locator-defect`). In the latter case the form still works with the new ID,
but the test's original locator is stale.

The normal suite commands and GitHub Actions intentionally run all five:
**each suite exits unsuccessfully with two failures**, so the self-heal
application can consume the real failures and reports. These defect scenarios
require the supplied local fixture; another `BASE_URL` must implement the same
fault parameter to reproduce them.
In Allure, the locator error is reported as `broken` for Selenium, Serenity and
both Playwright suites, and as `failed` for Cypress; consumers should handle
both statuses.

To run only the three passing scenarios, filter out the expected failures:

```powershell
mvn -pl suites/selenium "-Dcucumber.filter.tags=not @expected-failure" test
mvn -pl suites/serenity "-Dcucumber.filter.tags=not @expected-failure" verify
mvn -pl suites/playwright-java "-Dcucumber.filter.tags=not @expected-failure" test
npm run test:playwright -- --tags "not @expected-failure"
npm run test:cypress -- --expose "tags=not @expected-failure"
```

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

- Node.js 22.18+, 24, or 26+ and npm.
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

### GitHub Pages

Each suite runs in its own matrix job. After all five finish, the workflow
publishes their selected HTML reports to GitHub Pages, even when tests fail.
The deployment job's **Actions summary** and site index link to each report and
its browsable `results/` folder. Publication requires all five reports and their
structured results; missing or invalid data prevents deployment rather than
replacing the previous site with an incomplete one. Pull requests and
non-default branches upload artifacts but do not deploy.

Paste any suite's report URL (`<suite>/` or `<suite>/index.html`) into an
updated Self Heal application for Allure, Cucumber, or Serenity failure details.
The report HTML points Self Heal to the same-folder `results/self-heal.json`;
the HTML remains the normal browsable report. Allure's complete generated
report stays at `<suite>/`, with original result files and attachments linked
under `<suite>/results/`. Allure compatibility results are built from raw
result files, so retries are counted as separate results. For Cucumber and
Serenity, `results/` also links to the original Cucumber JSON or combined
Serenity outcome JSON. Self Heal limits each structured response to 2 MB;
staging fails if the compatibility JSON exceeds that limit. Error messages and
stack traces are available only when recorded by the reporter; some Cucumber
reporters provide an error message without a separate stack trace.

An administrator must enable **Settings > Pages > Build and deployment >
Source: GitHub Actions**. GitHub Pages for private repositories requires an
eligible GitHub plan. **Pages sites can be publicly accessible even when the
repository is private**: reports, raw results, attachments, screenshots, and
test data must be safe to publish. If not, do not enable Pages; use the workflow
artifacts instead.

The site contains the latest successful deployment, not a history of runs.
The workflow's test jobs still fail for the two intentional failure scenarios.

### Choosing a report

Select a reporter using `-Dreport=<name>` for Maven, or `REPORT=<name>`
for JavaScript. Existing reports are retained alongside the selected report.

| Value | Availability | Result |
| --- | --- | --- |
| `default` | All suites | Allure (backward-compatible alias for the default). |
| `cucumber` | All suites | Cucumber HTML and JSON; Serenity also retains its native report. |
| `serenity` | Serenity suite only | Serenity's native report. Other suites reject this value. |
| `allure` | All suites | Allure results (the default when omitted). |

For example:

```powershell
mvn -pl suites/selenium "-Dreport=cucumber" test
mvn -pl suites/serenity "-Dreport=serenity" verify
$env:REPORT = "cucumber"
npm run test:playwright
npm run test:cypress
Remove-Item Env:\REPORT
```

In bash, use `REPORT=cucumber npm run test:playwright` (or `test:cypress`).
Unsupported report values fail rather than falling back silently. Serenity's
native reporter is part of the Serenity framework; it is not available as a
standalone reporter for the other suites.

### Allure reports

Allure is the default report. Maven suites and JavaScript suites record Allure
results when `report` or `REPORT` is omitted. It can also be selected explicitly:

```powershell
mvn -pl suites/selenium "-Dreport=allure" clean test
mvn -pl suites/serenity "-Dreport=allure" clean verify
mvn -pl suites/playwright-java "-Dreport=allure" clean test
$env:REPORT = "allure"
npm run test:playwright
npm run test:cypress
Remove-Item Env:\REPORT
```

In bash, use `REPORT=allure npm run test:playwright` (or `test:cypress`).
Maven's `clean` removes previous Java results; JavaScript results accumulate in
`reports/<suite>/allure-results`, so remove that suite's result directory
before a fresh run if historical results are not wanted.

Generate and open an HTML report after running a suite:

```sh
npx allure generate suites/selenium/target/allure-results --output reports/selenium/allure --clean
npx allure generate suites/serenity/target/allure-results --output reports/serenity/allure --clean
npx allure generate suites/playwright-java/target/allure-results --output reports/playwright-java/allure --clean
npx allure generate reports/playwright-js/allure-results --output reports/playwright-js/allure --clean
npx allure generate reports/cypress/allure-results --output reports/cypress/allure --clean
```

Open the generated `index.html` through a local HTTP server. Generate each
suite separately: identical scenarios from different suites can otherwise be
treated as retries. Allure result directories may contain screenshots and
other sensitive test data. Serenity's own screenshots remain in its Serenity
report and are not automatically attached to its Allure results.

The GitHub Actions workflow offers the same choices when manually dispatched.
Choosing `serenity` uses Serenity's native report for that suite and the
default reports for the other four. Allure reports and raw results are
uploaded with each suite's artifact.
