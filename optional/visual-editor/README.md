# Ooops visual editor integration

This optional module adds validated project metadata plus the Astro bridge and UI/accessibility manifest adapters used by Ooops Editor.

Projects that do not enable it keep the same Astro UI, accessibility runtime and generated CSS without installing editor contracts or editor-specific adapters.

Draft bindings require editor-contracts 0.4 and the matching Astro and accessibility adapters.
Until these are available on npm, use `pnpm setup:module add visualEditor --package-source=local`
with the sibling Editor, UI and accessibility checkouts. The three Workspace SDKs still
come from npm. Only the authenticated local Editor can save a draft. The site reader
returns published content unchanged and never publishes draft updates.
