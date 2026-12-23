# Lynse Plugin Spec v1

This document defines the open extension contract for **Lynse** clients. It is intentionally MIT-licensed and independent from proprietary host modules or cloud services.

## 1. Integration Tiers

| Tier | Entry Type | Best For | Isolation Boundary |
| --- | --- | --- | --- |
| **L1** | `mcp-process` | Context sync daemons (RSS, tickets, local folders) | Separate OS process over loopback MCP with bearer token |
| **L2** | `sandbox-iframe` | Full workspace UI plugins (e.g. `lynse.mail`, boards, calendars) | Isolated `<iframe sandbox="allow-scripts">` communicating strictly over `postMessage` RPC |
| **L3** | `builtin` | Official or reviewed native integrations requiring Rust/USB APIs | Compile-time review and host signing |

## 2. Manifest Contract

Every plugin ships a `manifest.json` conforming to [`manifest.schema.json`](./manifest.schema.json).

Required fields:
- `schemaVersion`: must be `1`
- `id`: reverse-domain lowercase identifier (e.g. `lynse.mail`, `acme.rss`)
- `kind`: `"app"` or `"model"`
- `version`, `minAppVersion`: SemVer strings
- `license`: SPDX identifier (e.g. `"MIT"`)
- `name`, `description`: localized maps containing at least `en`
- `category`: `transcription` | `integration` | `assistant` | `sync` | `tool`
- `platforms`: `desktop` and/or `web`
- `entry`: `sandbox-iframe` (`ui`), `mcp-process` (`command`), or `builtin`
- `permissions`: explicit least-privilege capability list

## 3. Permissions & Host RPC Allowlist

Hosts enforce permissions on every RPC request; undeclared capabilities are rejected with `permission_denied`.

| Namespace | Method | Required Permission | Notes |
| --- | --- | --- | --- |
| `context` | `upsertDocuments(docs[])` / `removeDocuments(ids[])` | `context:write` | Document IDs are forced under the plugin scope prefix |
| `context` | `setExcluded(id, excluded)` | `context:exclude` | Immediately excludes or re-includes a source in AI retrieval |
| `storage` | `get(key)` / `set(key, value)` / `delete(key)` | `storage:plugin-scope` | Isolated by `(accountScope, pluginId)` |
| `secrets` | `get(key)` / `set(key, value)` / `delete(key)` | `secrets:plugin-scope` | Stored in OS keychain; never written to JSON configs |
| `ui` | `getThemeTokens()` / `navigate(path)` / `toast(message)` | *(default allowed)* | Keeps plugin UI aligned with host theme tokens |
| `events` | `subscribe(eventName)` | `events:subscribe` | Sanitized events only: `meeting.completed`, `theme.changed`, `context.excluded` |
| `connectors` | `oauthRead(provider, operation, args)` | `connectors:read:<provider>` | Read-only proxy; OAuth tokens never enter the plugin |
| `net` | `fetch(url, init)` | `network:hosts` | HTTPS only, restricted to `manifest.networkAllowlist` |

### Hard Prohibitions

Plugins **never** receive:
- Lynse login/session access tokens
- OAuth access/refresh tokens owned by the host BFF
- Privileged internal Tauri commands outside the RPC allowlist
- Proprietary backend keys or cross-plugin storage/secrets

## 4. Context Source Document Boundary

When syncing external items (mail, docs, feeds) into Lynse AI context:
- Prefix every ID with the declared `contributions.contextSource.idPrefix`
- Include explicit provenance fields (`kind`, `source`, `title`, `createdAt`, `updatedAt`, `tags`)
- Strip tracking HTML, duplicated quote chains, and binary attachments by default (index attachment metadata only)
- Honor immediate exclusion when the user toggles an item off, disconnects an account, or disables the plugin
