#!/usr/bin/env node

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { afterEach, test } = require('node:test');

const {
  tokenize,
  resolveCommandScript,
  validateHooks,
} = require('./validate-hooks.js');

const VALIDATOR = path.join(__dirname, 'validate-hooks.js');
const REPO_ROOT = path.resolve(__dirname, '..');

const sandboxes = [];

function writeFile(root, relativePath, content) {
  const file = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`, 'utf8');
}

function makeValidRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-validate-hooks-test-'));
  sandboxes.push(root);

  writeFile(root, 'hooks/session-start.js', '// stub\n');
  writeFile(root, 'hooks/agent-mode-hook.js', '// stub\n');

  writeFile(root, 'hooks/hooks.json', {
    description: 'SessionStart router',
    hooks: {
      SessionStart: [
        {
          hooks: [
            { type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.js"' },
          ],
        },
      ],
    },
  });
  writeFile(root, 'hooks/claude-hooks.json', {
    description: 'Lifecycle hooks',
    hooks: {
      SessionStart: [
        {
          hooks: [
            { type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.js"' },
            { type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/agent-mode-hook.js"' },
          ],
        },
      ],
    },
  });
  writeFile(root, 'hooks/cursor-hooks.json', {
    version: 1,
    hooks: { sessionStart: [{ command: 'node hooks/agent-mode-hook.js' }] },
  });
  writeFile(root, 'hooks/copilot-hooks.json', { version: 1, name: 'agent-skills-copilot' });
  writeFile(root, '.cursor/hooks.json', {
    version: 1,
    hooks: { sessionStart: [{ command: 'node hooks/session-start.js --host cursor' }] },
  });
  writeFile(root, '.claude-plugin/plugin.json', {
    name: 'agent-skills',
    hooks: './hooks/hooks.json',
  });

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

test('a valid hook layout passes', () => {
  const root = makeValidRepo();
  const result = validateHooks(root);
  assert.deepEqual(result.errors, []);
  const cli = runValidator(root);
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.match(cli.stdout, /Hooks valid: \d+ manifest\(s\) checked — 0 error\(s\) — PASSED/);
});

test('a hook command pointing at a missing script fails (statusline.js regression)', () => {
  const root = makeValidRepo();
  writeFile(root, '.cursor/hooks.json', {
    version: 1,
    hooks: { sessionStart: [{ command: 'node scripts/statusline.js --cursor' }] },
  });

  const result = validateHooks(root);
  assert.ok(result.errors.length > 0);
  assert.ok(
    result.errors.some((e) => /\.cursor\/hooks\.json.*referenced script not found: scripts\/statusline\.js/.test(e)),
    result.errors.join('\n'),
  );

  const cli = runValidator(root);
  assert.equal(cli.status, 1, cli.stdout + cli.stderr);
});

test('a plugin hooks file pointing at a missing script fails', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/hooks.json', {
    hooks: {
      SessionStart: [{ hooks: [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/deleted.js"' }] }],
    },
  });
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /hooks\/hooks\.json.*referenced script not found/.test(e)), result.errors.join('\n'));
});

test('legacy Claude hook shape without the nested hooks array is rejected', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/claude-hooks.json', {
    hooks: {
      SessionStart: [{ command: 'node hooks/agent-mode-hook.js' }],
    },
  });
  const result = validateHooks(root);
  assert.ok(
    result.errors.some((e) => /hooks\/claude-hooks\.json: hooks\.SessionStart\[0\] must be \{ hooks: \[\{ type: "command", command \}\] \}/.test(e)),
    result.errors.join('\n'),
  );
});

test('Claude hook entries must use type "command" with a command string', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/claude-hooks.json', {
    hooks: {
      SessionStart: [{ hooks: [{ type: 'prompt', command: '' }] }],
    },
  });
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /expected "command"/.test(e)), result.errors.join('\n'));
  assert.ok(result.errors.some((e) => /missing a command string/.test(e)), result.errors.join('\n'));
});

test('Cursor hooks require version 1 and a non-empty sessionStart array', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/cursor-hooks.json', { hooks: { sessionStart: [] } });
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /hooks\/cursor-hooks\.json: expected "version": 1/.test(e)), result.errors.join('\n'));
  assert.ok(result.errors.some((e) => /hooks\/cursor-hooks\.json: hooks\.sessionStart must be a non-empty array/.test(e)), result.errors.join('\n'));
});

test('hooks/hooks.json must register SessionStart', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/hooks.json', { hooks: { PreToolUse: [] } });
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /hooks\/hooks\.json: hooks\.SessionStart must register at least one command/.test(e)), result.errors.join('\n'));
});

test('.claude-plugin/plugin.json must reference an existing hooks file', () => {
  const root = makeValidRepo();
  writeFile(root, '.claude-plugin/plugin.json', { name: 'agent-skills', hooks: './hooks/missing.json' });
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /plugin\.json: hooks ref "\.\/hooks\/missing\.json" does not resolve/.test(e)), result.errors.join('\n'));
});

test('invalid JSON in a hooks manifest is reported', () => {
  const root = makeValidRepo();
  writeFile(root, 'hooks/cursor-hooks.json', '{ not json');
  const result = validateHooks(root);
  assert.ok(result.errors.some((e) => /hooks\/cursor-hooks\.json: invalid JSON/.test(e)), result.errors.join('\n'));
});

test('copilot-hooks.json may stay metadata-only', () => {
  const root = makeValidRepo();
  const result = validateHooks(root);
  assert.deepEqual(result.errors, []);
  const cli = runValidator(root);
  assert.match(cli.stdout, /hooks\/copilot-hooks\.json \(metadata-only\)/);
});

test('resolveCommandScript strips node, quotes, flags and expands CLAUDE_PLUGIN_ROOT', () => {
  assert.deepEqual(tokenize('node hooks/session-start.js --host cursor'), [
    'node',
    'hooks/session-start.js',
    '--host',
    'cursor',
  ]);
  assert.deepEqual(tokenize('node "C:/Program Files/agent hooks/session-start.js" --host cursor'), [
    'node',
    'C:/Program Files/agent hooks/session-start.js',
    '--host',
    'cursor',
  ]);

  const relative = resolveCommandScript('node hooks/session-start.js --host cursor', REPO_ROOT);
  assert.equal(relative.exists, true);
  assert.equal(relative.scriptPath, path.join(REPO_ROOT, 'hooks', 'session-start.js'));

  const expanded = resolveCommandScript('node "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.js"', REPO_ROOT);
  assert.equal(expanded.exists, true);
  assert.equal(expanded.scriptPath, path.join(REPO_ROOT, 'hooks', 'session-start.js'));

  const missing = resolveCommandScript('node "${CLAUDE_PLUGIN_ROOT}/scripts/statusline.js" --cursor', REPO_ROOT);
  assert.equal(missing.exists, false);
});

test('the repository hook manifests are valid', () => {
  const result = validateHooks(REPO_ROOT);
  assert.deepEqual(result.errors, []);
  assert.ok(result.checked >= 5, `expected at least 5 manifests, got ${result.checked}`);
});

// ─── session-start.js router behaviour ────────────────────────────────────────

const sessionStart = require(path.join(REPO_ROOT, 'hooks', 'session-start.js'));

test('session-start.js emits the standard SessionStart envelope', () => {
  const run = spawnSync(process.execPath, [path.join(REPO_ROOT, 'hooks', 'session-start.js'), '--host', 'cursor'], {
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  const payload = JSON.parse(run.stdout);
  assert.equal(payload.hookSpecificOutput.hookEventName, 'SessionStart');
  const context = payload.hookSpecificOutput.additionalContext;
  assert.match(context, /agent-skills loaded\. \(host: cursor\)/);
  assert.match(context, /using-agent-skills|Using Agent Skills/i);
});

test('session-start.js defaults to the claude host and falls back when the skill is missing', () => {
  assert.equal(sessionStart.parseHost([]), 'claude');
  assert.equal(sessionStart.parseHost(['--host', 'cursor']), 'cursor');
  assert.equal(sessionStart.parseHost(['--host=cursor']), 'cursor');

  const fallback = sessionStart.buildContext(path.join(os.tmpdir(), 'agent-skills-missing-skill-file-xyz.md'), 'claude');
  assert.equal(fallback, sessionStart.FALLBACK);
  assert.match(fallback, /meta-skill not found/);

  const envelope = sessionStart.buildEnvelope(fallback);
  assert.deepEqual(Object.keys(envelope), ['hookSpecificOutput']);
  assert.deepEqual(envelope.hookSpecificOutput, { hookEventName: 'SessionStart', additionalContext: fallback });
});
