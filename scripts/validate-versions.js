#!/usr/bin/env node

"use strict";

const { readFileSync } = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

// All 15 plugin/extension manifests published from this repository.
const MANIFEST_PATHS = [
  "plugin.json",
  ".codex-plugin/plugin.json",
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
  ".agents/plugins/marketplace.json",
  "package.json",
  "gemini-extension.json",
  "plugin.yaml",
  ".devin-plugin/plugin.json",
  ".grok-plugin/plugin.json",
  ".kimi-plugin/plugin.json",
  ".openclaw/plugin.json",
  ".qoder-plugin/plugin.json",
  "pi-extension/index.js",
  ".opencode/plugins/index.js",
];

function readManifestVersion(manifestPath) {
  const text = readFileSync(manifestPath, "utf8");
  if (/\.ya?ml$/i.test(manifestPath)) {
    const match = /^version:\s*(.+)$/m.exec(text);
    return match ? match[1].trim().replace(/^['"]|['"]$/g, "") : undefined;
  }
  if (/\.(?:js|mjs|cjs)$/i.test(manifestPath)) {
    const match = /^\s*version\s*:\s*['"]([^'"]+)['"]/m.exec(text);
    return match ? match[1] : undefined;
  }
  const manifest = JSON.parse(text);
  return manifest.version ?? manifest.plugins?.[0]?.version;
}

function validateVersions(root = ROOT) {
  const expectedVersion = readManifestVersion(path.join(root, "plugin.json"));
  if (!expectedVersion) {
    return {
      expectedVersion: null,
      errors: ["plugin.json is missing a version field"],
    };
  }

  const errors = [];
  for (const manifestPath of MANIFEST_PATHS) {
    let version;
    try {
      version = readManifestVersion(path.join(root, manifestPath));
    } catch (err) {
      version = undefined;
    }
    if (version !== expectedVersion) {
      errors.push(
        `${manifestPath} has version ${version ?? "<missing>"}; expected ${expectedVersion}`,
      );
    }
  }
  return { expectedVersion, errors };
}

if (require.main === module) {
  const { expectedVersion, errors } = validateVersions(ROOT);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log(`All ${MANIFEST_PATHS.length} plugin manifests use version ${expectedVersion}.`);
}

module.exports = { ROOT, MANIFEST_PATHS, readManifestVersion, validateVersions };
