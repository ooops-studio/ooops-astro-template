import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';
import { preview } from 'astro';

const site = 'https://template.example.test';
const entry = {
  id: 'stable-id',
  status: 'published',
  fields: {
    title: { en: 'Article', el: 'Άρθρο' },
    slug: { en: 'closing%3A-news', el: encodeURIComponent('νέα') },
    description: { en: 'Introduction', el: 'Περιγραφή' },
    body: { en: '<p>English body</p>', el: '<p>Ελληνικό κείμενο</p>' },
    _website: {
      seoByLocale: {
        en: { title: 'Search title', robotsIndex: false },
        el: { title: 'Τίτλος SEO', robotsFollow: false, ogImageAssetId: 'social' }
      }
    }
  },
  _media: { social: { url: site + '/social.png' } }
};
const routes = new Map([
  [
    '/seo',
    {
      seoSettings: { site: { defaultRobotsIndex: true }, targets: [] },
      seoPolicySettings: { sitemapEnabled: true }
    }
  ],
  [
    '/content/singles/home-page',
    { content: { fields: { hero: { en: { title: 'Home' }, el: { title: 'Αρχική' } } } } }
  ],
  ['/content/collections/news/entries', { items: [entry] }],
  ['/content/collections/news/entries/stable-id', { item: entry }]
]);
const cms = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname.replace(/^\/api\/cms\/v1/, '');
  const data = routes.get(path);
  response.writeHead(data && request.method === 'GET' ? 200 : 404, { 'content-type': 'application/json' });
  response.end(JSON.stringify(data || {}));
});
await mkdir('.cache', { recursive: true });
const root = await mkdtemp(resolve('.cache/locale-'));
let server;
let browser;
try {
  cms.listen(0, '127.0.0.1');
  await once(cms, 'listening');
  for (const path of ['src', 'public', 'astro.config.mjs', 'package.json', 'tsconfig.json', 'wrangler.jsonc']) {
    await cp(path, join(root, path), { recursive: true });
  }
  const config = join(root, 'src/template.config.ts');
  await writeFile(config, (await readFile(config, 'utf8')).replace('i18nEnabled: false', 'i18nEnabled: true'));
  await promisify(execFile)(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: root,
    env: {
      ...process.env,
      PUBLIC_SITE_URL: site,
      OOOPS_CMS_CONTENT_MODEL: 'demo',
      OOOPS_CMS_API_BASE_URL: 'http://127.0.0.1:' + cms.address().port + '/api/cms/v1',
      OOOPS_CMS_API_TOKEN: 'fixture-only',
      OOOPS_CMS_CONTENT_MODE: 'published',
      OOOPS_EDITOR_MODE: '0'
    }
  });
  const xml = await readFile(join(root, 'dist/client/sitemap.xml'), 'utf8');
  const greek = '/el/posts/' + encodeURIComponent('νέα');
  assert(xml.includes('<loc>' + site + greek + '</loc>'), xml);
  assert(!xml.includes('closing') && !xml.includes('/el/contact') && !xml.includes('/el/privacy'));
  server = await preview({ root, logLevel: 'error', server: { host: '127.0.0.1', port: 4417, open: false } });
  browser = await chromium.launch();
  const page = await browser.newPage();
  const base = 'http://127.0.0.1:' + server.port;
  const errors = [];
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [prefix, heading, title, path, seoTitle, robots] of [
    ['', 'Home', 'Article', '/posts/closing%3A-news', 'Search title', 'noindex,follow'],
    ['/el', 'Αρχική', 'Άρθρο', greek, 'Τίτλος SEO', 'index,nofollow']
  ]) {
    assert.equal((await page.goto(base + prefix + '/')).status(), 200);
    assert.equal((await page.locator('h1').innerText()).trim(), heading);
    await page.locator('header a[href="' + prefix + '/posts"]').click();
    const link = page.getByRole('link', { name: title, exact: true });
    assert.equal(await link.getAttribute('href'), path);
    await link.click();
    await page.locator('article h1').waitFor({ timeout: 5000 });
    assert.equal(await page.title(), seoTitle);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), site + path);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), robots);
    assert.equal(await page.locator('html').getAttribute('lang'), prefix ? 'el' : 'en');
    if (prefix) {
      assert.match(await page.locator('article').innerText(), /Ελληνικό κείμενο/);
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), site + '/social.png');
    }
    assert.equal((await page.reload()).status(), 200);
  }
  assert.deepEqual(errors, []);
  console.log('Localized home, listing, stable article IDs, links, reloads, metadata and sitemap passed.');
} finally {
  await browser?.close();
  await server?.stop();
  cms.close();
  await rm(root, { force: true, recursive: true });
}
