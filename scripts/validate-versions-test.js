"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { MANIFEST_PATHS, readManifestVersion, validateVersions } = require("./validate-versions.js");

const ROOT = path.resolve(__dirname, "..");

function writeManifest(root, rel, version) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let content;
  if (/\.ya?ml$/i.test(rel)) {
    content = `name: agent-skills\nversion: ${version}\n`;
  } else if (/\.(?:js|mjs|cjs)$/i.test(rel)) {
    content = `'use strict';\nmodule.exports = {\n  name: 'agent-skills',\n  version: '${version}'\n};\n`;
  } else if (/marketplace\.json$/.test(rel)) {
    content = `${JSON.stringify({ plugins: [{ name: "agent-skills", version }] }, null, 2)}\n`;
  } else {
    content = `${JSON.stringify({ name: "agent-skills", version }, null, 2)}\n`;
  }
  fs.writeFileSync(file, content, "utf8");
}

test("all 15 plugin manifests use the root plugin.json version", () => {
  assert.equal(MANIFEST_PATHS.length, 15, "expected all 15 manifests to be covered");
  const { expectedVersion, errors } = validateVersions(ROOT);
  assert.ok(expectedVersion, "plugin.json must define a version");
  assert.deepEqual(errors, []);
});

test("readManifestVersion parses JSON, YAML, JS and marketplace manifests", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "2.0.0");
    for (const rel of MANIFEST_PATHS) {
      assert.equal(
        readManifestVersion(path.join(root, rel)),
        "2.0.0",
        `${rel} must resolve to 2.0.0`,
      );
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("validateVersions resolves manifests from its root argument, not cwd", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-root-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "3.1.4");
    assert.deepEqual(validateVersions(root), { expectedVersion: "3.1.4", errors: [] });

    writeManifest(root, ".opencode/plugins/index.js", "1.0.0");
    writeManifest(root, ".devin-plugin/plugin.json", "1.0.0");
    const { expectedVersion, errors } = validateVersions(root);
    assert.equal(expectedVersion, "3.1.4");
    assert.deepEqual(errors, [
      ".devin-plugin/plugin.json has version 1.0.0; expected 3.1.4",
      ".opencode/plugins/index.js has version 1.0.0; expected 3.1.4",
    ]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
