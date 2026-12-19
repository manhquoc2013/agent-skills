#!/usr/bin/env node
/**
 * validate-hooks.js
 *
 * Guards every hook manifest in the repository:
 *   - hooks/*.json              (Claude plugin hooks, Cursor hooks, Copilot metadata)
 *   - .cursor/hooks.json        (Cursor runtime hooks)
 *   - .claude-plugin/plugin.json `hooks` reference
 *
 * Checks (errors block CI):
 *   - Every file parses as JSON
 *   - Claude plugin hook shape: hooks.<Event>[] -> { hooks: [{ type: "command", command }] }
 *   - Cursor hook shape: { version: 1, hooks: { sessionStart: [{ command }] } }
 *   - hooks/hooks.json registers a non-empty SessionStart event
 *   - hooks/copilot-hooks.json may stay metadata-only (no `hooks` key)
 *   - Every referenced command resolves to an existing script file:
 *     `node` interpreter, quotes, flags and `${CLAUDE_PLUGIN_ROOT}` are stripped/
 *     expanded so a command pointing at a deleted script fails loudly.
 *
 * Exit codes: 0 = all valid, 1 = one or more errors.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const INTERPRETERS = new Set([
  'node',
  'nodejs',
  'deno',
  'bun',
  'bash',
  'sh',
  'zsh',
  'python',
  'python3',
  'pwsh',
  'powershell',
]);

// ─── Command resolution ───────────────────────────────────────────────────────

/** Split a command line on whitespace, honoring single/double quotes. */
function tokenize(command) {
  const tokens = [];
  let current = '';
  let quote = null;
  let started = false;

  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === '\\' && quote === '"' && (command[i + 1] === '"' || command[i + 1] === '\\')) {
        current += command[i + 1];
        i += 1;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
    } else if (/\s/.test(ch)) {
      if (current.length || started) {
        tokens.push(current);
        current = '';
        started = false;
      }
    } else {
      current += ch;
    }
  }
  if (current.length || started) tokens.push(current);
  return tokens;
}

/**
 * Resolve a hook command to its script file.
 * Returns { script, scriptPath, exists } or { error }.
 */
function resolveCommandScript(command, root = ROOT) {
  if (typeof command !== 'string' || !command.trim()) return { error: 'empty command' };

  const expanded = command
    .replace(/\$\{CLAUDE_PLUGIN_ROOT\}/g, root)
    .replace(/\$CLAUDE_PLUGIN_ROOT\b/g, root);

  const tokens = tokenize(expanded);
  if (tokens.length === 0) return { error: 'empty command' };

  let index = 0;
  const interpreter = path.basename(tokens[0]).toLowerCase().replace(/\.exe$/, '');
  if (INTERPRETERS.has(interpreter)) index = 1;
  while (index < tokens.length && tokens[index].startsWith('-')) index += 1;

  const script = tokens[index];
  if (!script) return { error: 'no script path found in command' };

  const scriptPath = path.isAbsolute(script) ? path.normalize(script) : path.resolve(root, script);
  return { script, scriptPath, exists: fs.existsSync(scriptPath) };
}

// ─── Shape validators ─────────────────────────────────────────────────────────

function checkClaudeHooksShape(rel, data, root = ROOT) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return [`${rel}: root must be a JSON object`];
  }
  if (!data.hooks || typeof data.hooks !== 'object' || Array.isArray(data.hooks)) {
    return [`${rel}: missing "hooks" object`];
  }

  const errors = [];
  for (const [event, entries] of Object.entries(data.hooks)) {
    if (!Array.isArray(entries)) {
      errors.push(`${rel}: hooks.${event} must be an array`);
      continue;
    }
    entries.forEach((entry, i) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || !Array.isArray(entry.hooks)) {
        errors.push(`${rel}: hooks.${event}[${i}] must be { hooks: [{ type: "command", command }] }`);
        return;
      }
      entry.hooks.forEach((hook, j) => {
        const where = `${rel}: hooks.${event}[${i}].hooks[${j}]`;
        if (!hook || typeof hook !== 'object' || Array.isArray(hook)) {
          errors.push(`${where} must be an object`);
          return;
        }
        if (hook.type !== 'command') {
          errors.push(`${where} has type ${JSON.stringify(hook.type)}; expected "command"`);
        }
        if (typeof hook.command !== 'string' || !hook.command.trim()) {
          errors.push(`${where} is missing a command string`);
          return;
        }
        const resolved = resolveCommandScript(hook.command, root);
        if (resolved.error) {
          errors.push(`${where} (${hook.command}): ${resolved.error}`);
        } else if (!resolved.exists) {
          errors.push(`${where}: referenced script not found: ${resolved.script}`);
        }
      });
    });
  }
  return errors;
}

function checkCursorHooksShape(rel, data, root = ROOT) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return [`${rel}: root must be a JSON object`];
  }

  const errors = [];
  if (data.version !== 1) {
    errors.push(`${rel}: expected "version": 1, got ${JSON.stringify(data.version)}`);
  }
  if (!data.hooks || typeof data.hooks !== 'object' || Array.isArray(data.hooks)) {
    errors.push(`${rel}: missing "hooks" object`);
    return errors;
  }
  if (!Array.isArray(data.hooks.sessionStart) || data.hooks.sessionStart.length === 0) {
    errors.push(`${rel}: hooks.sessionStart must be a non-empty array`);
  }

  for (const [event, entries] of Object.entries(data.hooks)) {
    if (!Array.isArray(entries)) {
      errors.push(`${rel}: hooks.${event} must be an array`);
      continue;
    }
    entries.forEach((entry, i) => {
      const where = `${rel}: hooks.${event}[${i}]`;
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || typeof entry.command !== 'string' || !entry.command.trim()) {
        errors.push(`${where} must be { command: "..." }`);
        return;
      }
      const resolved = resolveCommandScript(entry.command, root);
      if (resolved.error) {
        errors.push(`${where} (${entry.command}): ${resolved.error}`);
      } else if (!resolved.exists) {
        errors.push(`${where}: referenced script not found: ${resolved.script}`);
      }
    });
  }
  return errors;
}

// ─── Repository validation ────────────────────────────────────────────────────

function validateHooks(root = ROOT) {
  const errors = [];
  const summary = [];

  const hooksDir = path.join(root, 'hooks');
  const files = new Set();

  if (fs.existsSync(hooksDir)) {
    for (const entry of fs.readdirSync(hooksDir).sort()) {
      if (entry.endsWith('.json')) files.add(`hooks/${entry}`);
    }
  } else {
    errors.push('hooks/: directory not found');
  }

  const cursorRel = '.cursor/hooks.json';
  if (fs.existsSync(path.join(root, cursorRel))) {
    files.add(cursorRel);
  } else {
    errors.push(`${cursorRel}: file not found`);
  }

  const pluginRel = '.claude-plugin/plugin.json';
  const pluginPath = path.join(root, pluginRel);
  if (fs.existsSync(pluginPath)) {
    let plugin = null;
    try {
      plugin = JSON.parse(fs.readFileSync(pluginPath, 'utf8'));
    } catch (err) {
      errors.push(`${pluginRel}: invalid JSON (${err.message})`);
    }
    if (plugin) {
      const refs = plugin.hooks == null ? [] : Array.isArray(plugin.hooks) ? plugin.hooks : [plugin.hooks];
      if (refs.length === 0) {
        errors.push(`${pluginRel}: missing "hooks" reference to the plugin hooks file`);
      }
      for (const ref of refs) {
        if (typeof ref !== 'string' || !ref.trim()) {
          errors.push(`${pluginRel}: hooks entry must be a non-empty path string`);
          continue;
        }
        const resolved = path.resolve(root, ref);
        if (!fs.existsSync(resolved)) {
          errors.push(`${pluginRel}: hooks ref "${ref}" does not resolve to an existing file`);
          continue;
        }
        let text;
        try {
          text = fs.readFileSync(resolved, 'utf8');
          JSON.parse(text);
        } catch (err) {
          errors.push(`${pluginRel}: hooks ref "${ref}" is not valid JSON (${err.message})`);
          continue;
        }
        files.add(path.relative(root, resolved).split(path.sep).join('/'));
      }
    }
  } else {
    errors.push(`${pluginRel}: file not found`);
  }

  for (const rel of [...files].sort()) {
    const full = path.join(root, rel);
    let data;
    try {
      data = JSON.parse(fs.readFileSync(full, 'utf8'));
    } catch (err) {
      errors.push(`${rel}: invalid JSON (${err.message})`);
      continue;
    }

    const base = path.basename(rel);
    const before = errors.length;

    if (rel === cursorRel || base === 'cursor-hooks.json') {
      errors.push(...checkCursorHooksShape(rel, data, root));
      if (errors.length === before) summary.push(`  ✓  ${rel} (cursor hooks)`);
    } else if (
      base === 'copilot-hooks.json' &&
      (!data || typeof data !== 'object' || Array.isArray(data) || !('hooks' in data))
    ) {
      summary.push(`  ✓  ${rel} (metadata-only)`);
    } else if (base === 'hooks.json' || base === 'claude-hooks.json') {
      errors.push(...checkClaudeHooksShape(rel, data, root));
      if (base === 'hooks.json' && data && typeof data === 'object') {
        const sessionStart = data.hooks && data.hooks.SessionStart;
        if (!Array.isArray(sessionStart) || sessionStart.length === 0) {
          errors.push(`${rel}: hooks.SessionStart must register at least one command`);
        }
      }
      if (errors.length === before) summary.push(`  ✓  ${rel} (claude plugin hooks)`);
    } else if (data && typeof data === 'object' && !Array.isArray(data) && 'hooks' in data) {
      errors.push(...checkClaudeHooksShape(rel, data, root));
      if (errors.length === before) summary.push(`  ✓  ${rel} (claude plugin hooks)`);
    } else {
      summary.push(`  ✓  ${rel} (metadata-only)`);
    }
  }

  return { errors, summary, checked: files.size };
}

// ─── CLI ──────────────────────────────────────────────────────────────────────

function main() {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : ROOT;
  const { errors, summary, checked } = validateHooks(root);

  for (const line of summary) console.log(line);

  if (errors.length > 0) {
    console.log('\nHook validation failed:');
    for (const error of errors) console.log(`  ✗  ${error}`);
    console.log(`\n${checked} manifest(s) checked — ${errors.length} error(s) — FAILED`);
    process.exit(1);
  }

  console.log(`\nHooks valid: ${checked} manifest(s) checked — 0 error(s) — PASSED`);
}

if (require.main === module) {
  main();
}

module.exports = {
  ROOT,
  tokenize,
  resolveCommandScript,
  checkClaudeHooksShape,
  checkCursorHooksShape,
  validateHooks,
};
