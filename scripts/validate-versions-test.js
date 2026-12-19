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

test("validateVersions rejects manifest URLs that point at the upstream repository", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-url-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "4.0.0");
    const pluginJson = path.join(root, ".claude-plugin/plugin.json");
    fs.writeFileSync(
      pluginJson,
      `${JSON.stringify(
        {
          name: "agent-skills",
          version: "4.0.0",
          author: { name: "manhquoc2013" },
          homepage: "https://github.com/addyosmani/agent-skills",
          repository: "https://github.com/addyosmani/agent-skills",
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
    const marketplace = path.join(root, ".claude-plugin/marketplace.json");
    fs.writeFileSync(
      marketplace,
      `${JSON.stringify(
        {
          name: "addy-agent-skills",
          owner: { name: "manhquoc2013", url: "https://github.com/addyosmani" },
          plugins: [{ name: "agent-skills", version: "4.0.0" }],
        },
        null,
        2,
      )}\n`,
      "utf8",
    );

    const { expectedVersion, errors } = validateVersions(root);

    assert.equal(expectedVersion, "4.0.0");
    assert.deepEqual(errors, [
      '.claude-plugin/plugin.json points at another repository (https://github.com/addyosmani/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
      '.claude-plugin/marketplace.json points at another repository (https://github.com/addyosmani); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
    ]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("validateVersions accepts a manifest that points at this fork, whatever the marketplace name", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-url-ok-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "4.0.0");
    fs.writeFileSync(
      path.join(root, ".claude-plugin/marketplace.json"),
      `${JSON.stringify(
        {
          name: "addy-agent-skills",
          owner: { name: "manhquoc2013", url: "https://github.com/manhquoc2013" },
          plugins: [{ name: "agent-skills", version: "4.0.0", homepage: "https://github.com/manhquoc2013/agent-skills" }],
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
    assert.deepEqual(validateVersions(root), { expectedVersion: "4.0.0", errors: [] });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("validateVersions scans non-JSON manifests too, including git@ references", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-url-yaml-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "4.0.0");
    fs.writeFileSync(
      path.join(root, "plugin.yaml"),
      "name: agent-skills\nversion: 4.0.0\nrepository: git@github.com:addyosmani/agent-skills.git\n",
      "utf8",
    );

    const { expectedVersion, errors } = validateVersions(root);

    assert.equal(expectedVersion, "4.0.0");
    assert.deepEqual(errors, [
      'plugin.yaml points at another repository (git@github.com:addyosmani/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
    ]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("validateVersions flags another fork of agent-skills across JSON/YAML/JS, with .git and query suffixes", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-validate-versions-url-otherfork-"));
  try {
    for (const rel of MANIFEST_PATHS) writeManifest(root, rel, "4.0.0");
    fs.writeFileSync(
      path.join(root, ".claude-plugin/plugin.json"),
      `${JSON.stringify(
        {
          name: "agent-skills",
          version: "4.0.0",
          homepage: "https://github.com/other/agent-skills.git",
          repository: "git@github.com:other/agent-skills.git",
        },
        null,
        2,
      )}\n`,
      "utf8",
    );
    fs.writeFileSync(
      path.join(root, "plugin.yaml"),
      "name: agent-skills\nversion: 4.0.0\nrepository: git@github.com:team/agent-skills.git\n",
      "utf8",
    );
    fs.writeFileSync(
      path.join(root, ".opencode/plugins/index.js"),
      "module.exports = {\n  name: 'agent-skills',\n  version: '4.0.0',\n  // https://github.com/team/agent-skills.git?ref=main\n};\n",
      "utf8",
    );

    const { expectedVersion, errors } = validateVersions(root);

    assert.equal(expectedVersion, "4.0.0");
    assert.deepEqual(errors, [
      '.claude-plugin/plugin.json points at another repository (https://github.com/other/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
      '.claude-plugin/plugin.json points at another repository (git@github.com:other/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
      'plugin.yaml points at another repository (git@github.com:team/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
      '.opencode/plugins/index.js points at another repository (https://github.com/team/agent-skills); use https://github.com/manhquoc2013/agent-skills — credit upstream in README/docs only',
    ]);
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
