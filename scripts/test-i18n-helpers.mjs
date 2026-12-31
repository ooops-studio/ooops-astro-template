import assert from 'node:assert/strict';

const { templateConfig } = await import('../src/template.config.ts');
const { siteUrl } = await import('../src/lib/cms/env.ts');
const { alternateLocales, canonicalForLocale, localeFromPathname, localePath } = await import('../src/lib/i18n/routing.ts');

const { defaultLocale, locales, i18nEnabled } = templateConfig;
const expected = [];
for (const locale of locales) {
  const prefix = locale === defaultLocale ? '' : '/' + locale;
  const path = (i18nEnabled ? prefix : '') + '/about';
  assert.equal(localePath('/about', locale), path);
  assert.equal(canonicalForLocale('/about', locale), siteUrl + path);
  assert.equal(localeFromPathname(prefix + '/about'), locale);
  if (i18nEnabled || locale === defaultLocale) {
    expected.push({ locale, hreflang: locale, href: siteUrl + path });
  }
}
assert.deepEqual(alternateLocales('/about'), expected);
assert.equal(new Set(expected.map(({ href }) => href)).size, expected.length);
console.log('[i18n-test] Verified locale paths, canonical links and alternates.');
