"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const { checkCatalog } = require("./validate-catalog.js");

const SKILLS_TWO = ["code-review-and-quality", "test-driven-development"];
const README_TWO = [
  "| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) |",
  "| [test-driven-development](skills/test-driven-development/SKILL.md) |",
].join("\n");
const MENTIONS_TWO =
  "code-review-and-quality test-driven-development";

test("matching catalog passes", () => {
  assert.deepEqual(
    checkCatalog({
      skillDirs: SKILLS_TWO,
      readmeText: README_TWO,
      otherDocs: {},
      usageSkillText: MENTIONS_TWO,
      claudeText: MENTIONS_TWO,
    }),
    [],
  );
});

test("a skill missing from README fails", () => {
  const skillDirs = ["code-review-and-quality", "test-driven-development"];
  const readmeText =
    "| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) |";
  const otherDocs = {};
  assert.deepEqual(
    checkCatalog({
      skillDirs,
      readmeText,
      otherDocs,
      usageSkillText: MENTIONS_TWO,
      claudeText: MENTIONS_TWO,
    }),
    ["skill test-driven-development is missing from the README catalog table"],
  );
});

test("a README row for a non-existent skill fails", () => {
  const skillDirs = ["code-review-and-quality"];
  const readmeText = [
    "| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) |",
    "| [ghost-skill](skills/ghost-skill/SKILL.md) |",
  ].join("\n");
  const otherDocs = {};
  assert.deepEqual(
    checkCatalog({
      skillDirs,
      readmeText,
      otherDocs,
      usageSkillText: "code-review-and-quality",
      claudeText: "code-review-and-quality",
    }),
    ["README catalog row points at missing skill ghost-skill"],
  );
});

test("a wrong stated count fails", () => {
  const skillDirs = ["a", "b", "c"];
  const readmeText = [
    "| [a](skills/a/SKILL.md) |",
    "| [b](skills/b/SKILL.md) |",
    "| [c](skills/c/SKILL.md) |",
  ].join("\n");
  const otherDocs = { "INSTALL.md": "The pack includes 26 skills total." };
  assert.deepEqual(
    checkCatalog({
      skillDirs,
      readmeText,
      otherDocs,
      usageSkillText: "a b c",
      claudeText: "a b c",
    }),
    ["INSTALL.md states 26 skills; expected 3"],
  );
});

test("a skill missing from skills/using-agent-skills/SKILL.md fails", () => {
  assert.deepEqual(
    checkCatalog({
      skillDirs: SKILLS_TWO,
      readmeText: README_TWO,
      otherDocs: {},
      usageSkillText: "code-review-and-quality",
      claudeText: MENTIONS_TWO,
    }),
    ["skill test-driven-development is missing from skills/using-agent-skills/SKILL.md"],
  );
});

test("a skill missing from CLAUDE.md fails", () => {
  assert.deepEqual(
    checkCatalog({
      skillDirs: SKILLS_TWO,
      readmeText: README_TWO,
      otherDocs: {},
      usageSkillText: MENTIONS_TWO,
      claudeText: "code-review-and-quality",
    }),
    ["skill test-driven-development is missing from CLAUDE.md"],
  );
});
