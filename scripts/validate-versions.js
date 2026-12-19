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
// in README/docs/KNOWLEDGE_BASE, never in a published manifest URL.
const CANONICAL_REPO = "https://github.com/manhquoc2013/agent-skills";
const UPSTREAM_REPO = /github\.com\/addyosmani(?:\b|\/)/i;
const FORK_REPO = /github\.com\/([A-Za-z0-9_.-]+)\/agent-skills\b/i;

function collectManifestUrls(value, found = [], seen = new Set()) {
  if (typeof value === "string") {
    for (const match of value.match(/https?:\/\/[^\s"'`)>\]]+/g) ?? []) {
      const url = match.replace(/[.,;:]+$/, "");
      if (/github\.com\//i.test(url) && !seen.has(url)) {
        seen.add(url);
        found.push(url);
      }
    }
  } else if (Array.isArray(value)) {
    for (const item of value) collectManifestUrls(item, found, seen);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectManifestUrls(item, found, seen);
  }
  return found;
}

// Returns one error per manifest URL that points at a repository other than this fork.
function manifestUrlErrors(manifestPath, manifest) {
  const errors = [];
  for (const url of collectManifestUrls(manifest)) {
    const forkMatch = FORK_REPO.exec(url);
    const pointsAtUpstream = UPSTREAM_REPO.test(url);
    const pointsAtOtherFork = forkMatch && forkMatch[1].toLowerCase() !== "manhquoc2013";
    if (pointsAtUpstream || pointsAtOtherFork) {
      errors.push(
        `${manifestPath} points at another repository (${url}); use ${CANONICAL_REPO} — credit upstream in README/docs only`,
      );
    }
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
    if (/\.json$/i.test(manifestPath)) {
      try {
        const manifest = JSON.parse(readFileSync(path.join(root, manifestPath), "utf8"));
        errors.push(...manifestUrlErrors(manifestPath, manifest));
      } catch (err) {
        // Unparseable manifests are already reported above as a version mismatch.
      }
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
  collectManifestUrls,
  manifestUrlErrors,
  validateVersions,
};
