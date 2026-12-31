import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readContentModel, postRouteSlug, postPath } from '../../src/lib/cms/content-model';
import { contentModels as models } from '../../src/content-model.config';
import { mapHome } from '../../src/lib/cms/homepage';

test('model selection is explicit and unsupported configuration fails closed', () => {
  assert.equal(readContentModel(undefined), models.starter);
  assert.equal(readContentModel('starter').home.apiId, 'homepage');
  assert.equal(readContentModel('demo').posts.apiId, 'news');
  assert.throws(() => readContentModel('Demo'));
});

test('Demo maps the published localized group instead of starter fallback copy', () => {
  const home = mapHome(
    {
      hero: {
        en: { title: 'Moving together', description: '<p>Published introduction.</p>' },
        el: { title: 'Ελληνικά' }
      },
      'page-title': { en: 'Home' }
    },
    models.demo
  );
  assert.equal(home.heading, 'Moving together');
  assert.equal(home.description, 'Published introduction.');
  assert.equal(home.eyebrow, 'Home');
  assert.throws(() => mapHome(null, models.demo));
  assert.equal(
    mapHome({ heading: 'Starter heading', description: 'Starter intro' }, models.starter).heading,
    'Starter heading'
  );
});

test('route encoding happens once and rejects path-breaking CMS slugs', () => {
  assert.equal(postPath(postRouteSlug('%CE%BD%CE%AD%CE%B1')), '/posts/%CE%BD%CE%AD%CE%B1');
  assert.equal(postPath(postRouteSlug('literal%text')), '/posts/literal%25text');
  for (const slug of ['..', '%2Fadmin', 'x?y', 'x#y', 'x\\y']) assert.throws(() => postRouteSlug(slug));
});

test('project-specific field names and regional language fallback work without changing the reader', () => {
  const model = {
    ...models.starter,
    home: {
      apiId: 'landing',
      heading: ['banner.headline'],
      description: ['intro'],
      eyebrow: ['kicker']
    }
  };
  const page = mapHome(
    {
      input: {
        banner: { el: { headline: 'Τίτλος' } },
        intro: { en: 'Fallback' },
        kicker: 'Intro'
      }
    },
    model,
    'el'
  );
  assert.equal(page.heading, 'Τίτλος');
  assert.equal(page.description, 'Fallback');
  assert.equal(page.eyebrow, 'Intro');
  assert.throws(() => readContentModel('constructor'));
});
