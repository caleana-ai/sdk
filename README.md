# Caleana SDKs

Public packages for building on Caleana:

| Package | Use it to |
| --- | --- |
| [`@caleana-ai/integration-sdk`](packages/integration-sdk) | build a Node integration that registers with Caleana, answers lookups and receives documents |
| [`@caleana-ai/plugin-sdk`](packages/plugin-sdk) | build an interactive output plugin that runs inside Caleana's sandboxed iframe |
| [`@caleana-ai/integration-protocol`](packages/integration-protocol) | validate the wire contracts both SDKs share |

```sh
npm install @caleana-ai/integration-sdk
npm install @caleana-ai/plugin-sdk
```

Copyable starting points are in [`examples/`](examples). Each package README
documents its API.

## Working on this repository

This repository is generated from Caleana's canonical SDK sources, so changes are
made upstream and arrive here with each release. Issues are welcome.

```sh
npm ci
npm run verify
```

`verify` builds all three packages in dependency order, type-checks and tests
them, packs each archive and installs the archives into the examples with an
empty npm configuration, then exercises the web plugin in Chromium.

## License

MIT
