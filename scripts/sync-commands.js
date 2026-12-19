#!/usr/bin/env node
/**
 * sync-commands.js
 *
 * Single source of truth for slash commands is `commands/*.toml`.
 * Generates, deterministically (LF, single trailing newline):
 *   - `.gemini/commands/<stem>.toml` — identical description and prompt body
 *   - `.claude/commands/<stem>.md`   — YAML frontmatter `description:` + body,
 *     with the first `Invoke the <skill-name> skill` phrase namespaced to
 *     `Invoke the agent-skills:<skill-name> skill` for Claude Code.
 *
 * Stale generated files with no `commands/<stem>.toml` source are removed.
 * Paths resolve relative to this script, never the caller's cwd.
 *
 * Exports the pure transforms plus `syncAll()`; runs standalone with
 * `node scripts/sync-commands.js`.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const DESCRIPTION_DOUBLE_RE = /^description\s*=\s*"((?:[^"\\]|\\.)*)"/m;
const DESCRIPTION_SINGLE_RE = /^description\s*=\s*'([^']*)'/m;
// prompt = """ ... """ block. The opening may be followed by a newline; the
// closing triple quote sits on its own line (optional trailing whitespace).
const PROMPT_BLOCK_RE = /^prompt\s*=\s*"""\n?([\s\S]*?)\n?"""[ \t]*$/m;

// ─── Parsing ─────────────────────────────────────────────────────────────────

function parseCommandToml(text) {
  const normalized = String(text).replace(/\r\n?/g, '\n');
  const descDouble = normalized.match(DESCRIPTION_DOUBLE_RE);
  const descSingle = descDouble ? null : normalized.match(DESCRIPTION_SINGLE_RE);
  const description = descDouble
    ? descDouble[1].replace(/\\"/g, '"')
    : descSingle
      ? descSingle[1]
      : null;

  const promptMatch = normalized.match(PROMPT_BLOCK_RE);
  const body = promptMatch ? promptMatch[1].replace(/\n$/, '') : null;

  return {
    description,
    body,
    hasDescriptionLine: /^description\s*=/m.test(normalized),
    hasPromptBlock: Boolean(promptMatch),
  };
}

// ─── Claude transforms ───────────────────────────────────────────────────────

/**
 * Quote a description so the YAML frontmatter Claude parses is valid.
 * Plain scalars are kept unquoted (readable diffs) when safe; single quotes
 * are preferred otherwise because parseFrontmatter unquotes them verbatim.
 */
function yamlScalar(value) {
  const s = String(value);
  const unsafeStart =
    /^[`@%*,|>\]}![{#&]/.test(s) ||
    /^[-?:](\s|$)/.test(s);
  const unsafeBody = /:(\s|$)/.test(s) || /\s#/.test(s) || /[\n\r\t]/.test(s);
  if (!unsafeStart && !unsafeBody) return s;
  if (!s.includes("'") && !/[\n\r]/.test(s)) return `'${s}'`;
  return JSON.stringify(s);
}

/**
 * Namespace only the first `Invoke the <skill-name> skill` phrase.
 * If that first phrase is already prefixed (`Invoke the agent-skills:<name> skill`),
 * leave the body untouched, so the transform is idempotent.
 */
function transformForClaude(body) {
  return String(body).replace(
    /\bInvoke the (agent-skills:)?([a-z][a-z0-9-]+) skill\b/,
    (match, prefix) => (prefix ? match : `Invoke the agent-skills:${match.slice('Invoke the '.length)}`),
  );
}

function renderClaudeCommand(description, body) {
  const normalizedBody = String(body).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  const transformed = transformForClaude(normalizedBody);
  return `---\ndescription: ${yamlScalar(description)}\n---\n\n${transformed}\n`;
}

function renderGeminiCommand(raw) {
  const normalized = String(raw).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  return `${normalized}\n`;
}

// ─── Filesystem sync ─────────────────────────────────────────────────────────

function writeIfChanged(filePath, content, { root, quiet, written }) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const current = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
  const rel = path.relative(root, filePath).split(path.sep).join('/');
  if (current === content) {
    written.push(rel);
    return false;
  }
  fs.writeFileSync(filePath, content, 'utf8');
  if (!quiet) console.log(`  ✓ Generated: ${rel}`);
  return true;
}

function pruneStale(dir, ext, keepStems, { root, quiet }) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    if (!entry.endsWith(ext)) continue;
    const stem = entry.slice(0, -ext.length);
    if (keepStems.has(stem)) continue;
    const full = path.join(dir, entry);
    fs.unlinkSync(full);
    if (!quiet) {
      const rel = path.relative(root, full).split(path.sep).join('/');
      console.log(`  ✗ Removed stale: ${rel}`);
    }
  }
}

/**
 * Regenerate `.gemini/commands` and `.claude/commands` from `commands/*.toml`.
 * Returns { stems, written } where written lists every generated/checked path.
 */
function syncAll({ root = ROOT, quiet = false } = {}) {
  const commandsDir = path.join(root, 'commands');
  const geminiDir = path.join(root, '.gemini', 'commands');
  const claudeDir = path.join(root, '.claude', 'commands');

  if (!fs.existsSync(commandsDir)) {
    throw new Error(`commands directory not found: ${commandsDir}`);
  }

  const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith('.toml')).sort();
  const stems = [];
  const written = [];

  for (const file of files) {
    const stem = file.slice(0, -'.toml'.length);
    const raw = fs.readFileSync(path.join(commandsDir, file), 'utf8');
    const parsed = parseCommandToml(raw);
    if (!parsed.description || parsed.body == null) {
      throw new Error(
        `commands/${file}: expected a top-level "description = ..." line and a prompt = """ ... """ block`,
      );
    }

    writeIfChanged(path.join(geminiDir, file), renderGeminiCommand(raw), { root, quiet, written });
    writeIfChanged(path.join(claudeDir, `${stem}.md`), renderClaudeCommand(parsed.description, parsed.body), {
      root,
      quiet,
      written,
    });
    stems.push(stem);
  }

  const keep = new Set(stems);
  pruneStale(geminiDir, '.toml', keep, { root, quiet });
  pruneStale(claudeDir, '.md', keep, { root, quiet });

  return { stems, written };
}

// ─── CLI ─────────────────────────────────────────────────────────────────────

if (require.main === module) {
  try {
    const { stems } = syncAll();
    console.log(`Synced ${stems.length} command(s) from commands/*.toml`);
  } catch (err) {
    console.error(`sync-commands: ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  ROOT,
  parseCommandToml,
  yamlScalar,
  transformForClaude,
  renderClaudeCommand,
  renderGeminiCommand,
  syncAll,
};
