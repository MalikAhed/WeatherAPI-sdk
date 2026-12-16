import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

// Run the CLI against a local SDK stand-in, never a real key or service.
const root = mkdtempSync(join(tmpdir(), 'weather-smoke-'))
after(() => rmSync(root, { recursive: true, force: true }))
mkdirSync(join(root, 'scripts'))
mkdirSync(join(root, 'ts', 'dist'), { recursive: true })
copyFileSync(new URL('./live-smoke.mjs', import.meta.url), join(root, 'scripts', 'live-smoke.mjs'))
writeFileSync(join(root, 'ts', 'dist', 'WeatherapiSDK.js'), `
  exports.WeatherapiSDK = class {
    constructor({ apikey }) { this.apikey = apikey }
    Current() {
      return {
        load: async ({ key, q }) => {
          if (!key || key !== this.apikey) throw new Error('Key mismatch')
          if (q === 'fail') throw new Error('Request failed for key=' + key)
          return { data: () => ({ location: { name: q }, current: { temp_c: 0 } }) }
        }
      }
    }
  }
`)

function run(env) {
  const result = spawnSync(process.execPath, ['scripts/live-smoke.mjs'], {
    cwd: root, env, encoding: 'utf8'
  })
  if (result.error) throw result.error
  return result
}

test('a missing key gives setup instructions', () => {
  const result = run({})
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Set WEATHERAPI_APIKEY/)
})

test('default location accepts zero degrees and a missing condition', () => {
  const result = run({ WEATHERAPI_APIKEY: 'test-only' })
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Gaza/)
  assert.match(result.stdout, /temperatureC: 0/)
})

test('a supplied location overrides the default', () => {
  const result = run({ WEATHERAPI_APIKEY: 'test-only', WEATHERAPI_LOCATION: 'New York' })
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /New York/)
})

test('request errors do not print the key', () => {
  const result = run({ WEATHERAPI_APIKEY: 'test-only', WEATHERAPI_LOCATION: 'fail' })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Weather check failed/)
  assert.doesNotMatch(result.stdout + result.stderr, /test-only/)
})
