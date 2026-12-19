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

// Host manifests must point at this fork. Upstream credit (Addy Osmani) belongs
// in README/docs/KNOWLEDGE_BASE, never in a published manifest. The scan reads
// raw manifest text so it covers JSON, YAML and JS manifests alike, and also
// catches git@ / ssh forms that a JSON string walk would miss.
const CANONICAL_REPO = "https://github.com/manhquoc2013/agent-skills";
const GITHUB_REF = /(?:https?:\/\/|git@|ssh:\/\/git@)?(?:www\.)?github\.com[:\/]([A-Za-z0-9_.-]+)(?:\/([A-Za-z0-9_.-]+))?/gi;

// Returns one error per GitHub reference in the manifest that points at another
// repository (upstream addyosmani, or any other fork of agent-skills).
function manifestUrlErrors(manifestPath, rawText) {
  const errors = [];
  const seen = new Set();
  for (const match of rawText.matchAll(GITHUB_REF)) {
    const owner = match[1].toLowerCase();
    const repo = (match[2] || "").toLowerCase().replace(/\.git$/, "");
    const pointsAtUpstream = owner === "addyosmani";
    const pointsAtOtherFork = repo === "agent-skills" && owner !== "manhquoc2013";
    if (!pointsAtUpstream && !pointsAtOtherFork) continue;
    const ref = match[0].replace(/\.git$/, "");
    if (seen.has(ref)) continue;
    seen.add(ref);
    errors.push(
      `${manifestPath} points at another repository (${ref}); use ${CANONICAL_REPO} — credit upstream in README/docs only`,
    );
  }
  return errors;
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
    try {
      errors.push(...manifestUrlErrors(manifestPath, readFileSync(path.join(root, manifestPath), "utf8")));
    } catch (err) {
      // A missing manifest is already reported above as a version mismatch.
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

module.exports = {
  ROOT,
  MANIFEST_PATHS,
  CANONICAL_REPO,
  readManifestVersion,
  manifestUrlErrors,
  validateVersions,
};
