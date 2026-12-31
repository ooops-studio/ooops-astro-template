import {defineConfig} from '@playwright/test'

export default defineConfig({
	testDir: './tests/test-site',
	workers: 1,
	use: {baseURL: 'http://127.0.0.1:4419'},
	webServer: [
		{
			command: 'CMS_PREVIEW_MOCK_PORT=4418 node scripts/e2e-cms-preview-mock.mjs',
			url: 'http://127.0.0.1:4418/health'
		},
		{
			command: [
				'pnpm exec wrangler dev --config wrangler.test-site.jsonc --local --ip 127.0.0.1 --port 4419',
				'--var OOOPS_CMS_API_BASE_URL:http://127.0.0.1:4418/api/cms/v1',
				'--var OOOPS_CMS_API_TOKEN:e2e-cms-token',
				'--var OOOPS_CMS_PREVIEW_ENABLED:true',
				'--var OOOPS_CMS_PREVIEW_SESSION_SECRET:e2e-preview-session-secret-for-tests'
			].join(' '),
			port: 4419,
			timeout: 90_000
		}
	]
})
