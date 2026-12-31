# Project context

This is the project-specific companion to the root `AGENTS.md`. Fill it during client setup and maintain it as decisions are made. Do not store secrets, private exports or unverified completion claims here.

## Purpose and sources

- Site/client and intended audience: not configured.
- Approved scope and design references: not configured.
- Repository/deployment target: verify the current Git remote and deployment configuration.
- Runtime and enabled modules: `package.json`, `src/template.config.ts`, `SETUP.md`.

## Design decisions

Record brand token/font sources and licensing constraints, reusable components, responsive behavior, accessibility theming and approved amendments to reference designs. Link assets and implementation entry points instead of duplicating their values.

## Content contract

Record page-to-CMS mappings, locales and route rules, SEO source, media strategy, forms/consent readiness and empty/error states. Keep credentials in ignored local environment files or deployment secrets. Distinguish public content from draft preview.

## Verification and handoff

Record the tested commit/date, exact commands and browser viewports, evidence paths, mocked versus real integration results, remaining failures and deployment/publication status. Keep historical measurements clearly dated.

## Pending decisions

List unresolved choices and the next concrete step. Client design/content decisions belong here, not in the reusable template's common rules.


## Workspace SDK migration — 21 September 2026

Migration prepared on `codex/workspace-sdk-rename` in an isolated checkout, preserving the original working tree. Imports and canonical dependency declarations use workspace-api 0.4.0, workspace-astro 0.3.0 and workspace-cloudflare 0.4.0; CMS HTTP paths and existing credentials remain unchanged. Single readers support the explicit current and legacy response types.

The three Workspace SDKs were published to npm on 21 September 2026. Temporary SDK link overrides were removed, the lockfile was regenerated from npm, and pnpm validate passed against the published versions. Production deployment remains a separate pending step.

### Workspace localized media adoption (2026-09-22)

Media mappers now consume the shared Workspace API per-language media projection, preserving explicit hidden files and decorative empty alt text. Published registry dependencies are workspace-api 0.5.0, workspace-astro 0.3.1 and workspace-cloudflare 0.4.1. Registry installation and the complete pnpm validate workflow passed, including localized media regression tests. No local Workspace SDK overrides remain. Do not treat this source update as a production deployment.

### Editor preview startup (2026-09-22)

The Cloudflare SSR dependency optimizer now includes `astro/app/manifest` and `@astrojs/svelte/server.js` up front. This prevents repeated discovery/reloads from invalidating an in-flight optimized chunk during editor preview startup. Full template validation and all 15 Editor browser tests passed across Chromium, Firefox and WebKit against this checkout. Deployment and Apple desktop distribution remain separate gates.

## Video delivery policy integration — 18 September 2026

`CmsVideo` and rich-text media now consume the additive CMS `video.playbackStatusUrl` contract, defer CMS sources until an allowed response, and show localized poster/error/retry states. A quota block removes source and download links; status failures do not fall back to a larger original. Native HLS and lazy hls.js are both retained, as are explicit external sources, authored tracks and localized/group media resolution. `src/lib/cms/video-player.css` owns the minimal shared status styling. Wrangler generated output is excluded from lint.

Local controller fixtures verified desktop/mobile blocked states, manual retry and playback. The fixture status responses are simulated; they do not constitute live CMS quota/capacity acceptance. The CMS runbook is `../ooops-workspace-core/docs/video-delivery-limits.md`. Production deployment, production-equivalent capacity benchmarking and coordinated activation remain separate pending steps. No CMS content was published or modified by this work.

## Consumer audit fixes — 18 September 2026

The optional visualEditor local dependency closure includes the accessibility runtime. The starter still leaves visualEditor disabled. CI now runs image-source regressions and the private preview browser contract. Playwright preview uses Astro's public JavaScript API with signal-driven shutdown, avoiding CLI agent auto-background detection. The devalue override is 5.9.2. The single reader keeps explicit old content/new data envelope compatibility until the canonical SDK type correction is published.

Local template validate and six Chromium production/UI tests passed after these edits. Remaining editor/native, coordinated CMS contract and video release evidence is tracked in the editor audit implementation report; local checks do not prove live CMS policy/capacity acceptance.

## Audit follow-up: development startup

The current local lockfile resolves Astro 7.3.2. The Cloudflare SSR environment
explicitly prebundles `astro/app/manifest` and `@astrojs/svelte/server.js` to avoid
cold-start dependency reloads invalidating chunks while workerd loads them.
Verified through the disposable editor fixture with the Cloudflare adapter
enabled; the base template still leaves the visual editor module disabled.
The client environment also prebundles `@astrojs/svelte/client.js`, preventing
late optimization from creating duplicate Svelte runtimes during hydration.

## Workers deployment compatibility — 12 October 2026

The template already targets one Cloudflare Worker with static assets and Workers Builds. Updated the Workspace Cloudflare dependency floor to 0.4.2, which retains Workers hook support and adds Pages hook response compatibility for migrating client sites. No CMS credentials, client content or deployment settings are added to the template.

Security lockfile follow-up: explicit patched-version overrides for devalue 5.9.3, sharp 0.35.5+, source-map-js 1.2.2+, http-cache-semantics 4.2.1+ and smol-toml 1.8.1+ resolve the production dependency audit failures. Full pnpm validate passed and pnpm audit --prod reports no known vulnerabilities. No audit exclusions or checks were disabled.

## Local Editor draft integration — 21 October 2026

The optional visualEditor metadata now declares draft editing candidates for the
homepage heading and collection post title. The exact provider seam is
`src/lib/cms/editor-preview.ts`. Its committed implementation is a dependency-free
identity function: production and ordinary development retain published values.
Only the Editor's local SSR bridge replaces it with authenticated, field-scoped
draft reads. CMS Save does not publish or write site source files. Structured and
transformed fields remain locked. Local contracts/runtime dependencies must be
used until the coordinated contracts/Editor release is published. Normal-localhost native acceptance passed 7/7 scenarios on 21 October: real login and consent, single/selected collection/locale saves, actual SSR Live/Draft rendering, conflict and logout recovery, unchanged source and published snapshots, and a real native canvas screenshot. The final app used the versioned acceptance preparation script and fresh consumer. Base-template Astro checking passed for 115 files with no diagnostics. No deployment is claimed.

## Workspace search integrations — 29 October 2026 (locally verified candidate)

The user selected shared Astro SDK/template support for Workspace Sitemap, robots and Search Console settings. Pure policy helpers live in workspace-astro; route/data mapping remains in this template. Added 25 SDK unit cases (35 total), full SDK validation, actual packed-artifact runtime/type checks and pack:dry passed. Full template validation passed against the packed candidate, with 116 Astro files and zero diagnostics.

The Workspace acceptance fixture changes actual Settings and builds this real template against its own CMS organization. Final Chromium 390/1440 executions both passed: seven policy variants, preview protection and a deliberately refused API-failure build per viewport. Generated HTML/XML/text verifies independent sitemap groups, published/draft/noindex exclusion, custom/generated robots, Google token replacement/removal and a configured public base. The real API explicitly confirms an unpublished SEO target; published content stays in the sitemap because SEO metadata publication is independent from content publication. Source hashes and owned resource cleanup were verified. No mocked renderer is counted.

The October validation used the packed candidate before workspace-astro 0.4.0 was published. Remote multi-repo CI, enabled localized routes, other browsers and customer rollout remain unverified. No commit, push, customer-site update, contrast change or deployment was performed. Evidence: Workspace `docs/testing/settings-e2e-audit-20261021/execution-astro-search-20261029.json` and its `astro-search-20261029` artifacts. The broader 387-item audit remains incomplete.

## Workspace SDK registry upgrade — 31 December 2026

The dependency policy and lockfile now use the published Workspace API 0.6.0, Astro 0.4.0 and Cloudflare 0.4.3 packages. Frozen installation, local validation, six CMS preview scenarios and six Chromium UI scenarios passed. The browser checks used fixtures. No customer credentials or production deployment were required.

## Astro template verification — 31 December 2026

The default install uses npm releases of Workspace API 0.6.0, Astro 0.4.0
and Cloudflare 0.4.3. Node 22.23.4 and a shared Vite version resolve the
consumer build and the Cloudflare development runner startup error.
The six search-policy builds use a local CMS fixture, including the expected
rejection of malformed settings. The live public OpenAPI check passed.
No private customer CMS reads or form submissions were made.

Chromium passed six site checks, seven preview checks and three analytics
checks. Preview preserves a validated language tag through the private
handoff, filters internal fields and displays lists and keyboard focus.
Both the shipped and optional installer copies are covered by a parity check.
Two additional Editor browser checks passed with local Editor adapters
and the published Workspace packages. Registry-only Editor setup still
requires publication of the matching adapters and editor-contracts 0.4.

## Localized content and preview integration — 31 December 2026

The template keeps its static output. Build-time content profiles are defined
in `src/content-model.config.ts`. Unconfigured sites keep the starter schema
and unprefixed default language. The Demo profile only maps API IDs and fields.
The Demo Worker, custom domain, bindings, contact form configuration and
deployment scripts remain on the separate test-site branch.

Translated homepages, post listings and detail pages share localized route
generation with canonical URLs and the sitemap. Public collection reads use
stable IDs. Exit preview looks up the published route independently of draft
renames. Preview and published articles use the same image/video component.
The installer copies the preview tests alongside the feature and removes
module-specific tests in projects that disable their modules.

Local checks passed on Node 22.23.4 and pnpm 11.13.1 with the published
Workspace packages. The suite covered 35 unit tests, six search build cases,
a bilingual browser build, six site and eight private preview browser tests
in both routing modes, three analytics cases and two Editor cases. The
optional scene suite passed 17 cases with four Chromium-only exclusions on
Firefox and WebKit. The minimal scaffold also passed validation. The Editor
used local adapters. The public OpenAPI check was live. CMS data, preview
sessions and contact reads used isolated fixtures. No production deployment
or customer form submission was part of this verification.

## Preview exit on main — 31 December 2026

Applied the preview fix from Demo commit `7baef7c` to the starter and its
optional preview module. Exit preview disables speculative loading and uses
a normal document navigation because the endpoint clears the session.
Hover and keyboard focus leave the draft available on reload. Activating
the link sends one exit request. The clean preview URL then returns 404.

Local validation passed with 35 unit tests. The nine preview browser tests
passed with both default and bilingual routing. Run the Worker suites
sequentially if local inspector ports collide. The six public UI tests,
three analytics tests, published analytics consumer, localized build, search
policy cases, dependency audits and live OpenAPI check passed. The private
preview and content tests used isolated fixtures. Demo deployment settings
remain on the dedicated branch.
