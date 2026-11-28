# Caleana Plugin System - Usage Guide

## Overview

The Caleana Plugin System allows you to replace static template outputs (like PDF forms) with dynamic, streaming React components that run in secure iframe sandboxes.

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Host App      │───▶│  PluginRenderer  │───▶│ Iframe Plugin   │
│ (Caleana UI)│    │   Component      │    │   Component     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                        ┌──────────────────┐    ┌─────────────────┐
                        │   postMessage    │    │ Plugin SDK      │
                        │  Communication   │    │ Hooks & State   │
                        └──────────────────┘    └─────────────────┘
```

## Creating a Plugin from the Example

From the root of [caleana-ai/sdk](https://github.com/caleana-ai/sdk), copy the
example outside the repository:

```bash
cp -R examples/web-plugin ../my-plugin
cd ../my-plugin
npm install
npm run typecheck
npm run build
```

The example installs the SDK from the public npm registry.

### Plugin Structure

```
my-markdown-plugin/
├── src/
│   ├── index.tsx           # Entry point with lifecycle
│   └── MarkdownPlugin.tsx  # Main React component
├── public/
│   └── index.html         # HTML template
├── dist/                  # Built output
├── package.json          # Plugin metadata
├── vite.config.ts        # Build configuration
└── tsconfig.json         # TypeScript config
```

## Plugin Development

### 1. Plugin Lifecycle (Streaming)

```tsx
// src/index.tsx
const lifecycle: PluginLifecycle = {
  init: async (config) => {
    // One-time initialization
    console.log("Plugin initialized:", config)
  },
  onDataUpdate: async (data) => {
    // Handle streaming data updates
    console.log("Data update:", data)
    // React components will automatically re-render via context
  },
  cleanup: async () => {
    // Cleanup when plugin is unmounted
    console.log("Plugin cleanup")
  },
}
```

### 2. React Component with Hooks

```tsx
// src/MarkdownPlugin.tsx
import React from "react"
import { usePluginData, useAutoResize } from "@caleana-ai/plugin-sdk"

const MarkdownPlugin = () => {
  const pluginData = usePluginData() // Automatically updates on data stream
  useAutoResize() // Automatically resize iframe

  if (!pluginData) {
    return <div>Loading...</div>
  }

  // Render your data
  return <div>{/* Your component */}</div>
}
```

### 3. Available Hooks

- `usePluginData()` - Access streaming transformer data
- `usePluginConfig()` - Access plugin configuration
- `useAutoResize()` - Automatic iframe resizing
- `usePluginReady()` - Track initialization state

## Integration with Builder Service

### 1. Plugin declaration (`manifest.json`)

Ship `manifest.json` with the plugin ZIP. Validate it with the canonical public
schema before uploading:

```typescript
import { pluginManifestSchema } from "@caleana-ai/plugin-sdk/manifest"

const manifest = pluginManifestSchema.parse(manifestJson)
```

Declare the plugin's name, version, author, generation mode, input schema, native
output formats and export mappings there. The builder and host consume the
same strict schema. `package.json` describes dependencies and build commands.

### 2. Build Process

1. Developer uploads plugin ZIP to S3
2. SQS triggers builder service
3. Builder extracts and runs `npm run build`
4. Built plugin is stored and made available
5. Host app loads plugin via iframe

### 3. Runtime Communication

```mermaid
sequenceDiagram
    participant Host as Host App
    participant Plugin as Plugin Iframe
    participant SDK as Plugin SDK

    Host->>Plugin: postMessage(PLUGIN_CONFIG)
    Plugin->>SDK: Initialize with config
    SDK->>Host: postMessage(READY)

    loop Data Streaming
        Host->>Plugin: postMessage(DATA_STREAM)
        Plugin->>SDK: Update data
        SDK->>SDK: Trigger React re-render
        Plugin->>Host: postMessage(RESIZE)
    end
```

## Example: Markdown Table Plugin

### Component Implementation

```tsx
const MarkdownTablePlugin = () => {
  const pluginData = usePluginData()
  const [tableHtml, setTableHtml] = useState("")

  useAutoResize([tableHtml])

  useEffect(() => {
    if (pluginData?.transformerOutput?.data) {
      const html = generateTableHtml(pluginData.transformerOutput.data)
      setTableHtml(html)
    }
  }, [pluginData])

  return <div dangerouslySetInnerHTML={{ __html: tableHtml }} />
}
```

### Host Integration

```tsx
// In your main app
<PluginRenderer
  pluginUrl="/plugins/markdown-table/index.html"
  templateId={templateId}
  templateName={templateName}
  transformerOutput={{
    schema: {
      schemaId: "base-key-value-json-v1",
      schemaVersion: "1.0.0",
      jsonSchema: { type: "object" },
    },
    data: transformedData,
  }}
  isTransforming={isTransforming}
/>
```

## Data Flow

1. **User uploads plugin** → S3 → SQS → Builder Service
2. **Builder processes** → Docker build → Store artifacts
3. **Runtime loading** → Host loads iframe with plugin URL
4. **Communication** → postMessage between host and plugin
5. **Data streaming** → Real-time updates to plugin via SDK hooks

## Security Features

- **Iframe sandboxing** - `sandbox="allow-scripts allow-same-origin"`
- **Origin checking** - Only accept messages from expected sources
- **No direct DOM access** - Plugins cannot access host application
- **Resource isolation** - Each plugin runs independently

## Version Consistency

All components use consistent versions:

- **Node**: 20
- **React**: 19.1.0
- **TypeScript**: ~5.8.3

## Migration Path

1. **Phase 1**: Move all outputs onto the schema-first iframe runtime
2. **Phase 2**: Expand first-party plugins and user-uploaded plugin support
3. **Phase 3**: Support richer domain schemas and validation workflows
4. **Phase 4**: Advanced plugin capabilities (charts, forms, etc.)

## Future Enhancements

- Plugin marketplace
- Hot reloading during development
- Advanced communication patterns
- Multi-frame plugins
- Plugin composition and nesting
