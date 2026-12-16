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

For the supplied smoke script, load your key into `WEATHERAPI_APIKEY` privately in your shell, then run:

```sh
node scripts/live-smoke.mjs
```

The script uses the generated SDK. It prints a short weather summary and exits with a failure code if the request fails. No key was available during this assessment, so a successful authenticated live call remains unverified.

## Checks

Start from the repository root:

```sh
cd ts
npm ci
npm test
```

The generated tests run offline. The recorded assessment run passed 218 tests,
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
The toolchain currently needs a peer-dependency workaround:

```sh
cd .sdk
npm ci --legacy-peer-deps
npm run generate
npx voxgig-sdkgen doctor
```

Edit the input or model and regenerate; keep the TypeScript output generated. The project overlay disables generated root files so this README and CI remain project-owned.

## License

MIT. Original project contributions are copyright Malik Abuallatta. Voxgig templates and bundled third-party code retain their notices; the provider specification retains its original terms. See [third-party notices](THIRD_PARTY_NOTICES.md). AI assisted research, generation and verification; its use is described in the report.
