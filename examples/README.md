# Examples

Copy an example outside this repository, then use its npm scripts.

```sh
cp -R examples/web-plugin ../my-plugin
cd ../my-plugin
npm install
npm run typecheck
npm run build
```

For a Node integration, copy `examples/integration` instead. Its README describes
manifest publication, workspace binding and environment variables. After setup,
run `npm install`, `npm run typecheck` and `npm start`.

Both examples pin the SDK versions released from this repository and install them
from the public npm registry.
