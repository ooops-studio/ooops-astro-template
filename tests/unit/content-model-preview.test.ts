import assert from 'node:assert/strict';
import test from 'node:test';
// The content profile is read at module initialization.
process.env.OOOPS_CMS_CONTENT_MODEL = 'demo';
const { previewContent, previewLocale } = await import('../../src/lib/cms-preview/content');

test('private preview selects the requested language and rejects non-locales', () => {
  const data = {
    fields: {
      title: { el: 'Δοκιμή', en: 'Test' },
      description: { en: 'Fallback' },
      body: { el: 'Κείμενο' },
      _website: { id: 'hidden' }
    },
    entryId: 'private'
  };
  const result = previewContent(data, '/preview', 'item', 'el');
  assert.equal(result.title, 'Δοκιμή');
  assert.equal(result.description, 'Fallback');
  assert.equal(result.body, 'Κείμενο');
  assert.deepEqual(result.fields, []);
  assert.equal(previewContent(data, '/preview', 'item').title, 'Test');
  assert.equal(previewLocale('el&preview=leak'), undefined);
  assert.equal(previewLocale('el-GR'), 'el-GR');
});

test('demo preview respects both a Greek cover and an explicitly cleared usage', () => {
  const item = {
    input: { cover: { el: { image: [{ assetId: 'photo' }] } } },
    _media: { photo: { url: 'https://media.example.test/el.png' } }
  };
  const usage = (el: unknown[]) => ({ ...item, _mediaUsages: { 'cover.image': { el } } });
  const image = previewContent(usage([{ assetId: 'photo', alt: 'Εικόνα' }]), '/preview', 'item', 'el');
  assert.equal(image.cover?.url, 'https://media.example.test/el.png');
  assert.equal(image.cover?.alt, 'Εικόνα');
  assert.equal(previewContent(usage([]), '/preview', 'item', 'el').cover?.url, null);
});

test('Greek demo home preview projects hero content without internal fields', () => {
  const hero = { en: { title: 'Home' }, el: { title: 'Αρχική', description: 'Ελληνική περιγραφή' } };
  const result = previewContent(
    { title: 'Home', description: 'Default', snapshot: { hero, entryId: 'private', _website: { version: 1 } } },
    '/',
    'Home',
    'el'
  );
  assert.equal(result.title, 'Αρχική');
  assert.equal(result.description, 'Ελληνική περιγραφή');
  assert.deepEqual(result.fields, []);
  assert.deepEqual(result.seo.robots, { index: false, follow: false });
});

test('draft cover distinguishes video and image and keeps usage captions separate from group text', () => {
  const item = {
    cover: { en: { image: [{ assetId: 'clip' }], caption: 'Group' } },
    _media: {
      clip: { url: 'https://media.example.test/news.mp4', mimeType: 'video/mp4', caption: { en: 'Original' } }
    },
    _mediaUsages: { 'cover.image': { en: [{ assetId: 'clip', caption: 'Local' }] } }
  };
  const cover = previewContent(item, '/preview', 'item', 'en').cover;
  assert.equal(cover?.video, true);
  assert.equal(cover?.caption, 'Local');
  assert.equal(cover?.groupCaption, 'Group');
  assert.equal(cover?.url, 'https://media.example.test/news.mp4');
});
