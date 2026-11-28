# Caleana Starter Plugin

A reference web plugin that displays every key/value pair from the default
`base-key-value-json-v1` transformer output, shows the raw payload the iframe
receives, and exposes two
export options (HTML + TXT) declared in its manifest.

## Features

- **Key/Value preview** – renders every captured field from the declared output in a
  responsive HTML table
- **Raw input viewer** – prints the exact transformer payload so plugin authors
  can see what the host delivered
- **Export support** – HTML (styled document) and TXT (plain key/value list),
  with progress reporting + `postMessage` fallback
- **Auto-resize** – resizes the iframe whenever rendered content changes

## Manifest

```json
{
  "name": "Starter Plugin",
  "generationMode": "supports-update",
  "hostGeneration": "transformer",
  "inputSchema": {
    "schemaId": "base-key-value-json-v1",
    "schemaVersion": "1.0.0",
    "jsonSchema": {
      "type": "object"
    }
  },
  "nativeOutputs": [
    {
      "format": "html",
      "mimeType": "text/html",
      "description": "Styled HTML table with all key/value pairs"
    },
    {
      "format": "txt",
      "mimeType": "text/plain",
      "description": "Plain text list of key/value pairs"
    }
  ],
  "exports": [
    {
      "format": "html",
      "label": "Download HTML",
      "source": "html"
    },
    {
      "format": "txt",
      "label": "Download Text",
      "source": "txt"
    }
  ]
}
```

The host reads this manifest during plugin upload and knows which native output
to request for each export button. If the host ever wants PDF, it will use the
HTML source and run it through the converter service.

`generationMode` controls whether the session UI offers contextual updates from
the current schema-shaped output state or only allows regenerate-from-scratch
flows. Set it to `"supports-update"` when your plugin output should support
baseline-aware updates, or `"regenerate-only"` when it should never be updated
from a prior baseline.

`hostGeneration` controls whether Caleana generates the plugin input. It
accepts `"transformer"` (the default when omitted) or `"none"`. Use
`"transformer"` when the host should invoke Transformer and deliver its
schema-shaped result to the iframe. Use `"none"` for a self-contained plugin:
the host does not invoke Transformer or queue a host Transformer generation for
that output, so the plugin owns the data and behavior it needs to render.

## Template parameters

The starter's `manifest.json` can optionally declare user-supplied
generation inputs with `parameters`. The host collects them when the user
adds the output to a session, then sends the structured values to generation as
`context.templateParameters`. They are not delivered to this iframe as runtime
data, so use them to influence generation rather than renderer behavior.

For example, add this complete static select declaration at the top level of
`manifest.json`:

```json
{
  "parameters": [
    {
      "key": "document_tone",
      "label": "Document tone",
      "description": "Tone to use in the generated document",
      "required": true,
      "control": {
        "component": "select",
        "placeholder": "Choose a tone",
        "options": {
          "source": "static",
          "items": [
            { "label": "Concise", "value": "concise" },
            { "label": "Detailed", "value": "detailed" }
          ]
        }
      }
    }
  ]
}
```

The available `control.component` values are `text`, `multiline`, `date`, and
`select`. Static select options are the only authorable option source today.
`remote-context` is reserved until its server-side Remote Context query
contract exists; do not use it in a new manifest.

See the [Plugin SDK template-parameter reference](https://github.com/caleana-ai/sdk/tree/main/packages/plugin-sdk#template-parameters)
for the complete field vocabulary, validation rules, and examples.

## Export Lifecycle

1. User clicks **Download HTML** or **Download Text**
2. Host sends `REQUEST_EXPORT` with a `requestId` and the `format` to return (HTML or TXT)
3. The plugin's `useExportRequest` handler assembles the blob and reports
   progress; the SDK replies with `EXPORT_READY` echoing the `requestId`
4. Host either downloads directly (matching format) or runs the blob through a
   converter if `format !== targetFormat`

## Development

The SDK installs from the public npm registry; no credentials are needed.

```bash
# Install dependencies
npm install

# Development mode (watch)
npm run dev

# Build for production
npm run build

# Type checking
npm run typecheck
```

## Project Structure

```
.
├── manifest.json          # Plugin manifest (capabilities)
├── src/
│   ├── index.tsx          # Entry point + lifecycle logging
│   └── StarterPlugin.tsx  # Main plugin component + export logic
├── public/               # Static assets
└── dist/                 # Build output (created by vite)
```

## Available Hooks

- `usePluginData()` - Access transformer output data
- `usePluginConfig()` - Access plugin configuration
- `useAutoResize()` - Auto-adjust iframe height
- `useExportRequest()` - Handle export requests
- `usePluginReady()` - Check if plugin is initialized

## Learn More

- [Caleana Documentation](https://docs.caleana.ai)
- [Plugin Development Guide](https://docs.caleana.ai/plugins)
- [Plugin SDK Reference](https://github.com/caleana-ai/sdk/tree/main/packages/plugin-sdk#readme)
