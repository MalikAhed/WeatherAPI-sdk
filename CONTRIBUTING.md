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

## Editing README examples

Keep the first runnable example under `## Quickstart` in a fenced `ts` block,
even though readers save it as an `.mjs` file. The
[quickstart test](ts/test/ReadmeExample.test.ts) replaces client construction
with test mode. Setup that requires a real key before construction will still
run, so keep live-only steps outside the example.

The [example suite](ts/test/readme_examples.test.ts) also checks TypeScript
blocks in the root README, the TypeScript README and the API reference.
Run the full TypeScript suite after changing examples.

## Testing the smoke script offline

From the repository root, run `node --test scripts/live-smoke.test.mjs` with
Node.js 24. This is separate from `npm test` in `ts/`. It runs a copy of the
script against a temporary SDK stand-in, so it needs no build or API key.
It checks the command's output and exit status, not provider connectivity.

## Regenerating the client

The focused definition appears in both `openapi.json` and
`.sdk/def/openapi.json`. Compare them from the repository root before
regenerating:

```sh
git diff --no-index -- openapi.json .sdk/def/openapi.json
```

Exit status 1 means the copies differ. Review the differences before choosing
which edits to keep. The full provider snapshot, `openapi.source.json`, is
intentionally different.

After changing the focused definition or `.sdk/model/project.aontu`, regenerate
from `.sdk/`. Include the source change and regenerated output in the same pull
request. Do not hand-edit `ts/src/`.

## Diagnosing documentation checks

The [Documentation workflow](.github/workflows/docgen.yml) runs separately
from the TypeScript tests. Check the first failed step:

- **Generate documentation from the committed model** compiles the generator
  sources and runs Docgen. Check the build output before editing prose.
- **Install the pinned prose rules** downloads Vale rules. A failure here
  happens before the documentation is checked.
- **Check every edition** runs Docgen QA. Review the reported edition and file.

On a successful run, the `documentation` artifact contains the QA manifest,
not a published website.

## Optional live check

The smoke script imports the built client from `ts/dist/`. After the offline tests,
return to the repository root, set `WEATHERAPI_APIKEY` in your local shell, and run
`node scripts/live-smoke.mjs`. This sends a real request for Gaza by default;
set `WEATHERAPI_LOCATION` to query another location. Never commit your key.

## Reporting provider limitations

The SDK is generated from a focused provider specification. If an endpoint or field is missing, open an issue with the WeatherAPI documentation link, the expected request or response shape, and a minimal example. Live requests require your own API key and should not be included in issues or pull requests.

See [REPORT.md](REPORT.md) for known scope and verification limits.
