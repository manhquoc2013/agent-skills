#!/usr/bin/env node
/**
 * validate-doc-links.js
 *
 * Checks relative Markdown links `](path)` in first-party docs resolve to real
 * files:
 *   README.md, INSTALL.md, AGENTS.md, CLAUDE.md, CONTRIBUTING.md,
 *   docs/*.md (non-recursive), agents/*.md, references/*.md
 *
 * Rules:
 *   - fenced code blocks are ignored (``` / ~~~)
 *   - http(s)/mailto/tel/data/protocol-relative URLs and anchor-only links are skipped
 *   - `#anchors` and `?queries` are stripped before the existence check
 *   - `<...>` angle-bracket destinations and optional link titles are handled
 *
 * Exit codes: 0 = all links resolve, 1 = one or more broken links.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const ROOT_DOCS = ['README.md', 'INSTALL.md', 'AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md'];
const DOC_DIRS = ['docs', 'agents', 'references'];

function stripFences(text) {
  let inFence = false;
  let fenceChar = '';
  return String(text)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => {
      const match = /^\s*(```+|~~~+)/.exec(line);
      if (match) {
        const char = match[1][0];
        if (!inFence) {
          inFence = true;
          fenceChar = char;
          return '';
        }
        if (char === fenceChar) {
          inFence = false;
          return '';
        }
      }
      return inFence ? '' : line;
    })
    .join('\n');
}

function listMarkdownTargets(root = ROOT) {
  const files = [];
  for (const rel of ROOT_DOCS) {
    if (fs.existsSync(path.join(root, rel))) files.push(rel);
  }
  for (const dir of DOC_DIRS) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const entry of fs.readdirSync(abs).sort()) {
      if (entry.endsWith('.md')) files.push(`${dir}/${entry}`);
    }
  }
  return files;
}

function parseDestination(raw) {
  let target = raw.trim();
  if (!target) return null;
  if (target.startsWith('<')) {
    const end = target.indexOf('>');
    if (end !== -1) target = target.slice(1, end);
  } else {
    target = target.split(/\s+/)[0];
  }
  return target || null;
}

/**
 * Extract relative link destinations from a Markdown string.
 * Returns [{ line, raw, target }] where target still carries #anchor/?query.
 */
function extractLinks(markdown, filePath = '(markdown)') {
  const text = stripFences(markdown);
  const links = [];
  const re = /\]\(([^)\n]+)\)/g;
  let match;
  while ((match = re.exec(text)) !== null) {
    const raw = match[1];
    const target = parseDestination(raw);
    if (!target) continue;
    if (target.startsWith('#')) continue;
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
    const line = text.slice(0, match.index).split('\n').length;
    links.push({ file: filePath, line, raw: raw.trim(), target });
  }
  return links;
}

function checkDocLinks(root = ROOT) {
  const errors = [];
  let checked = 0;

  for (const rel of listMarkdownTargets(root)) {
    const full = path.join(root, rel);
    const markdown = fs.readFileSync(full, 'utf8');
    const links = extractLinks(markdown, rel);

    for (const link of links) {
      const withoutAnchor = link.target.split('#')[0].split('?')[0];
      if (!withoutAnchor) continue;

      let decoded = withoutAnchor;
      try {
        decoded = decodeURIComponent(withoutAnchor);
      } catch (err) {
        // keep the raw target if it is not valid percent-encoding
      }

      const resolved = decoded.startsWith('/')
        ? path.join(root, decoded.slice(1))
        : path.resolve(root, path.dirname(rel), decoded);

      checked += 1;
      if (!fs.existsSync(resolved)) {
        errors.push(`${rel}:${link.line} broken link -> ${link.target}`);
      }
    }
  }

  return { errors, checked };
}

if (require.main === module) {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : ROOT;
  const { errors, checked } = checkDocLinks(root);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    console.error(`\n${checked} relative link(s) checked — ${errors.length} broken — FAILED`);
    process.exit(1);
  }
  const files = listMarkdownTargets(root).length;
  console.log(`Documentation links valid: ${checked} relative link(s) across ${files} file(s) — PASSED`);
}

module.exports = { ROOT, stripFences, listMarkdownTargets, extractLinks, checkDocLinks };
