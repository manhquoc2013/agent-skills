#!/usr/bin/env node
/**
 * validate-commands.js
 *
 * Guards against silent drift across the three slash-command directories:
 *   .claude/commands/  (.md — Claude Code)
 *   .gemini/commands/  (.toml — Gemini CLI)
 *   commands/          (.toml — Antigravity CLI)
 *
 * Checks (errors block CI):
 *   - Every command present in one directory exists in all three
 *   - The 'description' field is identical across all three equivalents
 *   - Claude command frontmatter is valid YAML, not merely splittable
 *   - TOML command files are structurally sound: a `description = ...` line
 *     and a `prompt = """ ... """` block
 *   - Body parity: the `.gemini` prompt body equals the canonical
 *     `commands/` body, and the `.claude` body reversed through the
 *     `agent-skills:` namespace prefix equals the canonical body
 *     (CRLF and trailing whitespace normalized)
 *
 * Exit codes: 0 = all clear, 1 = one or more errors
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// The same frontmatter-validity rules validate-skills applies to SKILL.md.
// Description extraction shares the top-level frontmatter reader with skills.
// YAML validity is checked separately because Claude Code parses frontmatter
// when the command is loaded.
const { frontmatterYamlErrors, parseFrontmatter } = require(path.join(__dirname, 'lib', 'skill-lint.js'));

// ─── Config ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '..');

const DIRS = {
  claude:     { dir: path.join(ROOT, '.claude', 'commands'), ext: '.md'   },
  gemini:     { dir: path.join(ROOT, '.gemini', 'commands'), ext: '.toml' },
  antigravity:{ dir: path.join(ROOT, 'commands'),            ext: '.toml' },
};

// Commands where the file stem differs between Claude and the TOML dirs.
// Key = Claude stem, value = TOML stem. All commands now share identical stems.
const NAME_MAP = {};
const NAME_MAP_REVERSE = Object.fromEntries(
  Object.entries(NAME_MAP).map(([k, v]) => [v, k])
);

const TOML_PROMPT_RE = /^prompt\s*=\s*"""\n?([\s\S]*?)\n?"""[ \t]*$/m;

// ─── Parsers ──────────────────────────────────────────────────────────────────

function unescapeTomlBasic(value) {
  return value.replace(/\\(["\\])/g, '$1');
}

function parseTomlEntry(content) {
  const normalized = String(content).replace(/\r\n?/g, '\n');

  const doubleMatch = normalized.match(/^description\s*=\s*"((?:[^"\\]|\\.)*)"/m);
  const singleMatch = doubleMatch ? null : normalized.match(/^description\s*=\s*'([^']*)'/m);
  const description = doubleMatch
    ? unescapeTomlBasic(doubleMatch[1])
    : singleMatch
      ? singleMatch[1]
      : null;

  const promptMatch = normalized.match(TOML_PROMPT_RE);
  const body = promptMatch ? promptMatch[1] : null;

  const structuralErrors = [];
  if (!promptMatch) {
    structuralErrors.push('missing prompt = """ ... """ block');
  }

  return { description, body, structuralErrors };
}

function bodyFromMd(content) {
  const normalized = String(content).replace(/\r\n?/g, '\n');
  const match = normalized.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
  return match ? match[1] : null;
}

function parseMdEntry(content) {
  const rawDescription = parseFrontmatter(content)?.description ?? null;
  const description = rawDescription == null ? null : rawDescription.replace(/\\(["\\])/g, '$1');
  return { description, body: bodyFromMd(content), structuralErrors: [] };
}

function descriptionFromMd(filePath) {
  return parseMdEntry(fs.readFileSync(filePath, 'utf8')).description;
}

function descriptionFromToml(filePath) {
  return parseTomlEntry(fs.readFileSync(filePath, 'utf8')).description;
}

function normalizeBody(text) {
  return String(text)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .trim();
}

function unprefixClaudeBody(body) {
  return String(body).replace(
    /\bInvoke the agent-skills:([a-z][a-z0-9-]+) skill\b/g,
    'Invoke the $1 skill',
  );
}

// ─── Loader ───────────────────────────────────────────────────────────────────

function loadCommands({ dir, ext }) {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(
    fs.readdirSync(dir)
      .filter(f => f.endsWith(ext))
      .map(f => {
        const stem = path.basename(f, ext);
        const full = path.join(dir, f);
        try {
          const content = fs.readFileSync(full, 'utf8');
          return [stem, ext === '.md' ? parseMdEntry(content) : parseTomlEntry(content)];
        } catch (e) {
          console.log(`  ✗  ${stem} — cannot read file: ${e.message}`);
          return [stem, { description: null, body: null, structuralErrors: [] }];
        }
      })
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const byTool = {
    claude:      loadCommands(DIRS.claude),
    gemini:      loadCommands(DIRS.gemini),
    antigravity: loadCommands(DIRS.antigravity),
  };

  // Canonical command list: use Claude stems as the reference.
  // Map each Claude stem to its TOML equivalent for lookup.
  const claudeStems = Object.keys(byTool.claude).sort();
  const allTomlStems = new Set([
    ...Object.keys(byTool.gemini),
    ...Object.keys(byTool.antigravity),
  ]);
  const allCanonicalStems = new Set([
    ...claudeStems,
    ...[...allTomlStems].map(s => NAME_MAP_REVERSE[s] ?? s),
  ]);

  let errors = 0;

  // ── Parity check ────────────────────────────────────────────────────────────
  console.log('Checking command parity...');

  // Commands in Claude not found in TOML dirs
  for (const stem of claudeStems) {
    const tomlStem = NAME_MAP[stem] ?? stem;
    const missing  = [];
    if (!(tomlStem in byTool.gemini))      missing.push('.gemini/commands');
    if (!(tomlStem in byTool.antigravity)) missing.push('commands');
    if (missing.length) {
      console.log(`  ✗  ${stem} — missing in: ${missing.join(', ')}`);
      errors++;
    } else {
      console.log(`  ✓  ${stem}${stem !== tomlStem ? ` (${tomlStem} in toml dirs)` : ''}`);
    }
  }

  // Commands in TOML dirs not found in Claude
  for (const stem of [...allTomlStems].sort()) {
    const claudeStem = NAME_MAP_REVERSE[stem] ?? stem;
    if (!(claudeStem in byTool.claude)) {
      console.log(`  ✗  ${stem} — present in toml dirs but missing in .claude/commands`);
      errors++;
    }
  }

  // ── Claude frontmatter validity ─────────────────────────────────────────────
  console.log('\nChecking Claude command frontmatter...');

  for (const stem of claudeStems) {
    const full = path.join(DIRS.claude.dir, `${stem}${DIRS.claude.ext}`);
    let yamlErrors = [];
    try {
      yamlErrors = frontmatterYamlErrors(fs.readFileSync(full, 'utf8'));
    } catch (e) {
      console.log(`  ✗  ${stem} — cannot read file: ${e.message}`);
      errors++;
      continue;
    }
    if (yamlErrors.length === 0) {
      console.log(`  ✓  ${stem}`);
      continue;
    }
    console.log(`  ✗  ${stem}`);
    for (const message of yamlErrors) {
      console.log(`       ${message}`);
      errors++;
    }
  }

  // ── Description sync check ──────────────────────────────────────────────────
  console.log('\nChecking description sync...');

  for (const claudeStem of claudeStems) {
    const tomlStem   = NAME_MAP[claudeStem] ?? claudeStem;
    const descClaude = byTool.claude[claudeStem].description;
    const descGemini = (byTool.gemini[tomlStem] ?? {}).description ?? null;
    const descAgy    = (byTool.antigravity[tomlStem] ?? {}).description ?? null;

    const malformed = [
      ['.claude/commands', byTool.claude, claudeStem],
      ['.gemini/commands', byTool.gemini, tomlStem],
      ['commands/', byTool.antigravity, tomlStem],
    ].filter(([, commands, stem]) => Object.prototype.hasOwnProperty.call(commands, stem) && (commands[stem].description == null || String(commands[stem].description).trim() === ''));

    if (malformed.length) {
      console.log(`  ✗  ${claudeStem}`);
      for (const [toolDir, , stem] of malformed) {
        console.log(`       ${toolDir}/${stem} — missing or malformed description`);
      }
      errors++;
      continue;
    }

    if (descClaude == null || descGemini == null || descAgy == null) {
      // Missing file already flagged by parity check
      continue;
    }

    const allMatch = descClaude === descGemini && descGemini === descAgy;

    if (allMatch) {
      console.log(`  ✓  ${claudeStem}`);
    } else {
      console.log(`  ✗  ${claudeStem}`);
      console.log(`       .claude:      ${descClaude}`);
      console.log(`       .gemini:      ${descGemini}`);
      console.log(`       commands/:    ${descAgy}`);
      errors++;
    }
  }

  // ── TOML structure + body sync check ────────────────────────────────────────
  console.log('\nChecking command body sync...');

  for (const claudeStem of claudeStems) {
    const tomlStem = NAME_MAP[claudeStem] ?? claudeStem;
    const claude = byTool.claude[claudeStem];
    const gemini = byTool.gemini[tomlStem];
    const agy    = byTool.antigravity[tomlStem];

    if (!claude || !gemini || !agy) {
      // Missing file already flagged by parity check
      continue;
    }

    let entryErrors = 0;
    const report = (message) => {
      console.log(`       ${message}`);
      entryErrors++;
    };

    for (const [toolDir, entry] of [['.gemini/commands', gemini], ['commands', agy]]) {
      for (const message of entry.structuralErrors) {
        report(`${toolDir}/${tomlStem}.toml — ${message}`);
      }
    }

    if (agy.body != null && gemini.body != null) {
      if (normalizeBody(gemini.body) !== normalizeBody(agy.body)) {
        report(`.gemini/commands/${tomlStem}.toml body differs from commands/${tomlStem}.toml`);
      }
    }

    if (agy.body != null) {
      if (claude.body == null) {
        report(`.claude/commands/${claudeStem}.md — missing body after frontmatter`);
      } else if (normalizeBody(unprefixClaudeBody(claude.body)) !== normalizeBody(agy.body)) {
        report(`.claude/commands/${claudeStem}.md body differs from commands/${tomlStem}.toml after reversing agent-skills: prefix`);
      }
    }

    if (entryErrors === 0) {
      console.log(`  ✓  ${claudeStem}`);
    } else {
      console.log(`  ✗  ${claudeStem}`);
      errors += entryErrors;
    }
  }

  const status = errors > 0 ? 'FAILED' : 'PASSED';
  console.log(`\n${allCanonicalStems.size} commands checked — ${errors} error(s) — ${status}`);

  if (errors > 0) process.exit(1);
}

if (require.main === module) {
  main();
}

module.exports = {
  parseTomlEntry,
  parseMdEntry,
  bodyFromMd,
  normalizeBody,
  unprefixClaudeBody,
  descriptionFromMd,
  descriptionFromToml,
};
