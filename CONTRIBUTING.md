# Contributing

Thanks for improving the WeatherAPI SDK.

## Before opening a pull request

Use Node.js 24 to match [CI](.github/workflows/ci.yml). From the repository root,
run the offline generated-client checks (no API key required):

```sh
cd ts
npm ci
npm test
```

`npm test` runs the build automatically through the package's `pretest` script.

For a faster check while editing utilities, run `npm run test-utility` from `ts/`.
It builds first, then runs only the utility tests. Run the full suite before opening a PR.

See [AGENTS.md](AGENTS.md) for the source layout and generator commands.

## Regenerating the client

The generator reads `openapi.json`; `openapi.source.json` is the full provider
snapshot. Change the focused input or `.sdk/model/project.aontu`, then regenerate
from `.sdk/`. Include the source change and regenerated output in the same pull
request. Do not hand-edit `ts/src/`. Do not commit API keys; use `WEATHERAPI_APIKEY` only in your local shell when running `scripts/live-smoke.mjs`.

## Reporting provider limitations

The SDK is generated from a focused provider specification. If an endpoint or field is missing, open an issue with the WeatherAPI documentation link, the expected request or response shape, and a minimal example. Live requests require your own API key and should not be included in issues or pull requests.

See [REPORT.md](REPORT.md) for known scope and verification limits.
