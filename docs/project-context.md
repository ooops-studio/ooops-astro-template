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

## Demo test-site migration candidate — 5 October 2026

The user chose to preserve Demo for `test.ooops.studio`. Work is isolated on
`codex/cms-retirement-test-site`, based on `8b2df0f`. The reusable starter keeps
`homepage`/`posts` and static output. The explicit `demo` content profile maps
the existing published `home-page` hero and `news` title, slug, description,
body and `cover.image`, using English localization where present. Public routes
remain `/` and `/posts/*`; stable entry IDs resolve localized article URLs.
Per-language hidden media and empty decorative alt text remain authoritative.

`pnpm build:test-site` uses `astro.test-site.config.mjs` and server output,
matching the installed test site's runtime-secret model. The official SDK reads
the existing Cloudflare credential at request time. Missing configuration and
missing Demo hero content fail closed. Build-time defaults never substitute
starter content for a failed configured Demo request. The candidate fixes the
public API origin and canonical hostname to Workspace and `test.ooops.studio`.

Full `pnpm validate` passed after the source changes; five focused model tests
passed. A separate test-site build and Wrangler dry run passed. Local browser
checks rendered the real published Demo snapshot through an isolated API fixture,
including its five news articles and public media. Desktop and 390px checks
passed. The private preview fixture rejects invalid tokens, redirects valid tokens
to tokenless URLs, disables analytics, and exits to published home/article routes.
These checks do not prove live authentication with the opaque production token.
Private evidence lives in ignored `.cache/cms-migration/`.

Production inventory initially found no matching contact form and the installed
share returned invalid-link 404 on both origins. After explicit human approval,
CMS Test Admin created and published **Demo — Test site contact** through the
actual Demo Workspace session on 5 October 2026. Required fields are Name
(`short_text`), Email (`email`) and Message (`long_text`). Notifications and
newsletter topics are disabled; all six existing forms remained unchanged.
One active public share is tied to the exact reviewed published version. Its
Workspace public schema GET returns 200 and the browser handler's API-ID mapping
matches. No submission was made. The candidate was rebuilt with the valid share;
the frozen installation artifact contains no legacy CMS origins.

A separate private installation package is frozen under
`.cache/cms-migration/test-site-install-review/`: source commit `03b622d`, asset
hashes, provider baseline, preservation config, origin-only secret input and
rollback version. Existing session KV, replay namespace and historical `v1`
migration declaration are preserved. All other opaque secrets are omitted from
the additive secret input and retained by Wrangler. Provider settings, domains,
schedules and resource identities require exact post-install readback. The
configuration passed a versions-upload dry run without uploading code. A fresh
provider baseline and separate production approval are required before upload.

The preceding paragraph describes the pre-install review. The approved installation
and live acceptance below supersede its installation status. No new private
credential was created. Production deployment must preserve
all existing opaque secrets, the replay Durable Object, session KV, Images,
custom domain, provider settings and schedules. Never install generic generated
bindings over those existing resources. See the Workspace retirement runbook for
the private baseline and exact acceptance boundary.


### Approved test-site installation and live acceptance — 5 October 2026

The human approved frozen installation plan SHA-256
`508ccc7910abde9225d63fa111078b440299c8ba0ceb078cd78ce5684723269d`
and one controlled synthetic submission. Version
`4eaf8ae8-0328-4849-a108-9185390c9df1` is installed from source `03b622d`.
The first public 500 was initially attributed to the candidate and prompted
rollback. Historical Cloudflare logs identify that request as prior version
`af89f4a8-3ae2-48ce-b929-7ec4df86b01c`, whose `homepage` lookup fails.
The identical approved package was reactivated after exact artifact/resource
preflight. Four subsequent GETs returned 200 and live tail identified the
candidate version, with no exceptions. This confirms the first response did
not establish a candidate-code failure; no speculative fix or key rotation was
made. The rollback retained the current database and shared resources.

Actual public browser acceptance shows the Demo home, four public news entries,
an encoded-slug article and loaded media-origin images. Home/posts/contact GETs
are 200 with correct test-site canonical URLs and no legacy origin. Invalid
home/article preview requests return 404 with private/no-store and noindex.
Desktop and actual 390px responsive rendering were inspected; a viewport helper
that did not resize existing tabs was not counted as mobile evidence. CDP metrics
and full-page captures supplied the verified narrow render, then were reset.

The browser submitted exactly one synthetic contact request and displayed the
real thank-you message. Production read-only verification found one `received`
submission tied to published version `38572de0-784d-463f-950d-4d814c1accfa`,
zero notifications, zero newsletter intakes/subscriptions, and all six other
forms unchanged. The normal contact mapping created a linked synthetic contact.
Provider readback confirms all existing bindings, namespaces, domains, schedules,
compatibility and asset headers; only the upload-message annotation differs.
Installed source has zero CMS-host literals. Private acceptance receipt and actual
screenshots are in `.cache/cms-migration/test-site-install-review/`.

Cloudflare Builds still points at `ooops-studio/ooops-ssg-test`. GitHub reads
return 404; the human confirmed that repository was deleted. Its saved build
origins and contact share also remain legacy. Do not trigger a rebuild until
its source and build recipe are repaired. Prepared replacement: this existing
`ooops-studio/ooops-astro-template` repository, branch
`codex/cms-retirement-test-site`, repository root, build `pnpm build:test-site`,
deploy `pnpm deploy:test-site`. The explicit `wrangler.test-site.jsonc` preserves
the installed resources and all opaque runtime secrets; the generic starter
config is unchanged. The test build requires the approved public contact share.
Provider source connection, saved build origins/canonical/share, existing hook
branch and a real signed rebuild need separate production approval and readback.
Valid production preview acceptance and other retirement gates remain pending.

### Local validation in place of hosted GitHub validation — 6 October 2026

The human accepted local validation for this connection because hosted GitHub
`validate` could not acquire a runner. This changes the validation gate for this
migration; it does not disable repository workflows or replace production checks.
The dedicated branch update uses `[skip ci]` and remains a draft PR without a merge.

The initial production dependency audit failed. Narrow overrides now pin
`devalue` 5.9.3, `smol-toml` 1.9.0, `http-cache-semantics` 4.3.0 and
`source-map-js` 1.2.2. Frozen installation and `pnpm audit --prod --audit-level
moderate` pass with no known vulnerabilities. `pnpm validate`, six Chromium UI
tests and three private-preview browser tests pass with `CI=true` on macOS,
Node 22.22.1 and pnpm 11.13.1. Hosted CI uses Ubuntu/Node 22.14.0, so these are
local results rather than an identical hosted environment. Live OpenAPI/content
checks lack credentials and are skipped, not passed. `pnpm build:test-site` with
the approved contact share and the preservation-config deployment dry run also
pass. Receipts and logs are private under `test-site-install-review/`.

The existing approval to repair Cloudflare Builds and run a real signed rebuild
remains valid. Its saved connection, retained resources/credentials, successful
provider build and public production behavior still require acceptance; no local
test establishes that acceptance or CMS retirement readiness.

### Approved persistent build installation accepted — 6 October 2026

Cloudflare Builds is now connected to this repository and the dedicated
`codex/cms-retirement-test-site` branch with `pnpm build:test-site` and
`pnpm deploy:test-site`. Saved API origins/canonical/contact share use the
approved Workspace/Demo configuration; analytics and watch-path exclusions are
retained. The existing deployment token and hook identities are unchanged.
The human approved omission of the obsolete build-time read-token copy; all
operating Worker secrets remain intact. No API key was rotated or revoked.

The existing Demo rebuild integration was enabled with its original signing
credential. The normal UI pause/resume flow for only the approved test form
emitted a real publish event while retaining the same published version, schema,
share and one submission; the other six forms are unchanged. The pause occurred
while the integration was disabled, so only the subsequent publish queued a build.
Event `ed301cdf-e4be-4542-b076-e326b9893430` returned HTTP 202 on its first attempt,
and its stored response links to successful Cloudflare build `04b1af7a` (49s).
The reviewed branch head was `f79a352`; Cloudflare used Node 24.18.0/pnpm 11.13.1.
Active version `98f125a8-c06b-4b9f-9105-6b32c529c4c7` serves 100% of traffic.

Provider readback preserves every binding, schedules, compatibility,
observability, custom domain and disabled extra hostnames. All seven public
home/posts/contact/article routes return 200 with correct canonicals and no CMS
host literals. Two invalid previews return 404/private/no-store/noindex. The
actual contact form renders at desktop/390px without overflow or browser errors,
and the real article image loads from the media origin. No new submission or
GitHub Actions run was made. Acceptance receipt and screenshots are private under
`test-site-install-review/`. The prior manual version remains available for
rollback. Valid private production preview and remaining retirement gates still
block CMS deletion and the observation window.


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

## Local draft preview checks, 29 December 2026

The preview handoff keeps the validated locale in the redirected URL. The
private session remains scoped to the existing preview path. Demo previews use
the selected translation for title, description, body and cover, and omit the
internal CMS envelope. The preview banner reserves space above the header.

Tested locally from 096340e with the uncommitted changes. The Astro checks,
content-model and preview-language unit tests and Chromium preview suite used
mock CMS data. The demo server build also rendered the Greek article at 390
and 1280 pixels with enlarged text and reduced motion. The remote test site
has not been updated or verified with these changes.

## Demo website revision, 30 December 2026

The private demo home preview prioritizes the selected hero translation over
the entry label. Public posts read per-language SEO from the published
snapshot, including explicit false values for robots directives and the
canonical path. The post sitemap excludes entries that block indexing.
The site uses the existing Cloudflare Builds installation on the dedicated
test-site branch. Local build fixtures must never be used for deployment.
