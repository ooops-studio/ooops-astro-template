import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {createServer} from 'node:http'
import {test} from 'node:test'
import {promisify} from 'node:util'

const run = promisify(execFile)

async function audit(t, status, body, strict = true) {
	const server = createServer((_request, response) => {
		response.writeHead(status, {'content-type': 'application/json'})
		response.end(JSON.stringify(body))
	})
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
	t.after(() => server.close())
	const args = ['scripts/check-content-health.mjs', '--collections=projects']
	if (strict) args.push('--strict')
	return run(process.execPath, args, {
		env: {
			OOOPS_CMS_API_BASE_URL: `http://127.0.0.1:${server.address().port}/api/cms/v1`,
			OOOPS_CMS_API_TOKEN: 'test-only'
		},
		timeout: 10000
	})
}

test('an empty published collection is valid', async(t) => {
	const {stdout} = await audit(t, 200, {items: []})
	assert.match(stdout, /Content health check passed/)
})

test('strict mode rejects failed reads without printing CMS response details', async(t) => {
	await assert.rejects(audit(t, 401, {code: 'cms_api_token_expired', message: 'private detail'}), (error) => {
		assert.equal(error.code, 1)
		assert.match(error.stderr, /projects.*401/)
		assert.doesNotMatch(error.stdout + error.stderr, /private detail|test-only|check passed/)
		return true
	})
})

test('a malformed collection is never reported as a successful audit', async(t) => {
	const {stdout, stderr} = await audit(t, 200, {ok: true}, false)
	assert.doesNotMatch(stdout, /check passed/)
	assert.match(stderr, /projects.*items/)
})
