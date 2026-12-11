# web-playwright-mcp-demo

End-to-end tests for [jackinthebox.com](https://www.jackinthebox.com/) written with [Playwright](https://playwright.dev/) and TypeScript.

## Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | 20 or newer (LTS recommended) | CI uses the current LTS (`lts/*`). |
| npm | Bundled with Node.js | Used to install dependencies from `package-lock.json`. |
| Git | Any recent version | To clone the repository. |
| [Playwright](https://playwright.dev/) | 1.56+ (installed via npm) | Provided by `@playwright/test`; no global install needed. |
| Browser binaries | Installed by Playwright | Chromium is the only configured project. |

Optional:

- [VS Code](https://code.visualstudio.com/) with the Playwright extension, for running and debugging tests from the editor.
- An editor with TypeScript support.

## Environment setup

1. **Clone the repository**

   ```bash
   git clone <repository-url> web-playwright-mcp-demo
   cd web-playwright-mcp-demo
   ```

2. **Check your Node.js version**

   ```bash
   node --version   # should print v20.x or newer
   ```

3. **Install project dependencies**

   ```bash
   npm ci
   ```

   Use `npm ci` rather than `npm install` so the exact versions in `package-lock.json` are installed.

4. **Install the Playwright browser(s)**

   ```bash
   npx playwright install chromium
   ```

   On Linux, also install the system libraries the browser needs:

   ```bash
   npx playwright install --with-deps chromium
   ```

5. **Verify the setup** (optional)

   ```bash
   npx playwright --version
   ```

There are no environment variables or secrets required to run the current tests. The base URL is set in `playwright.config.ts`. Do not commit `.env` files, credentials, or `storage-state.json`.

## Running the tests

The following npm scripts are defined in `package.json`:

| Script | Command | What it does |
| --- | --- | --- |
| `npm test` | `playwright test` | Runs all tests headless (default). |
| `npm run test:headed` | `playwright test --headed` | Runs all tests in a visible browser window. |
| `npm run test:smoke` | `playwright test --grep @smoke` | Runs only tests tagged `@smoke`. |
| `npm run test:ui` | `playwright test --ui` | Opens Playwright's interactive UI mode. |
| `npm run test:debug` | `playwright test --debug` | Runs tests step by step in the Playwright Inspector. |
| `npm run report` | `playwright show-report` | Opens the HTML report from the last run. |

### Headless (default)

Runs all tests without opening a browser window:

```bash
npm test
```

Run a single spec file (extra arguments are passed through to Playwright):

```bash
npm test -- tests/location/store-location.spec.ts
```

Run tests by tag (`@smoke`, `@regression`, `@critical`):

```bash
npm test -- --grep @regression
```

### Headed

Opens a visible browser window so you can watch the test run:

```bash
npm run test:headed
```

Combine with a single file or tag as needed:

```bash
npm run test:headed -- tests/checkout/order-flow.spec.ts
```

To step through a run interactively:

```bash
npm run test:ui       # interactive UI mode
npm run test:debug    # step through with the Playwright Inspector
```

### Viewing results

The HTML reporter is configured in `playwright.config.ts`. After a run, open the report with:

```bash
npm run report
```

Traces are recorded on the first retry of a failed test (`trace: 'on-first-retry'`). Retries are off locally, so to capture a trace for a local run, add `--trace on` (for example, `npm test -- --trace on`). Traces are written to `test-results/`; view one with:

```bash
npx playwright show-trace <path-to-trace.zip>
```

## Folder structure

```text
web-playwright-mcp-demo/
├── .github/                  # GitHub Actions workflows and AI agent definitions
│   ├── agents/               # Playwright planner, generator, and healer agent prompts
│   └── workflows/            # CI pipelines (Playwright test run, Copilot setup)
├── .vscode/                  # Editor settings, including the Playwright MCP server config
├── specs/                    # Test plans written in Markdown (planner output)
├── src/                      # Shared code used by tests
│   ├── fixtures/             # Custom Playwright fixtures extending the base test
│   └── pages/                # Page Object classes, one per page
├── tests/                    # Spec files, organized to mirror the site's URL structure
│   ├── checkout/             # Checkout flow tests
│   ├── data/                 # JSON test data (customer, order, store locations, sauces)
│   ├── location/             # Store location tests
│   └── menu/                 # Menu tests
├── AGENTS.md                 # Project rules for AI agents
├── package.json              # Project metadata and dependencies
├── package-lock.json         # Locked dependency versions
└── playwright.config.ts      # Playwright configuration (base URL, projects, reporter)
```

Generated folders (`node_modules/`, `playwright-report/`, `test-results/`) are created locally and are git-ignored.

## Contributing

Follow the rules in [`AGENTS.md`](./AGENTS.md), including the locator priority, Page Object contract, and assertion rules.
