import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
mkdirSync('.cache', { recursive: true });
const temp = await mkdtemp(join(process.cwd(), '.cache', 'astro-search-'));
const post = (slug, status = 'published', index = true) => ({
  id: slug, status, slug,
  fields: { title: slug, slug, seoTitle: slug, seoDescription: 'Description', robotsIndex: index }
});
const items = [post('public'), post('hidden', 'published', false), post('draft-only', 'draft')];
const form = { id: 'qa', key: 'contact', title: 'Contact request' };
const routes = new Map([
  ['/content/singles', { items: [] }],
  ['/content/singles/homepage', { content: { fields: { heading: 'Fixture home' } } }],
  ['/content/collections', { items: [] }],
  ['/content/collections/posts/entries', { items }],
  ['/content/collections/projects/entries', { items: [] }],
  ...items.map(item => ['/content/collections/posts/entries/' + item.slug, { item }]),
  ['/forms', { forms: [form] }], ['/forms/qa', { form }]
]);
const settings = {
  site: { defaultRobotsIndex: true },
  targets: [{ config: { pathByLocale: { en: '/posts/', el: '/el/posts/' } }, values: { robotsIndex: false } }]
};
let policy = { sitemapEnabled: true, googleSearchConsoleVerification: 'fixture-token' };
let reads = 0;
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname.replace(/^\/api\/cms\/v1/, '');
  if (path === '/seo') reads++;
  const data = path === '/seo' ? { seoSettings: settings, seoPolicySettings: policy } : routes.get(path);
  const ok = request.method === 'GET' && data;
  if (!ok) console.error('Unexpected CMS request', request.method, path);
  response.writeHead(ok ? 200 : 404, { 'content-type': 'application/json' });
  response.end(JSON.stringify(data || {}));
});
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const env = {
    ...process.env, PUBLIC_SITE_URL: 'https://template.example.test',
    OOOPS_CMS_API_BASE_URL: 'http://127.0.0.1:' + server.address().port + '/api/cms/v1',
    OOOPS_CMS_API_TOKEN: 'test-build-only', OOOPS_CMS_CONTENT_MODEL: 'starter', OOOPS_CMS_CONTENT_MODE: 'published', OOOPS_EDITOR_MODE: '0',
    OOOPS_CMS_INTEGRATION_FORM_SHARE_TOKEN: '', OOOPS_CMS_INTEGRATION_FORM_TEST_EMAIL: ''
  };
  for (const script of ['test-cms-content-forms-integration', 'check-content-health']) {
    const { stdout } = await run(process.execPath, ['scripts/' + script + '.mjs', '--strict'], { env });
    console.log(stdout.trim());
  }
  const build = async (label, mode = 'published') => {
    const dir = join(temp, label);
    await run('pnpm', ['exec', 'astro', 'build', '--outDir', dir], {
      env: { ...env, OOOPS_CMS_CONTENT_MODE: mode }
    });
    for (const file of readdirSync(join(dir, 'client'), { recursive: true })) {
      if (/\.(?:js|html|xml|txt)$/.test(file)) {
        const output = await readFile(join(dir, 'client', file), 'utf8');
        assert(!output.includes(env.OOOPS_CMS_API_TOKEN), 'CMS build credential in ' + file);
      }
    }
    const asset = name => join(dir, 'client', name);
    return { read: name => readFile(asset(name), 'utf8'), exists: name => existsSync(asset(name)) };
  };
  const site = await build('published');
  assert.match(await site.read('index.html'), /google-site-verification" content="fixture-token"/);
  assert.match(await site.read('posts/index.html'), /name="robots" content="noindex,follow"/);
  assert.match(await site.read('posts/hidden/index.html'), /name="robots" content="noindex,follow"/);
  assert(!site.exists('posts/draft-only/index.html'));
  const xml = await site.read('sitemap.xml');
  assert.match(xml, /<loc>https:\/\/template.example.test\/posts\/public<\/loc>/);
  assert.match(xml, /<loc>https:\/\/template.example.test\/contact<\/loc>/);
  assert.doesNotMatch(xml, /hidden|draft-only|\/posts[<"]/);
  assert(xml.includes('<loc>https://template.example.test/privacy</loc>'));
  const robots = 'User-agent: *\nDisallow: /internal\n';
  policy = { sitemapIncludeStaticRoutes: false, robotsTxtMode: 'custom', robotsTxtOverride: robots };
  const collections = await build('collections');
  assert.equal(await collections.read('robots.txt'), robots);
  const collectionXml = await collections.read('sitemap.xml');
  assert.deepEqual([...collectionXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]),
    ['https://template.example.test/posts/public',
      ...(site.exists('el/index.html') ? ['https://template.example.test/el/posts/public'] : [])]);
  routes.get('/content/singles/homepage').content.fields.robotsIndex = false;
  policy = { sitemapIncludePublishedCollections: false };
  const pages = await build('pages');
  const pagesXml = await pages.read('sitemap.xml');
  assert(pagesXml.includes('/contact</loc>'));
  assert.doesNotMatch(pagesXml, /\/posts|example.test\/[<"]/);
  assert.match(await pages.read('index.html'), /name="robots" content="noindex,follow"/);
  policy = { sitemapEnabled: false };
  const disabled = await build('disabled');
  assert(!disabled.exists('sitemap.xml'));
  assert.doesNotMatch(await disabled.read('robots.txt'), /Sitemap:/);
  assert.doesNotMatch(await disabled.read('index.html'), /google-site-verification/);
  const previous = reads;
  policy = null;
  const draft = await build('draft', 'draft');
  assert.equal(reads, previous);
  assert(!draft.exists('sitemap.xml'));
  assert.match(await draft.read('robots.txt'), /Disallow: \//);
  assert.match(await draft.read('index.html'), /noindex,nofollow/);
  await assert.rejects(build('invalid'), /missing search policy settings/);
  console.log('Search integration passed for published, collections, pages, disabled, draft and invalid settings.');
} finally {
  server.close();
  await rm(temp, { recursive: true, force: true });
}
