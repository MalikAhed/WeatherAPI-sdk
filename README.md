# WeatherAPI SDK

A TypeScript client for [WeatherAPI.com](https://www.weatherapi.com/docs/), built with [Voxgig SDKGen](https://voxgig.com/sdk). This is an unofficial client and has not been published to npm.

## Operations

| Task | SDK method | Match fields | Result |
| --- | --- | --- | --- |
| [Current weather](ts/REFERENCE.md#currententity) | `Current().load()` | `key`, `q` | One entity |
| [Forecast](ts/REFERENCE.md#forecastentity) | `Forecast().load()` | `key`, `q`, `day` | One entity |
| [Location search](ts/REFERENCE.md#searchentity) | `Search().list()` | `key`, `q` | Array of entities |

Pass the match fields together as one object. For example, for a three-day
forecast use `client.Forecast().load({ key: apiKey, q: 'Gaza', day: 3 })`.
The generated TypeScript field is `day` (singular), corresponding to the
provider's `days` query parameter.

## Quickstart

Use Node 24. Clone the repository, then install and build the client:

```sh
git clone https://github.com/MalikAhed/WeatherAPI-sdk.git
cd WeatherAPI-sdk/ts
npm ci
npm run build
```

Return to the repository root after building:

```sh
cd ..
```

Save the following example as `weather-example.mjs` in the repository root.
Replace the placeholder with your API key in your local copy, then run
`node weather-example.mjs`. Never commit a real key. To keep your key out of
example files, use the environment-variable smoke script shown below instead:

```ts
import { WeatherapiSDK } from './ts/dist/WeatherapiSDK.js'

const apiKey = 'YOUR_WEATHERAPI_APIKEY'
const client = new WeatherapiSDK({ apikey: apiKey })
const weather = await client.Current().load({ key: apiKey, q: 'Gaza' })
console.log(weather.data())
```

`Current().load()` returns an entity. Call `.data()` to read its weather response. The generated match type currently requires `key` as well as the constructor's `apikey`; this duplication is recorded in the report.

## Live smoke check

From the repository root after building, set `WEATHERAPI_APIKEY` privately in
your shell. Set `WEATHERAPI_LOCATION` to override the default location of Gaza.

```sh
node scripts/live-smoke.mjs
```

A successful request prints the location, temperature in Celsius and condition
text when available. If the command fails:

- **Cannot find the SDK module:** run `npm run build` in `ts/` after installing dependencies.
- **Set WEATHERAPI_APIKEY:** make sure the variable is exported to the Node process.
- **Weather check failed:** check the key, location and plan. The script also
  rejects responses missing a location name or numeric temperature. It omits
  raw SDK errors because they may contain request credentials.

No key was available during the assessment, so an authenticated call remains unverified.

## Checks

Start from the repository root:

```sh
cd ts
npm ci
npm test
cd ..
node --test scripts/*.test.mjs
```

The generated tests run offline. The [request contract tests](scripts/request-contract.test.mjs)
inject a fake HTTP transport into the built client and inspect the actual URLs.
They verify Arabic query encoding, the forecast parameter name, and that
each request sends exactly one credential while returned entity matches omit it.
The [CLI tests](scripts/live-smoke.test.mjs) check output and failure handling
without a live account.

The recorded assessment run passed 218 tests,
with 0 failures and 11 skipped checks for features that were not selected.
These are historical results; use the current CI run or `npm test` output for
the status of your checkout. See [the report](REPORT.md) for the full-spec bulk failure and live-testing limitation. CI runs the complete suite and reports failures.

## Files

| Path | Purpose |
| --- | --- |
| `.sdk/def/openapi.json` | Focused provider input used for this assessment |
| `.sdk/model/project.aontu` | Repository, author and package decisions |
| `.sdk/` | Generator, model, templates and components |
| `ts/src/` | Generated TypeScript client |
| `ts/test/` | Generated offline tests |
| `scripts/live-smoke.mjs` | Short example using the generated client |
| `REPORT.md` | Findings, test results and recommendations |

The assessment surface contains three entities: `Current`, `Forecast`, and `Search`. The complete provider snapshot is kept in `openapi.source.json` for reference. Read [the TypeScript reference](ts/REFERENCE.md) for their arguments.

## Regenerate

Start from the repository root, even if you previously ran checks from `ts`.
Use the locked peer dependencies. Skipping them leaves the generator without its logger.

```sh
cd .sdk
npm ci
npm run generate
npx voxgig-sdkgen doctor
```

The generator reports one intentional template customization in
[`MakeSpecUtility.ts`](.sdk/tm/ts/src/utility/MakeSpecUtility.ts).
WeatherAPI declares the same key as a required query field and an authentication
parameter. The template marks it as private even when adding authentication
leaves its value unchanged. Keep the request contract tests passing when upgrading.

Edit the input or model and regenerate. Keep the TypeScript output generated. The project overlay disables generated root files so this README and CI remain project-owned.

## License

MIT. Original project contributions are copyright Malik Abuallatta. Voxgig templates and bundled third-party code retain their notices; the provider specification retains its original terms. See [third-party notices](THIRD_PARTY_NOTICES.md). AI assisted research, generation and verification; its use is described in the report.
