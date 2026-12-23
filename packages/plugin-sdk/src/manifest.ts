export type PluginKind = "app" | "model";

export type PluginCategory =
  | "transcription"
  | "integration"
  | "assistant"
  | "sync"
  | "tool";

export type PluginPlatform = "desktop" | "web";

export type PluginEntryType = "sandbox-iframe" | "mcp-process" | "builtin";

export type PluginPermission =
  | "context:write"
  | "context:exclude"
  | "storage:plugin-scope"
  | "secrets:plugin-scope"
  | "events:subscribe"
  | "network:hosts"
  | `connectors:read:${string}`;

export type PluginEventName =
  | "meeting.completed"
  | "theme.changed"
  | "context.excluded";

export interface LocalizedText {
  en: string;
  [locale: string]: string;
}

export interface PluginSidebarItemContribution {
  key: string;
  path: string;
  labelKey: string;
  icon: string;
}

export interface PluginSettingsSectionContribution {
  id: string;
  order?: number;
}

export interface PluginContextSourceContribution {
  kind: string;
  idPrefix: string;
}

export interface PluginContributions {
  sidebarItem?: PluginSidebarItemContribution;
  settingsSection?: PluginSettingsSectionContribution;
  contextSource?: PluginContextSourceContribution;
  eventSubscriptions?: readonly PluginEventName[];
}

export interface PluginManifestV1 {
  schemaVersion: 1;
  id: string;
  kind: PluginKind;
  version: string;
  minAppVersion: string;
  license: string;
  name: LocalizedText;
  description: LocalizedText;
  category: PluginCategory;
  platforms: readonly PluginPlatform[];
  entry: {
    type: PluginEntryType;
    ui?: string;
    command?: string;
  };
  permissions: readonly PluginPermission[];
  networkAllowlist?: readonly string[];
  contributions?: PluginContributions;
}

export function definePluginManifest<T extends PluginManifestV1>(manifest: T): T {
  return manifest;
}
