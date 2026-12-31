import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentModels as models } from '../../src/content-model.config';
import { mapPostDetail } from '../../src/lib/posts/client';

test('Demo news keeps stable identity, localized body and per-language media contract', () => {
  const post = mapPostDetail(
    {
      id: 'stable-entry-id',
      title: { en: 'Published news', el: 'Είδηση' },
      slug: { en: 'closing%3A-news', el: '%CE%BD%CE%AD%CE%B1' },
      description: { en: 'News summary' },
      body: { en: '<p>English body</p>', el: '<p>Ελληνικά</p>' },
      cover: { en: { image: [{ assetId: 'cover-en' }] }, el: { image: [{ assetId: 'cover-el' }] } },
      _media: {
        'cover-en': { url: 'https://media.example.test/cover.png', alt: '' },
        'cover-el': { url: 'https://media.example.test/el.png', alt: 'Εικόνα' }
      },
      _mediaUsages: { 'cover.image': { en: [{ assetId: 'cover-en', alt: '' }], el: [] } }
    },
    models.demo
  );
  assert.equal(post.id, 'stable-entry-id');
  assert.equal(post.title, 'Published news');
  assert.equal(post.excerpt, 'News summary');
  assert.equal(post.body, '<p>English body</p>');
  assert.equal(post.slug, 'closing:-news');
  assert.equal(post.heroImageUrl, 'https://media.example.test/cover.png');
  assert.equal(post.heroImageAlt, '');
  assert.ok(post.seo.canonical.endsWith('/posts/closing%3A-news'));
});

test('Demo respects an explicitly hidden cover and starter post fields remain supported', () => {
  const hidden = mapPostDetail(
    {
      id: 'hidden',
      title: 'Hidden',
      slug: 'hidden',
      cover: { en: { image: [{ assetId: 'photo' }] } },
      _media: { photo: { url: 'https://media.example.test/photo.png' } },
      _mediaUsages: { 'cover.image': { en: [] } }
    },
    models.demo
  );
  assert.equal(hidden.heroImageUrl, null);
  const starter = mapPostDetail(
    {
      id: 'starter',
      title: 'Starter post',
      slug: 'starter',
      excerpt: 'Starter summary',
      body: '<p>Starter body</p>'
    },
    models.starter
  );
  assert.equal(starter.excerpt, 'Starter summary');
  assert.equal(starter.body, '<p>Starter body</p>');
});

test('published demo SEO uses the exact locale and keeps false robot choices out of sitemap inputs', () => {
  const fields = {
    title: { en: 'Content title' },
    slug: 'public',
    _website: {
      version: 1,
      seoByLocale: {
        en: {
          title: 'Search title',
          description: 'Search description',
          robotsIndex: false,
          robotsFollow: false,
          canonicalPathOverride: '/news/canonical',
          ogImageAssetId: 'image'
        },
        el: { title: 'Άλλος τίτλος', robotsIndex: true }
      }
    }
  };
  const post = mapPostDetail(
    { snapshot: fields, _media: { image: { url: 'https://example.test/cover.png' } } },
    models.demo
  );
  assert.equal(post.title, 'Content title');
  assert.equal(post.seo.title, 'Search title');
  assert.equal(post.seo.description, 'Search description');
  assert.deepEqual(post.seo.robots, { index: false, follow: false });
  assert.equal(post.indexable, false);
  assert.ok(post.seo.canonical.endsWith('/news/canonical'));
  assert.equal(post.seo.ogImage, 'https://example.test/cover.png');
  fields._website.seoByLocale.en.canonicalPathOverride = '//elsewhere.test';
  assert.ok(mapPostDetail(fields, models.demo).seo.canonical.endsWith('/posts/public'));
});

test('custom post paths resolve localized slugs, metadata, per-language media and captions', () => {
  const model = {
    ...models.starter,
    posts: {
      apiId: 'stories',
      title: 'headline',
      excerpt: 'lead',
      body: 'copy',
      slug: 'permalink',
      cover: ['art.file'],
      caption: 'art.label'
    }
  };
  const post = mapPostDetail(
    {
      id: 'item',
      fields: {
        headline: { en: 'Headline', el: 'Τίτλος' },
        permalink: { el: 'νέα' },
        copy: { el: 'Σώμα' },
        lead: { el: 'Εισαγωγή' },
        art: { en: { label: 'English caption' }, el: {} },
        _website: { seoByLocale: { en: { title: 'English SEO', robotsIndex: false } } }
      },
      _mediaUsages: { 'art.file': { el: [{ assetId: 'local', alt: '', caption: 'Εικόνα' }] } },
      _media: { local: { url: 'https://media.example.test/el.png', caption: 'Default' } }
    },
    model,
    'el'
  );
  assert.equal(post.title, 'Τίτλος');
  assert.equal(post.excerpt, 'Εισαγωγή');
  assert.equal(post.body, 'Σώμα');
  assert.equal(post.slug, 'νέα');
  assert.equal(post.seo.title, 'Τίτλος');
  assert.equal(post.indexable, true);
  assert.equal(post.cover?.alt, '');
  assert.equal(post.cover?.caption, 'Εικόνα');
  assert.equal(post.cover?.groupCaption, '');
});
