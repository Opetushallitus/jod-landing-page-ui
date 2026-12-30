# JOD Landing Page UI

This repository is the UI for JOD Landing Page. JOD Landing Page is part of the Digital Service Ecosystem for Continuous Learning (JOD) project.

The UI app is built using React, Vite, and TypeScript. React is a popular JavaScript library for building user interfaces, while Vite is a build tool that provides fast and efficient development experience. TypeScript is a superset of JavaScript that adds static type checking and other features to the language.

Together, these technologies provide a robust and efficient development environment for building modern web applications with a focus on user experience. The app is designed to be responsive and accessible.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

1. First, ensure that you have [NVM](https://github.com/nvm-sh/nvm) installed on your machine.
2. Clone this repository to your local machine.
3. Open a terminal window and navigate to the root directory of the project.
4. Run the following command to install Node.js & NPM and the dependencies:

```shell
nvm install
nvm use
npm install
npm exec allow-scripts run
```

5. Take the steps in JOD Design System repository to get components of the design system work in hot reload mode.
6. Create a `.env.local` file and put the required environment variables there in order to get the connection to the CMS working. The required variable names are in `.env` file. See the following wiki page for further instructions: https://wiki.eduuni.fi/pages/viewpage.action?pageId=539867888
7. Once the installation is complete, run the following command to start the development server:

```shell
npm run dev
```

7. The app should now be running on http://localhost:8080/.

### Node, npm, and install policy

The project targets **Node.js 26** (see `.nvmrc`, currently `lts/lithium`) and **npm 11.10 or newer**, as declared in `package.json` under `engines` and `devEngines`. The repository `.npmrc` sets `engine-strict=true`, so `npm install` will **fail** if your Node or npm version does not satisfy those constraints.

Other notable `.npmrc` settings:

- **`ignore-scripts=true`** - package lifecycle scripts are not run during install. Allowed scripts are executed explicitly with `npm exec allow-scripts run` in the install step below.
- **`min-release-age="7"`** - npm will not install registry packages that were published less than seven days ago, which reduces exposure to freshly published compromised releases.

Dependencies in `package.json` use **exact versions** (no semver ranges) so installs are reproducible and match the lockfile.

## Download third-party UI assets

Third-party assets such as images, fonts, and icons are stored in a S3 bucket. Guide to download assets is available in the infrastructure repository.

## Updating JOD Design System

To update the JOD Design System to the latest version:

1. Check the latest release in the [JOD Design System GitHub repository](https://github.com/Opetushallitus/jod-design-system/releases)
2. Update the `@jod/design-system` dependency URL in `package.json` to point to the latest release `.tgz` file
3. Run `npm install` to install the updated version

## Server-side rendering

The public pages are rendered on the server with [React Router framework mode](https://reactrouter.com/start/framework/installation) (`ssr: true`) on AWS Lambda, so that crawlers that do not run JavaScript see the content. Prerendering at build time was rejected, because the Home hero image changes weekly.

- `server/lambda.ts` is the server entry. `npm run build` bundles it into `dist/server/index.js`, which `deploy.yml` deploys.
- Requests share the `i18n` singleton, so the server never uses it: components take the language and the texts from `useTranslation`.
- The first client render must equal the server HTML. Read `window` or the current time in an effect or with `useSyncExternalStore`, and switch layouts with CSS, because `useMediaQueries` is always `false` on the server.
- The server renders the environment's Tolgee texts over the bundled ones, and the client loads the same language before it hydrates. The server reads `{namespace}/{language}.json` from `TRANSLATIONS_URL`, the Tolgee CDN, and caches them in memory for a short time. Without `TRANSLATIONS_URL` (local development, e2e tests) both use the bundled texts.
- The page slugs come from the bundled texts at build time. `/sitemap.xml` lists the pages of `src/routes.ts` at `SITE_URL`, or at the request's own origin without it.
- The deploy keeps the previous build's assets, so open tabs and a rollback still find their files.
- `npm run dev` and `npm run preview` render on the server too.

## End-to-end tests

The Playwright tests in `e2e/` run against the UI only. The feedback API and the service notifications are replaced by
an in-memory fake (`e2e/backend.ts`), so no backend or test environment is needed and the tests run in the build
workflow on every pull request.

```shell
npm run test:e2e:install   # once, and after updating @playwright/test
npm run test:e2e           # headless, on Chrome (desktop and mobile)
npm run test:e2e:all       # on all browsers
npm run test:e2e -- --project=firefox   # on the chosen browsers
npm run test:e2e -- --ui   # watch and debug the tests in the Playwright UI
```

- The tests use port 5180, so that they never reuse another Vite server running on the default port 5173.
- Locally the tests start `react-router dev` (or reuse one running on port 5180); in CI they run against `vite preview`
  of the build, which also server-renders the pages.
- By default the tests run on Chrome only (desktop and mobile), in CI on the bundled Chromium, to keep the runs fast.
- A request the fake does not handle fails the test, so a new API call needs a handler in `e2e/backend.ts`.

## Accessibility testing

### Axe

Axe is used automatically when run in development mode.
When starting the development server you can see findings of Axe, if any, on the console for e.g when missing `<main>-tag`:

```
New axe issues
moderate: Document should have one main landmark https://dequeuniversity.com/rules/axe/4.8/landmark-one-main?application=axeAPI
moderate: All page content should be contained by landmarks https://dequeuniversity.com/rules/axe/4.8/region?application=axeAPI
```

### Axe DevTools

Useful browser extension to use

- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/axe-devtools/)
- [Chromium](https://chromewebstore.google.com/detail/axe-devtools-web-accessib/lhdoppojpmngadmnindnejefpokejbdd)
- [Edge](https://microsoftedge.microsoft.com/addons/detail/axe-devtools-web-access/kcenlimkmjjkdfcaleembgmldmnnlfkn)

### WAVE Browser Extensions

- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/wave-accessibility-tool/)
- [Chromium](https://chrome.google.com/webstore/detail/wave-evaluation-tool/jbbplnpkjmmeebjpijfedlgcdilocofh)
- [Edge](https://microsoftedge.microsoft.com/addons/detail/wave-evaluation-tool/khapceneeednkiopkkbgkibbdoajpkoj)

### Google Lighthouse

- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/google-lighthouse/)
- [Chromium](https://chromewebstore.google.com/detail/lighthouse/blipmdconlkpinefehnmjammfjpmpbjk)

## Translation Management

### Overview

This project uses [Tolgee](https://tolgee.io) for translation management. Translation keys are stored in JSON files and automatically synchronized with the Tolgee platform via GitHub Actions. Tolgee provides a web interface for managing translations, collaborating with translators, and tracking translation status.

---

### File Structure

Translation files are organized by namespace and language:

```
src/i18n/
  landing-page/          # Default namespace for JOD Landing page specific translations
    fi.json
    en.json
    sv.json
  common/           # Shared translations across JOD projects
    fi.json
    en.json
    sv.json
```

- **`landing-page`** - Contains JOD Landing page specific translations (default namespace)
- **`common`** - Contains shared translations used across multiple JOD projects. Reference these in code with `common:` prefix (e.g., `t('common:myKey')`)

---

### Developer Workflow

#### 1. Before Starting Work on a New Feature

Fetch the latest translations from Tolgee CDN to ensure you have up-to-date translations:

```bash
npm run translations:fetch
```

**Always run this when developing features that involve translation changes.**

#### 2. During Development

- Add translation keys to your code using i18next hooks (e.g., `useTranslation()`)
- Add the Finnish source text and all translations (fi, en, sv) to the appropriate JSON file in `src/i18n/`
- Use AI assistance or other tools to help with translations
- For `common` namespace keys, reference them in code with `common:` prefix: `t('common:myKey')`
- Run `npm run translations:check` to verify that all keys are properly defined

**Important:** Never delete translation keys from JSON files manually. Deprecated keys are automatically managed by GitHub Actions.

#### 3. After Merging to Main

GitHub Actions automatically handles:

1. **Push translations to Tolgee** - New translation keys are uploaded to Tolgee platform. Existing keys are not modified or deleted.
2. **Tag management** - The `manage-tags` script runs automatically:
   - Unused keys are marked as deprecated in Tolgee
   - A JIRA ticket tag is added next to `deprecated` to track when the change reaches production.
     The ticket is read from the commit that removed the key's last usage, so a key keeps the
     ticket that actually orphaned it even when a later PR is the one that notices.
   - When that lookup finds nothing, the current run's ticket is used instead. It is resolved from
     `JIRA_TICKET_ID`, then the PR title, then the head branch (both `OPHJOD-1234-x` and a bare
     `1234` are understood). If nothing resolves, the key is still marked `deprecated`, just
     without a ticket tag.
   - Keys can be safely removed from Tolgee once verified in production

**Note:** Updates to existing translations and key deletions must be done directly in the Tolgee platform.

### Available Commands

| Command                      | Purpose                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `npm run translations:check` | Analyze translation keys and detect missing or unused keys                       |
| `npm run translations:fetch` | Download latest translations from Tolgee CDN (run before feature work)           |
| `npm run translations:push`  | Manually upload new keys to Tolgee (requires TOLGEE_API_KEY, GitHub Actions)     |
| `npm run translations:tag`   | Manually tag translation keys by usage (requires TOLGEE_API_KEY, GitHub Actions) |

---

### Configuration

Tolgee configuration is stored in [.tolgeerc.json](.tolgeerc.json). This file defines:

- Project ID and credentials
- Namespaces and languages
- File paths and patterns
- Push/pull settings
