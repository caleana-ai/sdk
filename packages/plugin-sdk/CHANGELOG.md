# @caleana-ai/plugin-sdk

## 0.4.3

### Patch Changes

- Documentation and fixture clean-up: the integration SDK README describes only what an integration needs to deploy, and the protocol's conformance fixtures use example prompt and model names. No API changes.
- Updated dependencies
  - @caleana-ai/integration-protocol@2.0.2

## 0.4.2

### Patch Changes

- The README installs the package from the public npm registry. The package contents are otherwise unchanged.

## 0.4.1

### Patch Changes

- Republished through the release workflow with npm provenance. The package contents are unchanged.
- Updated dependencies
  - @caleana-ai/integration-protocol@2.0.1

## 0.4.0

### Minor Changes

- 70f4b53: Define validated integration capability, registration and settings contracts and
  one public plugin manifest schema. Share canonical template-parameter wire
  schemas without exposing private runtime helpers.
- 70f4b53: Remove the top-level PluginData metadata extension bag and reject undeclared
  payload properties. Application and renderer inputs use the declared
  transformerOutput schema/data contract. Keep the SDK's locally generated
  timestamp after validation.
  
  Update the web starter and its documentation to consume the declared output
  without a metadata side channel.
- fe6d863: `@caleana-ai/web-sdk` is now `@caleana-ai/plugin-sdk`, named for what it builds: output plugins that run inside Caleana. Install `@caleana-ai/plugin-sdk` and change your imports, including the `/protocol` and `/manifest` subpaths; the API is otherwise unchanged. The package continues the web SDK's version line.
- 70f4b53: Prepare public npm packages from the reproducible workspace. Integration SDK DTOs and validation use the public integration protocol, without private contract dependencies. Ship compiled entry points and concrete packed dependency versions. Existing GitHub-pinned plugin consumers remain on their published release until the public successor is available.
  
  Share the canonical document revision origin schema through the public integration protocol. Delivery claims and pushed writeback events preserve append-only schema-conversion provenance without exposing clinical content or treating conversion as a new model generation.
  
  Expose the required document configuration token and canonical recording-prefix proofs in the public generation input.

### Patch Changes

- cd07b81: The integration SDK is now built entirely from public source. The `node/ai`, `node/observability` and `node/observability/preload` entry points are removed; the SDK no longer bundles an AI or telemetry runtime, and authenticated requests still carry the caller's active W3C trace context. All three packages now link to their source in the public `caleana-ai/sdk` repository, and the integration SDK ships its licence.
- 9ea2245: Use `unknown[]` for auto-resize dependencies without changing runtime behavior.
- Updated dependencies [fff377a]
- Updated dependencies [70f4b53]
- Updated dependencies [b135b6a]
- Updated dependencies [5fff86b]
- Updated dependencies [70f4b53]
- Updated dependencies [9086564]
- Updated dependencies [cca9755]
- Updated dependencies [dda2968]
- Updated dependencies [cd07b81]
  - @caleana-ai/integration-protocol@2.0.0
