import {expect, test} from '@playwright/test'

const articlePath = '/posts/' + encodeURIComponent('νέα')

test('Demo uses runtime bindings and resolves an encoded public slug by stable ID', async ({page}) => {
	await page.goto('/')
	await expect(page.locator('h1')).toHaveText('Demo home')
	await page.goto('/posts')
	const link = page.getByRole('link', {name: 'Published news'})
	await expect(link).toHaveAttribute('href', articlePath)
	await link.click()
	await expect(page.locator('h1')).toHaveText('Published news')
	await page.reload()
	await expect(page.locator('article')).toContainText('Published body')
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://test.ooops.studio' + articlePath)
	expect(await page.content()).not.toContain('e2e-cms-token')
})

test('Demo excludes drafts and unsupported language paths on demand', async ({request}) => {
	for (const url of ['/el', '/xx/posts', '/xx' + articlePath, '/posts/unpublished', '/posts/missing']) {
		expect((await request.get(url)).status(), url).toBe(404)
	}
	const sitemap = await request.get('/sitemap.xml')
	expect(sitemap.ok()).toBe(true)
	const xml = await sitemap.text()
	expect(xml).toContain('https://test.ooops.studio' + articlePath)
	expect(xml).not.toContain('unpublished')
	expect(await (await request.get('/robots.txt')).text()).toContain('https://test.ooops.studio/sitemap.xml')
})

test('leaving a renamed Demo draft opens its published URL', async ({page}) => {
	const path = '/preview/content/collections/news/renamed'
	const response = await page.goto(path + '?preview=opaque-preview-token-that-must-not-stay-in-the-url')
	expect(response?.headers()['cache-control']).toContain('no-store')
	expect(new URL(page.url()).search).toBe('')
	await expect(page.locator('h1')).toHaveText('Renamed draft')
	await page.getByRole('link', {name: 'Exit preview'}).click()
	await expect(page).toHaveURL(articlePath)
	await expect(page.locator('h1')).toHaveText('Published news')
})
