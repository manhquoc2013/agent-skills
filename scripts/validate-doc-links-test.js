#!/usr/bin/env node

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { afterEach, test } = require('node:test');

const {
  extractLinks,
  listMarkdownTargets,
  checkDocLinks,
} = require('./validate-doc-links.js');

const VALIDATOR = path.join(__dirname, 'validate-doc-links.js');
const REPO_ROOT = path.resolve(__dirname, '..');

const sandboxes = [];

function writeFile(root, relativePath, content) {
  const file = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function makeSandbox(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-doc-links-test-'));
  sandboxes.push(root);
  for (const [rel, content] of Object.entries(files)) writeFile(root, rel, content);
  return root;
}

function runValidator(root) {
  return spawnSync(process.execPath, [VALIDATOR, root], { encoding: 'utf8' });
}

afterEach(() => {
  for (const root of sandboxes.splice(0)) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('valid relative links across all target groups pass', () => {
  const root = makeSandbox({
    'README.md': 'See [install](INSTALL.md), [guide](docs/guide.md#setup), [persona](agents/code-reviewer.md), and [checklist](references/checklist.md).\n',
    'INSTALL.md': 'Back to [readme](README.md).\n',
    'AGENTS.md': 'Read [doctrine](docs/guide.md).\n',
    'CLAUDE.md': 'See [spec](docs/guide.md?raw=1).\n',
    'CONTRIBUTING.md': 'See [guide](docs/guide.md).\n',
    'docs/guide.md': '# Guide\n\nSee [checklist](../references/checklist.md#top).\n',
    'docs/nested/deep.md': '# Nested\n\n[broken](../nowhere.md)\n',
    'agents/code-reviewer.md': '# Reviewer\n\n[checklist](../references/checklist.md).\n',
    'references/checklist.md': '# Checklist\n\n[guide](../docs/guide.md).\n',
  });

  const { errors, checked } = checkDocLinks(root);
  assert.deepEqual(errors, []);
  assert.ok(checked >= 8, `expected >= 8 links checked, got ${checked}`);

  const cli = runValidator(root);
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.match(cli.stdout, /PASSED/);
});

test('a broken relative link fails with file and line', () => {
  const root = makeSandbox({
    'README.md': '# Readme\n\nLine three [missing](docs/missing.md).\n',
  });

  const { errors } = checkDocLinks(root);
  assert.deepEqual(errors, ['README.md:3 broken link -> docs/missing.md']);

  const cli = runValidator(root);
  assert.equal(cli.status, 1, cli.stdout + cli.stderr);
  assert.match(cli.stderr, /README\.md:3 broken link -> docs\/missing\.md/);
});

test('external URLs, anchors, mailto and protocol-relative links are skipped', () => {
  const links = extractLinks(
    [
      '[web](https://example.com/x)',
      '[mail](mailto:a@b.c)',
      '[anchor](#section)',
      '[proto](//cdn.example.com/x.js)',
      '[tel](tel:+123)',
      '[data](data:text/plain,hi)',
    ].join('\n'),
    'README.md',
  );
  assert.deepEqual(links, []);
});

test('links inside fenced code blocks are ignored', () => {
  const markdown = [
    'Real [guide](docs/guide.md).',
    '```markdown',
    '[example](does/not/exist.md)',
    '```',
    '~~~',
    '[tilde example](also/missing.md)',
    '~~~',
    'After [checklist](references/checklist.md).',
  ].join('\n');
  const links = extractLinks(markdown, 'README.md');
  assert.deepEqual(
    links.map((l) => l.target),
    ['docs/guide.md', 'references/checklist.md'],
  );
});

test('angle-bracket destinations, titles, anchors and queries are parsed', () => {
  const links = extractLinks(
    [
      '[a](<docs/guide.md>)',
      '[b](docs/guide.md "Guide title")',
      '[c](docs/guide.md#section)',
      '[d](docs/guide.md?plain=1)',
    ].join('\n'),
    'README.md',
  );
  assert.deepEqual(
    links.map((l) => l.target),
    ['docs/guide.md', 'docs/guide.md', 'docs/guide.md#section', 'docs/guide.md?plain=1'],
  );
});

test('listMarkdownTargets scans root docs, docs/*.md, agents/*.md and references/*.md non-recursively', () => {
  const root = makeSandbox({
    'README.md': '# r\n',
    'INSTALL.md': '# i\n',
    'AGENTS.md': '# a\n',
    'CLAUDE.md': '# c\n',
    'CONTRIBUTING.md': '# cc\n',
    'docs/guide.md': '# g\n',
    'docs/nested/deep.md': '# n\n',
    'agents/reviewer.md': '# p\n',
    'references/check.md': '# x\n',
    'scripts/ignored.md': '# s\n',
  });
  assert.deepEqual(listMarkdownTargets(root), [
    'README.md',
    'INSTALL.md',
    'AGENTS.md',
    'CLAUDE.md',
    'CONTRIBUTING.md',
    'docs/guide.md',
    'agents/reviewer.md',
    'references/check.md',
  ]);
});

test('the repository documentation has no broken relative links', () => {
  const { errors } = checkDocLinks(REPO_ROOT);
  assert.deepEqual(errors, []);
});
