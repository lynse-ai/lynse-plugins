import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const errors = [];

const idPattern = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/;
const semverPattern = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const permissionPattern = /^(context:write|context:exclude|storage:plugin-scope|secrets:plugin-scope|events:subscribe|network:hosts|connectors:read:[a-z0-9-]+)$/;
const allowedCategories = new Set(["transcription", "integration", "assistant", "sync", "tool"]);
const allowedPlatforms = new Set(["desktop", "web"]);
const allowedEntries = new Set(["sandbox-iframe", "mcp-process", "builtin"]);

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function validateManifest(filePath) {
  const manifest = readJson(filePath);
  const label = filePath.replace(root + "/", "");
  if (manifest.schemaVersion !== 1) errors.push(`${label}: schemaVersion must be 1`);
  if (!idPattern.test(manifest.id ?? "")) errors.push(`${label}: invalid id "${manifest.id}"`);
  if (!["app", "model"].includes(manifest.kind)) errors.push(`${label}: invalid kind "${manifest.kind}"`);
  if (!semverPattern.test(manifest.version ?? "")) errors.push(`${label}: invalid version "${manifest.version}"`);
  if (!semverPattern.test(manifest.minAppVersion ?? "")) errors.push(`${label}: invalid minAppVersion "${manifest.minAppVersion}"`);
  if (!manifest.license || typeof manifest.license !== "string") errors.push(`${label}: missing license`);
  if (!manifest.name?.en) errors.push(`${label}: missing name.en`);
  if (!manifest.description?.en) errors.push(`${label}: missing description.en`);
  if (!allowedCategories.has(manifest.category)) errors.push(`${label}: invalid category "${manifest.category}"`);
  if (!Array.isArray(manifest.platforms) || manifest.platforms.length === 0 || manifest.platforms.some((p) => !allowedPlatforms.has(p))) {
    errors.push(`${label}: invalid platforms`);
  }
  if (!allowedEntries.has(manifest.entry?.type)) errors.push(`${label}: invalid entry.type`);
  if (!Array.isArray(manifest.permissions) || manifest.permissions.some((p) => !permissionPattern.test(p))) {
    errors.push(`${label}: invalid permissions`);
  }
  if (Array.isArray(manifest.networkAllowlist) && manifest.networkAllowlist.some((u) => typeof u !== "string" || !u.startsWith("https://"))) {
    errors.push(`${label}: networkAllowlist entries must use https://`);
  }
  return manifest;
}

// Validate JSON schemas parse cleanly
readJson(join(root, "spec/manifest.schema.json"));
readJson(join(root, "spec/catalog.schema.json"));

const pluginsDir = join(root, "plugins");
const ids = new Set();
for (const entry of readdirSync(pluginsDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const manifestPath = join(pluginsDir, entry.name, "manifest.json");
  if (!existsSync(manifestPath)) {
    errors.push(`plugins/${entry.name}: missing manifest.json`);
    continue;
  }
  const manifest = validateManifest(manifestPath);
  if (ids.has(manifest.id)) errors.push(`duplicate plugin id: ${manifest.id}`);
  ids.add(manifest.id);
}

const catalog = readJson(join(root, "catalog/catalog.json"));
if (!semverPattern.test(catalog.catalogVersion ?? "")) errors.push("catalog/catalog.json: invalid catalogVersion");
if (!Array.isArray(catalog.plugins)) errors.push("catalog/catalog.json: plugins must be an array");
for (const item of catalog.plugins ?? []) {
  if (!idPattern.test(item.id ?? "")) errors.push(`catalog: invalid id "${item.id}"`);
  if (item.manifestPath && !existsSync(join(root, item.manifestPath))) {
    errors.push(`catalog: manifestPath not found: ${item.manifestPath}`);
  }
}

if (errors.length > 0) {
  console.error("Validation failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log(`Validated ${ids.size} plugin manifest(s) and catalog/catalog.json.`);
