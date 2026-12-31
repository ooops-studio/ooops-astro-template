import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { templateConfig } from '../../src/template.config';
import { editorCmsCollection, editorCmsEntry, editorCmsSingle } from '../../src/lib/cms/editor-preview';

test('ordinary reads preserve published records and ordering without an Editor session', async () => {
  const post = Object.freeze({ id: 'one', title: 'Published' });
  const list = [post, { id: 'two', title: 'Second' }];
  assert.equal(await editorCmsSingle('homepage', post), post);
  assert.equal(await editorCmsEntry('posts', post), post);
  assert.equal(await editorCmsCollection('posts', list), list);
  assert.equal(await editorCmsEntry('posts', null), null);
});

test('only explicit text fields opt into drafts and post edits identify the selected entry', () => {
  const { bindings } = JSON.parse(readFileSync('optional/visual-editor/editor/components.json', 'utf8'));
  const editable = new Set<string>();
  for (const binding of bindings) {
    if (binding.mode === 'read-only') {
      assert.equal(binding.edit, undefined);
      continue;
    }
    assert.equal(binding.mode, 'draft-write');
    assert.equal(binding.edit.control, 'text');
    editable.add(binding.apiId + '.' + binding.fieldPath);
    if (binding.apiId === 'posts' && !templateConfig.optionalModules.posts) continue;
    const [file, marker] = binding.target.split('#');
    const page = readFileSync(file, 'utf8');
    assert.ok(page.includes(marker));
    if (binding.resource === 'collection') {
      assert.equal(binding.edit.entry.source, 'runtime');
      assert.match(page, /data-ooops-cms-entry-id/);
    }
  }
  assert.deepEqual(editable, new Set(['homepage.heading', 'posts.title']));
});
