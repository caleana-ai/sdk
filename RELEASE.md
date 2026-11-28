# Releasing

Packages publish in dependency order:

1. `@caleana-ai/integration-protocol`
2. `@caleana-ai/integration-sdk`
3. `@caleana-ai/plugin-sdk`

Versions and changelogs are prepared upstream and arrive in the commit being
released. `npm ci` and `npm run verify` must pass on that commit. Review the
archives under `artifacts/`: they contain compiled JavaScript, declarations,
README and LICENSE files, the protocol's conformance fixtures and Rust crate
source, and the SDK's native Rust client. They never contain TypeScript source,
tests, source maps or private dependencies.

## Identity

Every commit, tag, release and publication in this repository uses the
`caleana-engineering` GitHub and npm accounts, with commit identity
`Caleana Engineering <engineering@caleana.ai>`. Never push, tag or publish from a
personal account: GitHub and npm record the acting account permanently.

## Publishing

Only the `publish.yml` workflow publishes: `scripts/publish.mjs` refuses to run
anywhere else. npm trusted publishing is configured for each package with
repository `caleana-ai/sdk` and workflow `publish.yml`. Push a `release-*` tag,
or run the workflow manually, as `caleana-engineering`. The workflow requires that
actor and a public repository, runs `verify`, publishes each package version not
yet on npm with provenance from its package directory, then runs
`scripts/check-registry.mjs --wait`. That check fails on a personal publisher,
author, maintainer or email, or on a local path in the published metadata. A
version already published with identical contents is skipped; different contents
fail, so bump the version upstream. No npm token is stored in this repository.

Never publish from a developer machine or by archive path: npm records the local
path, and published metadata can never be edited.
