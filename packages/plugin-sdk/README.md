# Caleana Plugin SDK

The Caleana Plugin SDK enables developers to create React-based plugins that render document outputs inside secure iframe sandboxes.

## Features

- 🔒 **Secure Iframe Execution** - Plugins run in isolated sandboxes
- 📡 **postMessage Communication** - Safe communication between host and plugin
- ⚛️ **React Integration** - Full React support with hooks and context
- 🎨 **Auto-resize** - Automatic iframe resizing based on content
- 🔧 **TypeScript Support** - Complete TypeScript typings
- 🚀 **Easy Development** - Simple API for quick plugin creation

## Installation

This package is private and published to the Caleana organization on GitHub Packages.
Add `@caleana-ai:registry=https://npm.pkg.github.com` to your project's `.npmrc`
and authenticate with a GitHub personal access token (classic) with `read:packages`
and access to this package before installing:

```sh
npm login --scope=@caleana-ai --auth-type=legacy --registry=https://npm.pkg.github.com
```

```bash
npm install @caleana-ai/plugin-sdk react react-dom
```

## Quick Start

### 1. Create a Plugin Component

```tsx
import React from "react"
import { usePluginData, useAutoResize } from "@caleana-ai/plugin-sdk"

const MyPlugin = () => {
  const pluginData = usePluginData()
  useAutoResize() // Automatically resize iframe to fit content

  if (!pluginData) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <h1>{pluginData.templateName}</h1>
      <pre>{JSON.stringify(pluginData.transformerOutput, null, 2)}</pre>
    </div>
  )
}
```

### 2. Initialize Your Plugin

```tsx
import React from "react"
import { createRoot } from "react-dom/client"
import { PluginProvider, type PluginLifecycle } from "@caleana-ai/plugin-sdk"
import MyPlugin from "./MyPlugin"

const lifecycle: PluginLifecycle = {
  init: async (config) => {
    console.log("Plugin initialized:", config)
  },
  onDataUpdate: async (data) => {
    console.log("Rendering with data:", data)
  },
  cleanup: async () => {
    console.log("Plugin cleanup")
  },
}

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("root")
  if (container) {
    const root = createRoot(container)
    root.render(
      <PluginProvider lifecycle={lifecycle}>
        <MyPlugin />
      </PluginProvider>
    )
  }
})
```

## Available Hooks

### `usePluginData()`

Access the data sent from the host application.

```tsx
const pluginData = usePluginData()
// Returns: PluginData | null
```

### `usePluginConfig()`

Access the plugin configuration.

```tsx
const config = usePluginConfig()
// Returns: PluginConfig | null
```

### `usePluginResize()`

Manually trigger iframe resize.

```tsx
const requestResize = usePluginResize()
requestResize(500) // Resize to specific height
requestResize() // Auto-calculate height
```

### `useAutoResize()`

Automatically resize iframe when content changes.

```tsx
useAutoResize() // Observe all changes
useAutoResize([dependency1, dependency2]) // Observe specific dependencies
```

### `usePluginReady()`

Track plugin initialization and render state.

```tsx
const { isReady, hasRendered } = usePluginReady()
```

## Plugin Lifecycle

Every plugin must implement the `PluginLifecycle` interface:

```tsx
interface PluginLifecycle {
  init: (config: PluginConfig) => void | Promise<void>
  render: (data: PluginData) => void | Promise<void>
  cleanup?: () => void | Promise<void>
}
```

## Data Types

### PluginData

Data received from the host application:

```tsx
interface PluginData {
  templateId: string
  templateName: string
  transformerOutput: TransformerOutput
}
```

The wire payload has exactly these fields. Application content and any
renderer-specific input belong in `transformerOutput.data`, described by its
declared schema. Top-level extension bags are rejected. The SDK adds its own
local `timestamp` after receiving and validating a payload.

### TransformerOutput

The transformed data from document processing:

```tsx
interface TransformerOutput {
  schema: {
    schemaId: string
    schemaVersion: string
    jsonSchema: Record<string, unknown>
  }
  data: unknown
}
```

## Building Your Plugin

1. Set up your build tooling (webpack, vite, etc.)
2. Configure to output a single HTML file with embedded JS
3. Upload the built plugin to Caleana
4. The plugin will be processed by the Caleana builder service

## Host generation

Declare `hostGeneration` in the web plugin build manifest to choose whether
Caleana generates input for the iframe:

```json
{
  "hostGeneration": "transformer"
}
```

`hostGeneration` accepts `"transformer"` or `"none"` and defaults to
`"transformer"` when omitted. With `"transformer"`, the host invokes
Transformer and provides the schema-shaped result through `PluginData`.

Use `"none"` for a self-contained plugin:

```json
{
  "hostGeneration": "none"
}
```

For `"none"`, the host neither invokes Transformer nor queues a host
Transformer generation for that output. The plugin owns the data and behavior
it needs to render.

## Template parameters

Declare optional template parameters in the web plugin's build manifest. They
are user-supplied inputs collected when an output is added to a session;
they are sent to document generation as structured
`context.templateParameters`.

They are deliberately **not** iframe runtime data. A renderer continues to
receive only its normal `PluginData` / transformer output through the SDK.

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

Each item is a `TemplateParameterDefinition`:

| Field         | Required | Description                                                                                       |
| ------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `key`         | yes      | Stable identifier. Start with a letter; use letters, digits, `_`, or `-` (maximum 64 characters). |
| `label`       | yes      | User-facing field label.                                                                          |
| `description` | no       | Supporting user-facing help text.                                                                 |
| `required`    | yes      | Set to `true` to require a value before adding the output to a session.                           |
| `control`     | yes      | Input control described below.                                                                    |

### Parameter inputs

`control.component` supports `text`, `multiline`, `date`, and `select`.
`text`, `multiline`, and `date` accept optional `placeholder` and
`defaultValue`; date defaults use `YYYY-MM-DD`.

For `select`, provide `options`. Only static options are authorable today:

```json
{
  "component": "select",
  "options": {
    "source": "static",
    "items": [{ "label": "Display label", "value": "stable-value" }]
  }
}
```

`remote-context` is reserved for a future server-side Remote Context query
contract. Do not declare it in new plugin manifests: the browser never calls
configured webhooks directly.

### Example Package Structure

```
my-plugin/
├── src/
│   ├── index.tsx
│   └── MyPlugin.tsx
├── public/
│   └── index.html
├── package.json
├── webpack.config.js
└── tsconfig.json
```

## Examples

See the `examples/` directory for complete plugin implementations:

- **Markdown Key-Value Renderer** - Renders transformer outputs as markdown tables

## Communication Protocol

The SDK handles secure communication between the host and plugin iframe using postMessage:

The authoritative wire schemas and inferred types live in
`@caleana-ai/plugin-sdk/protocol`. Messages use `{ type, payload }`. The host
and SDK validate incoming messages before handling them.

### Host → Plugin Messages

- `PLUGIN_CONFIG` — initializes the plugin; subsequent messages update display options
- `DATA_STREAM` — delivers schema-labelled transformer output
- `RESIZE_REQUEST` — asks the plugin to report its height
- `REQUEST_EXPORT` — requests an export with a `requestId`, source format and target format

### Plugin → Host Messages

- `READY` — plugin initialization completed
- `RESIZE` — reports iframe height
- `ERROR` — reports initialization or data-update failure
- `OUTPUT_CHANGED` — reports edited output
- `EXPORT_READY` — returns the export as a structured-clone Blob
- `EXPORT_ERROR` — reports export failure
- `EXPORT_PROGRESS` — reports export progress

Every export response echoes the request's `requestId`. URL export sources are
rejected. Cleanup invalidates in-flight initialization, data updates and exports;
their eventual results cannot signal readiness or complete an old host request.

## Security

The SDK accepts messages from the parent frame at the configured or detected
host origin and sends payloads only to that origin. Iframe sandbox permissions
and network restrictions are controlled by the host, outside the SDK.

## Development Guidelines

1. Keep plugins focused on a single responsibility
2. Handle loading and error states gracefully
3. Use TypeScript for better development experience
4. Test with various transformer output formats
5. Optimize for performance in iframe context

## Runnable example

Copy [`examples/web-plugin`](https://github.com/caleana-ai/sdk/tree/main/examples/web-plugin)
into your own project directory, then run `npm install`, `npm run typecheck`
and `npm run build`.

## License

MIT
