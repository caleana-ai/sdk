# Session source integration

1. Change the identity and capabilities in `manifest.json` to match your adapter.
2. In Caleana team settings under Developer tools, create an installation and publish that exact manifest.
3. In each workspace, create a binding to the installation, configure and enable it,
   and grant the key's principal explicit consumer and resource permissions.
4. Set `CALEANA_API_KEY`, `CALEANA_INTEGRATION_ID` (the workspace binding UUID),
   and optionally `CALEANA_API_URL`. Run `npm install`, `npm run typecheck`, then
   `npm start`. Run one process per workspace binding.

The starter declares only a session source. Its handler writes synthetic context;
replace that context with your adapter's authorized source data. It advertises no
document destinations or lookup sources. Publishing or enabling an installation
is an operator action; starting this process does neither.

The first connection supplies a complete registration with a null revision.
After an operator withdraws a registration, inspect the current binding revision
and explicitly set `CALEANA_BINDING_REVISION` to reconnect. Do not retry with a
new revision automatically. SIGINT and SIGTERM close and drain the binding.

Keep credentials and worker state outside the manifest and workspace settings.
