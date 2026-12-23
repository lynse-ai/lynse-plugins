# Lynse Plugins

Open plugin specification, TypeScript SDK (`@lynse/plugin-sdk`), developer guide, and reference plugins for [Lynse](https://github.com/lynse-ai).

> **License**: MIT — third-party developers are free to build open-source or commercial plugins without copyleft constraints.

## Repository Layout

```text
spec/
  README.md                 Lynse Plugin Spec v1 (L1 / L2 / L3, permissions, RPC, security)
  manifest.schema.json      JSON Schema (Draft 2020-12) for plugin manifest.json
  catalog.schema.json       JSON Schema for community catalog entries
packages/
  plugin-sdk/               @lynse/plugin-sdk (zero-dependency TypeScript types & RPC client)
plugins/
  hello-world/              Minimal L2 sandboxed plugin example
  mail/                     Reference read-only mail plugin skeleton (lynse.mail)
docs/
  getting-started.md        Developer guide: build your first plugin in 5 minutes
  security.md               Sandbox boundaries, secret storage, and HTML/context safety
catalog/
  catalog.json              Community plugin metadata index
scripts/
  validate-manifests.mjs    Zero-dependency validator for plugin manifests & catalog
```

## Open-Core Boundary

This repository contains **only public plugin contracts, SDK code, docs, and open reference plugins**. It intentionally excludes:

- Account & authentication services
- Cloud transcription / summarization pipelines
- Voiceprint vector storage services
- Proprietary agent backends and private hardware plugins
- Any credentials, internal service URLs, or user data

## Reference Plugin: `lynse.mail` (Read-Only)

`plugins/mail` defines the reference read-only email client plugin:

- **Sidebar route**: `/mail` (3-pane layout: Accounts/Folders → Thread List → Sandboxed Reader + AI Context Toggle)
- **Phase A**: OAuth read-only adapters (Gmail, Outlook) via the host `connectors.oauthRead` RPC — tokens never enter the plugin
- **Phase B**: Desktop-local direct IMAP (primary) and POP3 (fallback) adapters backed by host keychain storage
- **No SMTP sending** in v1 (read-only by default to minimize risk)

## Verification

```bash
pnpm install
pnpm validate
pnpm typecheck
```
