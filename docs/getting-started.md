# Getting Started

This guide walks through creating a sandboxed L2 plugin using `@lynse/plugin-sdk`.

## 1. Create a `manifest.json`

Start from [`plugins/hello-world/manifest.json`](../plugins/hello-world/manifest.json). Declare only the permissions your plugin actually uses:

```json
{
  "schemaVersion": 1,
  "id": "acme.my-plugin",
  "kind": "app",
  "version": "0.1.0",
  "minAppVersion": "1.3.0",
  "license": "MIT",
  "name": { "en": "My Plugin" },
  "description": { "en": "Brings external read-only context into Lynse." },
  "category": "integration",
  "platforms": ["desktop"],
  "entry": { "type": "sandbox-iframe", "ui": "dist/index.html" },
  "permissions": ["context:write", "storage:plugin-scope"],
  "contributions": {
    "sidebarItem": {
      "key": "my-plugin",
      "path": "/my-plugin",
      "labelKey": "myPlugin.nav",
      "icon": "plug"
    },
    "contextSource": {
      "kind": "my-plugin",
      "idPrefix": "my-plugin:"
    }
  }
}
```

## 2. Connect to the Host via `@lynse/plugin-sdk`

```ts
import { createPluginClient } from "@lynse/plugin-sdk";

const client = createPluginClient();
const theme = await client.ui.getThemeTokens();
await client.storage.set("lastCursor", "2026-12-23T00:00:00Z");
await client.context.upsertDocuments([
  {
    id: "my-plugin:item-1",
    kind: "my-plugin",
    title: "Weekly Digest",
    markdown: "Clean plain-text summary...",
    createdAt: "2026-12-23T00:00:00Z",
    updatedAt: "2026-12-23T00:00:00Z",
    aiContextEnabled: true,
    metadata: { source: "my-plugin" },
  },
]);
```

## 3. Validate Locally

```bash
pnpm install
pnpm validate
pnpm typecheck
```
