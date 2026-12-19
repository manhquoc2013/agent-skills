#!/usr/bin/env node

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const {
  parseCommandToml,
  yamlScalar,
  transformForClaude,
  renderClaudeCommand,
  renderGeminiCommand,
  syncAll,
} = require('./sync-commands.js');

function makeTempRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-sync-commands-'));
  fs.mkdirSync(path.join(root, 'commands'), { recursive: true });
  return root;
}

function writeCommand(root, stem, toml) {
  fs.writeFileSync(path.join(root, 'commands', `${stem}.toml`), toml, 'utf8');
}

const SAMPLE_TOML = [
  'description = "Run the demo workflow — with \\"quotes\\""',
  '',
  'prompt = """',
  'Invoke the demo-skill skill.',
  'Second line with trailing space   ',
  '"""',
  '',
].join('\n');

test('parseCommandToml extracts description and prompt body', () => {
  const parsed = parseCommandToml(SAMPLE_TOML);
  assert.equal(parsed.description, 'Run the demo workflow — with "quotes"');
  assert.equal(
    parsed.body,
    'Invoke the demo-skill skill.\nSecond line with trailing space   ',
  );
  assert.equal(parsed.hasDescriptionLine, true);
  assert.equal(parsed.hasPromptBlock, true);
});

test('parseCommandToml handles CRLF input and reports malformed files', () => {
  const parsed = parseCommandToml(SAMPLE_TOML.replace(/\n/g, '\r\n'));
  assert.equal(parsed.description, 'Run the demo workflow — with "quotes"');
  assert.match(parsed.body, /^Invoke the demo-skill skill\./);

  const malformed = parseCommandToml('description = "Only a description"\n');
  assert.equal(malformed.body, null);
  assert.equal(malformed.hasPromptBlock, false);

  const noDescription = parseCommandToml('prompt = """\nhello\n"""\n');
  assert.equal(noDescription.description, null);
  assert.equal(noDescription.body, 'hello');
});

test('transformForClaude namespaces only the first skill invocation and is idempotent', () => {
  const body =
    'Invoke the code-review-and-quality skill. Then Invoke the test-driven-development skill.';
  const once = transformForClaude(body);
  assert.equal(
    once,
    'Invoke the agent-skills:code-review-and-quality skill. Then Invoke the test-driven-development skill.',
  );
  assert.equal(transformForClaude(once), once, 'already-prefixed phrase must not be re-prefixed');
});

test('renderClaudeCommand emits YAML frontmatter plus the transformed body', () => {
  const md = renderClaudeCommand('Review a change', 'Invoke the code-review-and-quality skill.\r\nBody.\r\n');
  assert.equal(
    md,
    '---\ndescription: Review a change\n---\n\nInvoke the agent-skills:code-review-and-quality skill.\nBody.\n',
  );
  assert.ok(!md.includes('\r'), 'output must be LF-only');
  assert.ok(md.endsWith('\n') && !md.endsWith('\n\n'), 'single trailing newline');
});

test('renderGeminiCommand normalizes line endings and trailing newline', () => {
  const out = renderGeminiCommand('description = "x"\r\n\r\nprompt = """\r\nBody\r\n"""\r\n\r\n');
  assert.equal(out, 'description = "x"\n\nprompt = """\nBody\n"""\n');
});

test('yamlScalar keeps safe descriptions plain and quotes unsafe ones', () => {
  assert.equal(yamlScalar('Add "auto" to run the plan'), 'Add "auto" to run the plan');
  assert.equal(yamlScalar('Review: do it now'), "'Review: do it now'");
  assert.equal(yamlScalar('- starts with a dash'), "'- starts with a dash'");
  assert.equal(yamlScalar('has a # comment'), "'has a # comment'");
  assert.equal(yamlScalar("it's: tricky"), '"it\'s: tricky"');
});

test('syncAll regenerates both command surfaces deterministically and prunes stale files', () => {
  const root = makeTempRoot();
  try {
    writeCommand(root, 's-demo', SAMPLE_TOML);
    fs.mkdirSync(path.join(root, '.claude', 'commands'), { recursive: true });
    fs.mkdirSync(path.join(root, '.gemini', 'commands'), { recursive: true });
    fs.writeFileSync(path.join(root, '.claude', 'commands', 's-stale.md'), 'old', 'utf8');
    fs.writeFileSync(path.join(root, '.gemini', 'commands', 's-stale.toml'), 'old', 'utf8');

    const first = syncAll({ root, quiet: true });
    assert.deepEqual(first.stems, ['s-demo']);

    const gemini = fs.readFileSync(path.join(root, '.gemini', 'commands', 's-demo.toml'), 'utf8');
    assert.equal(gemini, SAMPLE_TOML.replace(/\n+$/, '') + '\n');
    assert.equal(gemini, renderGeminiCommand(SAMPLE_TOML));

    const claude = fs.readFileSync(path.join(root, '.claude', 'commands', 's-demo.md'), 'utf8');
    assert.equal(
      claude,
      renderClaudeCommand('Run the demo workflow — with "quotes"', parseCommandToml(SAMPLE_TOML).body),
    );
    assert.match(claude, /^---\ndescription: Run the demo workflow — with "quotes"\n---\n\nInvoke the agent-skills:demo-skill skill\./);

    assert.equal(fs.existsSync(path.join(root, '.claude', 'commands', 's-stale.md')), false);
    assert.equal(fs.existsSync(path.join(root, '.gemini', 'commands', 's-stale.toml')), false);

    // Second run is byte-identical (idempotent).
    const before = {
      gemini,
      claude,
    };
    syncAll({ root, quiet: true });
    assert.equal(fs.readFileSync(path.join(root, '.gemini', 'commands', 's-demo.toml'), 'utf8'), before.gemini);
    assert.equal(fs.readFileSync(path.join(root, '.claude', 'commands', 's-demo.md'), 'utf8'), before.claude);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('syncAll throws on a command missing its description or prompt block', () => {
  const root = makeTempRoot();
  try {
    writeCommand(root, 's-broken', 'prompt = """\nno description\n"""\n');
    assert.throws(() => syncAll({ root, quiet: true }), /expected a top-level "description = \.\.\." line/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
