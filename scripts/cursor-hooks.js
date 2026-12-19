/**
 * cursor-hooks.js - Native hook installer for Cursor
 *
 * Usage:
 *   node scripts/cursor-hooks.js install   [--project]
 *   node scripts/cursor-hooks.js uninstall [--project]
 *
 * --project targets <cwd>/.cursor/hooks.json; otherwise ~/.cursor/hooks.json.
 * install merges the agent-skills SessionStart entry; uninstall removes it.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const HOOK_SCRIPT = path.resolve(__dirname, '..', 'hooks', 'session-start.js');
const HOOK_COMMAND = 'node "' + HOOK_SCRIPT + '" --host cursor';

function isAgentSkillsHook(command) {
  return typeof command === 'string'
    && /session-start\.js["']?\s+--host\s+cursor/.test(command);
}

function targetPath(project) {
  return project
    ? path.join(process.cwd(), '.cursor', 'hooks.json')
    : path.join(os.homedir(), '.cursor', 'hooks.json');
}

function readConfig(file) {
  if (!fs.existsSync(file)) return { version: 1, hooks: {} };
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('unexpected top-level value in ' + file);
  }
  return parsed;
}

function writeConfig(file, config) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

function sessionStartEntries(config) {
  if (!config.hooks || typeof config.hooks !== 'object' || Array.isArray(config.hooks)) {
    config.hooks = {};
  }
  if (!Array.isArray(config.hooks.sessionStart)) config.hooks.sessionStart = [];
  return config.hooks.sessionStart;
}

function install(file) {
  const config = readConfig(file);
  if (config.version == null) config.version = 1;
  const list = sessionStartEntries(config).filter((entry) => !entry || !isAgentSkillsHook(entry.command));
  list.push({ command: HOOK_COMMAND });
  config.hooks.sessionStart = list;
  writeConfig(file, config);
  console.log('Cursor hooks installed for agent-skills at ' + file);
}

function uninstall(file) {
  if (!fs.existsSync(file)) {
    console.log('No Cursor hooks file at ' + file + '; nothing to remove.');
    return;
  }
  const config = readConfig(file);
  const list = sessionStartEntries(config).filter((entry) => !entry || !isAgentSkillsHook(entry.command));
  config.hooks.sessionStart = list;
  writeConfig(file, config);
  console.log('Cursor hooks removed from ' + file);
}

function main(argv) {
  const action = argv[0];
  const project = argv.includes('--project');
  const file = targetPath(project);

  if (action !== 'install' && action !== 'uninstall') {
    console.log('Usage: node scripts/cursor-hooks.js [install|uninstall] [--project]');
    return 0;
  }

  try {
    if (action === 'install') install(file);
    else uninstall(file);
    return 0;
  } catch (err) {
    console.error('cursor-hooks: ' + err.message);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { HOOK_COMMAND, targetPath, install, uninstall, main };
