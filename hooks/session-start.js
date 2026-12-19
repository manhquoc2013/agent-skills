#!/usr/bin/env node
/**
 * session-start.js — node SessionStart hook for agent-skills.
 *
 * Reads ../skills/using-agent-skills/SKILL.md relative to __dirname and emits
 * the standard SessionStart envelope on stdout:
 *   {"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"..."}}
 *
 * No jq or external dependencies. Accepts `--host <name>` so hosts that wire
 * it (claude, cursor, ...) can be identified in the injected context. If the
 * meta-skill file is missing, emits a short fallback message instead of failing
 * the session.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const META_SKILL = path.join(__dirname, '..', 'skills', 'using-agent-skills', 'SKILL.md');
const FALLBACK =
  'agent-skills: using-agent-skills meta-skill not found. Skills may still be available individually.';

function parseHost(argv) {
  const args = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--host' && args[i + 1] && !args[i + 1].startsWith('--')) {
      return args[i + 1];
    }
    if (typeof args[i] === 'string' && args[i].startsWith('--host=')) {
      const value = args[i].slice('--host='.length);
      if (value) return value;
    }
  }
  return 'claude';
}

function buildContext(skillPath = META_SKILL, host = 'claude') {
  let content = null;
  try {
    content = fs.readFileSync(skillPath, 'utf8');
  } catch (err) {
    content = null;
  }
  if (!content || !content.trim()) return FALLBACK;
  return `agent-skills loaded. (host: ${host}) Use the skill discovery flowchart to find the right skill for your task.\n\n${content}`;
}

function buildEnvelope(context) {
  return {
    hookSpecificOutput: {
      hookEventName: 'SessionStart',
      additionalContext: context,
    },
  };
}

function main(argv = process.argv.slice(2)) {
  const host = parseHost(argv);
  const envelope = buildEnvelope(buildContext(META_SKILL, host));
  process.stdout.write(`${JSON.stringify(envelope)}\n`);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    const envelope = buildEnvelope(FALLBACK);
    process.stdout.write(`${JSON.stringify(envelope)}\n`);
  }
}

module.exports = {
  META_SKILL,
  FALLBACK,
  parseHost,
  buildContext,
  buildEnvelope,
  main,
};
