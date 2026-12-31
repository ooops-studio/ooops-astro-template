import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'

const port = Number(process.env.CMS_PREVIEW_MOCK_PORT || 4403)
const cmsToken = 'e2e-cms-token'
const previewToken = 'opaque-preview-token-that-must-not-stay-in-the-url'

const json = (response, status, payload) => {
	response.writeHead(status, {'content-type': 'application/json; charset=utf-8'})
	response.end(JSON.stringify(payload))
}

createServer((request, response) => {
	const requestUrl = new URL(request.url || '/', `http://127.0.0.1:${port}`)
	if (requestUrl.pathname === '/health') return json(response, 200, {ok: true})
	if (requestUrl.pathname === '/cover.webm') {
		const file = readFileSync(new URL('../tests/fixtures/cover.webm', import.meta.url))
		const range = /^bytes=(\d+)-/.exec(request.headers.range || '')
		const start = Number(range?.[1] || 0)
		response.writeHead(range ? 206 : 200, {
			'content-type': 'video/webm', 'accept-ranges': 'bytes', 'content-length': file.length - start,
			...(range ? {'content-range': `bytes ${start}-${file.length - 1}/${file.length}`} : {})
		})
		return response.end(file.subarray(start))
	}
	if (requestUrl.pathname === '/cover.svg') {
		response.writeHead(200, {'content-type': 'image/svg+xml'})
		return response.end('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#b23b1f"/></svg>')
	}
	if (request.headers.authorization !== `Bearer ${cmsToken}`) return json(response, 401, {ok: false})
	if (request.method === 'GET' && !requestUrl.searchParams.has('preview')) {
		const article = {
			id: 'published-id', status: 'published',
			fields: {
				slug: {en: encodeURIComponent('νέα')}, title: {en: 'Published news'},
				description: {en: 'News summary'}, body: {en: '<p>Published body</p>'}
			}
		}
		switch (requestUrl.pathname) {
			case '/api/cms/v1/seo':
				return json(response, 200, {
					seoSettings: {site: {defaultRobotsIndex: true}, targets: []},
					seoPolicySettings: {sitemapEnabled: true}
				})
			case '/api/cms/v1/content/singles/home-page':
				return json(response, 200, {content: {fields: {hero: {en: {title: 'Demo home'}}}}})
			case '/api/cms/v1/content/collections/news/entries':
				return json(response, 200, {items: [article, {id: 'unpublished', status: 'draft'}]})
			case '/api/cms/v1/content/collections/news/entries/published-id':
				return json(response, 200, {item: article})
		}
	}
	if (requestUrl.pathname === '/api/cms/v1/content/collections/posts/entries/published-id') {
		if (requestUrl.searchParams.has('preview')) return json(response, 400, {ok: false})
		return json(response, 200, {ok: true, item: {id: 'published-id', snapshot: {
			slug: {en: 'closing%3A-news', el: 'νέα'}
		}}})
	}
	if (requestUrl.searchParams.get('preview') !== previewToken) return json(response, 403, {ok: false})

	if (requestUrl.pathname === '/api/cms/v1/preview/content/collections/news/renamed') {
		return json(response, 200, {
			ok: true, preview: true, apiId: 'news',
			item: {entryId: 'published-id', input: {title: {en: 'Renamed draft'}, slug: {en: 'renamed'}}}
		})
	}

	if (requestUrl.pathname === '/api/cms/v1/preview/content/singles/homepage') {
		return json(response, 200, {
			ok: true,
			preview: true,
			apiId: 'homepage',
			data: {
				title: 'Draft homepage',
				description: 'Content only visible in the CMS draft preview.',
				body: '<p>Draft-only homepage body.</p><ul><li>Ανακοινώσεις<ol><li><a href="/posts/">Latest posts</a></li></ol></li></ul>'
			}
		})
	}

	if (requestUrl.pathname === '/api/cms/v1/preview/content/collections/posts/draft-post') {
		return json(response, 200, {
			ok: true,
			preview: true,
			apiId: 'posts',
			item: {
				title: 'Draft collection entry',
				slug: 'draft-post',
				id: 'internal-id',
				entryId: 'internal-entry',
				canonicalSlug: 'internal-slug',
				input: {
					title: {en: 'Draft collection entry', el: 'Δοκιμαστικό άρθρο'},
					summary: {en: 'A CMS-only draft collection entry.', el: null},
					'robots-index': false,
					'cover-id': 'internal-cover',
					ownerID: 'internal-owner',
					venue: {en: 'Demo hall', el: 'Αίθουσα'},
					cover: {en: null, el: null},
					_website: {version: 1},
					assetId: 'internal-asset',
					relation: {title: 'Internal relation', id: '123'},
					body: '<p>Draft-only collection body.</p>'
				}
			}
		})
	}

	if (requestUrl.pathname === '/api/cms/v1/preview/content/collections/posts/cover-test') {
		const origin = 'http://127.0.0.1:' + port
		return json(response, 200, {
			ok: true, preview: true, apiId: 'posts',
			item: {
				entryId: 'published-id',
				_media: {
					clip: {url: origin + '/cover.webm', mimeType: 'video/webm'},
					picture: {url: origin + '/cover.svg', mimeType: 'image/svg+xml'}
				},
				_mediaUsages: {'cover.image': {
					en: [{assetId: 'clip', caption: 'Video caption'}],
					el: [{assetId: 'picture', alt: 'Εικόνα', caption: 'Λεζάντα'}],
					fr: []
				}},
				input: {
					slug: {en: 'changed-draft', el: 'αλλαγή'},
					title: {en: 'Video article', el: 'Δοκιμή'},
					cover: {en: {caption: 'Group caption'}, el: {}, fr: {image: [{assetId: 'picture'}]}}
				}
			}
		})
	}

	return json(response, 404, {ok: false})
}).listen(port, '127.0.0.1')
