# Testing

Every project should keep `pnpm validate` passing.

## Included Checks

- `pnpm lint`
- `pnpm typecheck`
- `pnpm check`
- `pnpm validate:env`
- `pnpm check:openapi`
- `pnpm test:content-health` runs offline collection response tests.
- `pnpm check:content-health` reads the configured CMS using the environment or an optional `.env.local`. Use `pnpm check:content-health --strict` to fail on missing configuration, unreadable collections or content issues.
- `pnpm test:modules`
- `pnpm test:cms:integration` when `OOOPS_CMS_API_BASE_URL` and `OOOPS_CMS_API_TOKEN` are configured
- `pnpm build`

## Recommended Project Smoke Tests

Add Playwright tests for:

- homepage renders without framework errors
- skip link focuses `#main-content`
- primary navigation is keyboard usable
- accessibility menu opens, closes, and persists settings
- newsletter success and error states if the newsletter module is copied
- localized route rendering if i18n is enabled
- CMS preview rejects invalid opaque tokens and does not render draft content
- CMS preview handoff removes the token from the URL; its banner is visible and exit clears the preview session
- optional module installer dry-run does not write files
- selected optional modules are listed in `SETUP.md`

## CI

GitHub Actions runs `pnpm validate` on pushes and pull requests. Keep Cloudflare-specific behavior testable with mocked env values so CI does not require real deploy hooks.

The CI workflow also runs `pnpm test:e2e` in Chromium against the production build. This covers the real layout, contact form, project-local UI styling, dialog focus behavior and Astro view-transition remounting; it is separate from the component laboratory in the `ooops-ui` repository.

## Real CMS Content and Forms Integration

`pnpm test:cms:integration` is an opt-in integration check for a real CMS organization. It uses the official CMS client with `OOOPS_CMS_API_BASE_URL` and `OOOPS_CMS_API_TOKEN`, verifies that the template's `homepage` single and `posts` collection can be read, and retrieves the starter `contact` form. It makes no writes and exits successfully as skipped when those credentials are absent, so public CI never needs a shared CMS tenant.

To also prove a real public form submission, provide both `OOOPS_CMS_INTEGRATION_FORM_SHARE_TOKEN` and a disposable `OOOPS_CMS_INTEGRATION_FORM_TEST_EMAIL`. That deliberately creates one contact submission, so use a dedicated test form or tenant and a unique test address.

## Search integration

Run `pnpm test:search` on the starter with posts enabled. It starts a local read-only CMS
fixture and exercises the installed Workspace SDKs. It checks the built HTML, sitemap and
robots files for six policy configurations, including an expected failed build for
invalid settings. It runs content health and contact reads without submitting a form.
The fixture deletes its isolated build directories when it exits.

## Cross-repository search policy acceptance

The Workspace repository owns `settings-p2-astro-search.spec.ts`: it changes the
real Settings with native browser input, creates an isolated CMS tenant and
builds a disposable copy of this template against a packed Workspace Astro SDK.
It reads actual generated HTML/XML/text, rather than fulfilling sitemap or robots
requests in Playwright. Keep the SDK tarball hash and copied template source
hashes with each result. Production publishing is not part of this check.

The candidate lane requires explicit `SEO_ASTRO_TEMPLATE_ROOT` and
`SEO_ASTRO_SDK_TARBALL` paths. The normal registry lockfile now uses the published
`@ooopsstudio/workspace-astro@0.4.0` release.
Remote CI and customer-site rollout must be recorded separately from local tests.

## Localized content regression tests

- `pnpm test:content-model` covers the default, grouped and custom field mappings,
  slug encoding, per-language SEO and media. It also runs under `pnpm validate`.
- `pnpm test:localized` builds an isolated copy with the Demo schema, i18n,
  and an in-process read-only CMS fixture. Chromium follows and reloads the
  English and Greek routes and checks the metadata. The test removes its copy
  on exit. Run this with the starter's posts module installed.
- `pnpm test:preview:e2e` exercises the private Worker, including a renamed draft,
  missing publication, localized image, video playback and seek, captions,
  explicit cover removal, large text and the banner at a mobile viewport.
  Focus and hover on Exit preview must leave the session active through
  reload. Activating the link must navigate to the exit endpoint exactly
  once. Reopening the clean preview URL after exit must return 404.
  The short silent WebM fixture is a locally generated solid color.

### Demo Worker regression tests

On the dedicated Demo branch, run `pnpm test:demo:e2e` in a disposable checkout
with the frozen dependencies installed and no customer environment files. This
uses the server build, the preservation Wrangler config in local mode, a CMS
fixture on port 4418 and a Worker on 4419. The tests cover runtime CMS access,
encoded article URLs, disabled locales, publication status, sitemap, robots and
exit from a renamed draft. The contact value is a fixture. Discard this build
after testing. A release must run `pnpm build:test-site` with the approved
environment before `pnpm deploy:test-site`.
