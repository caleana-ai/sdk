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

npm trusted publishing is configured for each package with repository
`caleana-ai/sdk` and workflow `publish.yml`. Push a `release-*` tag, or run the
workflow manually, as `caleana-engineering`. The workflow requires that actor and a
public repository, runs `verify`, then publishes each package version that is not
yet on npm with provenance. A version already published with identical contents
is skipped; a version already published with different contents fails, so bump it
upstream. No npm token is stored in this repository.

A package's first version must exist on npm before trusted publishing can be
configured for it. Publish that first version manually as `caleana-engineering`
after `npm whoami` confirms the account.
