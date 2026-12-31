import {templateConfig} from '../../src/template.config'
import {expect, test} from '@playwright/test'

const previewToken = 'opaque-preview-token-that-must-not-stay-in-the-url'

test('CMS draft preview trades the opaque token for a private cookie and exits to published content', async({context, page}) => {
	const published = await page.goto('/')
	expect(published?.status()).toBe(200)
	await expect(page.locator('body')).not.toContainText('Draft homepage')

	const handoff = await page.goto(`/preview/content/singles/homepage?preview=${previewToken}`)
	expect(handoff?.status()).toBe(200)
	expect(page.url()).toBe('http://127.0.0.1:4404/preview/content/singles/homepage')
	await expect(page.locator('[data-cms-preview-content]')).toContainText('Draft homepage')
	await expect(page.locator('body')).toContainText('Draft-only homepage body.')
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow')
	await expect(page.locator('#cms-analytics-runtime')).toHaveCount(0)
	await expect(page.locator('#cms-analytics-consent')).toHaveCount(0)

	const cookies = await context.cookies()
	const sessionCookie = cookies.find((cookie) => cookie.name === 'ooops_cms_preview')
	expect(sessionCookie?.httpOnly).toBe(true)
	expect(sessionCookie?.path).toBe('/preview/content/')
	expect(sessionCookie?.value).not.toContain(previewToken)

	await page.getByRole('link', {name: 'Exit preview'}).click()
	await expect(page).toHaveURL('http://127.0.0.1:4404/')
	await expect(page.locator('body')).not.toContainText('Draft homepage')
})

test('preview survives hover and keyboard focus until an explicit exit', async ({page}) => {
	const path = '/preview/content/singles/homepage'
	const exits: string[] = []
	page.on('request', request => {
		if (new URL(request.url()).pathname === '/preview/content/exit') exits.push(request.resourceType())
	})
	await page.goto(path + '?preview=' + previewToken)
	const exit = page.getByRole('link', {name: 'Exit preview'})
	await exit.focus()
	await exit.hover()
	// Observe the idle interval beyond Astro's 80 ms hover/focus prefetch debounce.
	await page.waitForTimeout(300)
	expect(exits).toEqual([])
	expect((await page.reload())?.status()).toBe(200)
	await expect(page.locator('[data-cms-preview-content]')).toContainText('Draft homepage')
	await exit.press('Enter')
	await expect(page).toHaveURL('http://127.0.0.1:4404/')
	expect(exits).toEqual(['document'])
	expect((await page.goto(path))?.status()).toBe(404)
})

test('an invalid opaque token cannot render draft content', async({page}) => {
	const response = await page.goto('/preview/content/singles/homepage?preview=invalid-token')
	expect(response?.status()).toBe(404)
	expect(response?.headers()['cache-control']).toContain('private, no-store')
	expect(response?.headers()['referrer-policy']).toBe('no-referrer')
	expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow')
	await expect(page.locator('body')).not.toContainText('Draft homepage')
})

test('collection preview is draft-only, private, and does not retain its token in the address bar', async({page}) => {
	const response = await page.goto(`/preview/content/collections/posts/draft-post?preview=${previewToken}`)
	expect(response?.status()).toBe(200)
	expect(response?.headers()['cache-control']).toContain('private, no-store')
	expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow')
	expect(page.url()).toBe('http://127.0.0.1:4404/preview/content/collections/posts/draft-post')
	await expect(page.locator('[data-cms-preview-content]')).toContainText('Draft collection entry')
	await expect(page.locator('body')).toContainText('Draft-only collection body.')
	// The draft fixture has no published version.
	await expect(page.getByRole('link', {name: 'Exit preview'})).toHaveAttribute('href', '/preview/content/exit?redirect=%2Fposts')
})

for (const width of [390, 1280]) {
	test(`preview shows localized content without serialized metadata at ${width}px`, async({page}) => {
		await page.setViewportSize({width, height: 844})
		await page.goto(`/preview/content/collections/posts/draft-post?preview=${previewToken}`)
		const content = page.locator('[data-cms-preview-content]')
		await expect(content).toContainText('A CMS-only draft collection entry.')
		await expect(content.locator('dt')).toHaveText(['venue'])
		await expect(content.locator('dd')).toHaveText(['Demo hall'])
		await expect(content).not.toContainText(/internal-|_website|canonicalSlug|[{}]/)
	})
}

test('draft rich text retains nested list markers and recognizable keyboard links', async({page}, info) => {
	await page.emulateMedia({reducedMotion: 'reduce'})
	await page.goto(`/preview/content/singles/homepage?preview=${previewToken}`)
	const content = page.locator('[data-cms-preview-content] .rich-text')
	const link = content.getByRole('link', {name: 'Latest posts'})
	await expect(link).toHaveAttribute('href', '/posts/')
	for (const width of [1280, 768, 360]) {
		await page.setViewportSize({width, height: 800})
		await expect(content.locator('ul > li')).toHaveCSS('list-style-type', 'disc')
		await expect(content.locator('ol > li')).toHaveCSS('list-style-type', 'decimal')
		await expect(link).toHaveCSS('text-decoration-line', 'underline')
		await expect(link).toBeInViewport()
		expect(await content.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
		await content.screenshot({path: info.outputPath('rich-text-' + width + '.png')})
	}
	await link.focus()
	await page.keyboard.press('Shift+Tab')
	await page.keyboard.press('Tab')
	await expect(link).toBeFocused()
	await expect(link).toHaveCSS('outline-style', 'solid')
})

test('private handoff keeps the selected language and drops unrelated query parameters', async({page}) => {
	const path = '/preview/content/collections/posts/draft-post'
	const errors: string[] = []
	page.on('pageerror', error => errors.push(error.message))
	await page.goto(path + '?locale=el-GR&other=ignore&preview=' + previewToken)
	expect(page.url()).toBe('http://127.0.0.1:4404' + path + '?locale=el-GR')
	await expect(page.locator('html')).toHaveAttribute('lang', 'el-GR')
	const content = page.locator('[data-cms-preview-content]')
	await expect(content.locator('h1')).toHaveText('Δοκιμαστικό άρθρο')
	await expect(content.locator('dd')).toHaveText('Αίθουσα')
	await expect(content).toContainText('A CMS-only draft collection entry.')
	await expect(page.locator('meta[name="google-site-verification"]')).toHaveCount(0)
	await page.reload()
	await expect(content.locator('h1')).toHaveText('Δοκιμαστικό άρθρο')
	await page.goto(path + '?locale=el%26other%3Dignore&preview=' + previewToken)
	expect(page.url()).toBe('http://127.0.0.1:4404' + path)
	await expect(content.locator('h1')).toHaveText('Draft collection entry')
	expect(errors).toEqual([])
})

test('localized covers play, seek, switch to an image and respect a cleared usage', async({page}, info) => {
	const path = '/preview/content/collections/posts/cover-test'
	const errors: string[] = []
	page.on('pageerror', error => errors.push(error.message))
	await page.emulateMedia({reducedMotion: 'reduce'})
	await page.setViewportSize({width: 1280, height: 900})
	await page.goto(path + '?preview=' + previewToken)
	const article = page.locator('[data-cms-preview-content]')
	const video = article.locator('video')
	await expect(video).toHaveAttribute('controls', '')
	await expect(article.locator('figcaption p')).toHaveText(['Video caption', 'Group caption'])
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.duration)).toBeGreaterThan(1)
	await video.evaluate(async(el: HTMLVideoElement) => {
		el.muted = true
		await el.play()
	})
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0)
	await video.evaluate((el: HTMLVideoElement) => { el.pause(); el.currentTime = 1 })
	await expect.poll(() => video.evaluate((el: HTMLVideoElement) => !el.seeking && el.currentTime)).toBe(1)
	await page.screenshot({path: info.outputPath('cover-desktop.png')})
	await page.setViewportSize({width: 360, height: 800})
	await page.goto(path + '?locale=el')
	await expect(video).toHaveCount(0)
	const image = article.locator('figure img')
	await expect(image).toHaveAttribute('alt', 'Εικόνα')
	await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(320)
	await expect(article.locator('figcaption')).toHaveText('Λεζάντα')
	const exit = page.getByRole('link', {name: 'Exit preview'})
	const href = await exit.getAttribute('href')
	expect(new URL(href!, page.url()).searchParams.get('redirect')).toBe(
		templateConfig.i18nEnabled ? '/el/posts/' + encodeURIComponent('νέα') : '/posts/closing%3A-news'
	)
	await page.evaluate(() => { document.documentElement.style.fontSize = '125%' })
	const banner = page.locator('[data-cms-preview-banner]')
	await expect(banner).toHaveCSS('position', 'sticky')
	expect(await banner.evaluate(el => el.getBoundingClientRect().bottom))
		.toBeLessThanOrEqual(await page.locator('header.site-header').evaluate(el => el.getBoundingClientRect().top))
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
	await page.screenshot({path: info.outputPath('cover-mobile.png'), fullPage: true})
	await exit.focus()
	await expect(exit).toBeFocused()
	await page.goto(path + '?locale=fr')
	await expect(article.locator('figure')).toHaveCount(0)
	expect(errors).toEqual([])
})
