import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WeatherapiSDK } from '../ts/dist/WeatherapiSDK.js'

// Exercise the built SDK all the way to the HTTP boundary without a live key.
const apikey = 'fixture+key&42'
const q = 'غزة & North / East'

function capture(reply, options = {}) {
  const requests = []
  const client = new WeatherapiSDK({
    apikey,
    ...options,
    system: {
      fetch: async (url, init) => {
        requests.push({ url: new URL(url), method: init.method })
        return Response.json(reply)
      }
    }
  })
  return { client, requests }
}

for (const [name, path, result] of [
  ['Current', 'current.json', { current: { temp_c: 0 }, location: { name: q } }],
  ['Forecast', 'forecast.json', { forecast: { forecastday: [] }, location: { name: q } }],
  ['Search', 'search.json', [{ name: q }]]
]) {
  test(name + ' sends the credential once and keeps it out of entity matches', async () => {
    const { client, requests } = capture(result)
    const match = { key: apikey, q }
    if (name === 'Forecast') match.day = 3
    const entity = name === 'Search'
      ? (await client.Search().list(match))[0]
      : await client[name]().load(match)

    assert.equal(requests.length, 1)
    const [{ method, url }] = requests
    assert.equal(method, 'GET')
    assert.equal(url.origin + url.pathname, 'https://api.weatherapi.com/v1/' + path)
    assert.deepEqual(url.searchParams.getAll('key'), [apikey])
    assert.equal(url.searchParams.get('q'), q)
    if (name === 'Forecast') {
      assert.equal(url.searchParams.get('days'), '3')
      assert.equal(url.searchParams.has('day'), false)
    }
    assert.deepEqual(entity.data(), name === 'Search' ? result[0] : result)
    assert.equal(Object.hasOwn(entity.match(), 'key'), false)
    if (name !== 'Search') assert.equal(entity.match().q, q)
  })
}

test('a renamed credential cannot appear in the returned match either', async () => {
  const { client, requests } = capture({ current: { temp_c: 1 } }, { auth: { name: 'token' } })
  const entity = await client.Current().load({ key: apikey, token: apikey, q })
  assert.equal(requests[0].url.searchParams.has('key'), false)
  assert.deepEqual(requests[0].url.searchParams.getAll('token'), [apikey])
  assert.deepEqual(entity.match(), { q })
})
