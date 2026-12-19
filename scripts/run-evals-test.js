#!/usr/bin/env node

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const {
  materializeWorkspace,
  parseGrading,
  clearGradingSlot,
  persistGradingOutcome,
  extractExecutorModel,
  extractSessionId,
  resolveModels,
  persistRunMetadata,
  validateEvalShape,
  validateNegativeTrigger,
  computeTopK1Ratio,
  computeDelta,
  buildTurnsMessage,
  parseArgs,
  buildExecutorArgs,
} = require('./run-evals');

const RUNNER = path.join(__dirname, 'run-evals.js');

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function writeSkill(root, name, description) {
  const dir = path.join(root, 'skills', name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n`,
  );
}

function behavioralEval(files = ['project/context.txt']) {
  return {
    id: 1,
    prompt: 'Inspect the attached project and complete the requested work.',
    expected_output: 'A verified result grounded in the attached project',
    files,
    expectations: [
      'The attached project is inspected before reporting a result',
      'The requested work is carried out on the attached project',
      'The final report states what was verified',
    ],
  };
}

function completeCase(skillName, positivePrompt, topK = 1, files) {
  return {
    skill_name: skillName,
    trigger: {
      positive: [1, 2, 3].map(() => ({ prompt: positivePrompt, top_k: topK })),
      negative: [
        { prompt: 'unrelated banana request', outOfPack: true },
        { prompt: 'unrelated orange request', outOfPack: true },
      ],
    },
    evals: [behavioralEval(files)],
  };
}

function makeSandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-run-evals-test-'));
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'evals', 'cases'), { recursive: true });
  fs.mkdirSync(path.join(root, 'evals', 'fixtures', 'project'), { recursive: true });
  fs.copyFileSync(RUNNER, path.join(root, 'scripts', 'run-evals.js'));
  fs.mkdirSync(path.join(root, 'scripts', 'lib'), { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'lib', 'skill-lint.js'), path.join(root, 'scripts', 'lib', 'skill-lint.js'));
  fs.writeFileSync(path.join(root, 'evals', 'fixtures', 'project', 'context.txt'), 'fixture\n');
  return root;
}

function run(root, args = []) {
  return spawnSync(process.execPath, [path.join(root, 'scripts', 'run-evals.js'), ...args], {
    cwd: root,
    encoding: 'utf8',
  });
}

function runBehavioralWithGrading(root, raw) {
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals = [{ ...behavioralEval([]), kind: 'dialogue', expectations: ['check the result'] }];
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
  const stub = path.join(root, 'stub-claude.cjs');
  fs.writeFileSync(stub, `
    const assert = require('node:assert/strict');
    require('child_process').execFileSync = (command, args) => {
      assert.equal(command, 'claude');
      return args.includes('--output-format')
        ? '{"type":"result","result":"done"}\\n'
        : ${JSON.stringify(raw)};
    };
  `);
  return spawnSync(process.execPath, [
    '--require', stub, path.join(root, 'scripts', 'run-evals.js'),
    '--behavioral', 'alpha-skill',
  ], { cwd: root, encoding: 'utf8' });
}

for (const passed of [true, false]) {
  for (const evidence of ['', ' \t\r\n', '\u00a0\u2003']) {
    test(`behavioral CLI diagnoses blank evidence for ${passed ? 'passing' : 'failing'} verdict ${JSON.stringify(evidence)}`, () => {
      const root = makeSandbox();
      try {
        const raw = JSON.stringify({
          expectations: [{ id: 1, text: 'check the result', passed, evidence }],
          summary: { passed: Number(passed), failed: Number(!passed), total: 1, pass_rate: Number(passed) },
        });
        const base = path.join(root, 'evals', 'results', 'alpha-skill.eval-1');
        writeJson(`${base}.grading.json`, { stale: true });

        const result = runBehavioralWithGrading(root, raw);

        assert.equal(result.status, 1, result.stdout + result.stderr);
        assert.match(result.stdout, /grader returned blank evidence/);
        assert.doesNotMatch(result.stdout, /invalid JSON/);
        assert.match(result.stdout, /raw saved to .*alpha-skill\.eval-1\.grading\.raw\.txt/);
        assert.equal(fs.readFileSync(`${base}.grading.raw.txt`, 'utf8'), raw);
        assert.equal(fs.existsSync(`${base}.grading.json`), false);
      } finally {
        fs.rmSync(root, { recursive: true, force: true });
      }
    });
  }
}

for (const raw of ['not JSON', '{"expectations":', '{"expectations":[]}']) {
  test(`behavioral CLI retains the generic diagnostic for invalid grading ${raw}`, () => {
    const root = makeSandbox();
    try {
      const result = runBehavioralWithGrading(root, raw);
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout, /grader returned invalid JSON/);
      assert.doesNotMatch(result.stdout, /blank evidence/);
      const base = path.join(root, 'evals', 'results', 'alpha-skill.eval-1');
      assert.equal(fs.readFileSync(`${base}.grading.raw.txt`, 'utf8'), raw);
      assert.equal(fs.existsSync(`${base}.grading.json`), false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
}

test('behavioral CLI still publishes valid grading without a rejection diagnostic', () => {
  const root = makeSandbox();
  try {
    const evidence = '  observed in the trace  ';
    const raw = JSON.stringify({
      expectations: [{ id: 1, text: 'check the result', passed: true, evidence }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    });
    const result = runBehavioralWithGrading(root, raw);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.doesNotMatch(result.stdout, /grader returned/);
    const base = path.join(root, 'evals', 'results', 'alpha-skill.eval-1');
    const grading = JSON.parse(fs.readFileSync(`${base}.grading.json`, 'utf8'));
    assert.equal(grading.expectations[0].evidence, evidence);
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('accepts a complete and consistent grader result', () => {
  const raw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed in the trace' },
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed in the trace' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });

  assert.deepEqual(parseGrading(raw, ['first expectation', 'second expectation']), JSON.parse(raw));
});

for (const passed of [true, false]) {
  for (const evidence of ['', ' \t\r\n', '\u00a0\u2003']) {
    test(`rejects ${passed ? 'passing' : 'failing'} grading with blank evidence ${JSON.stringify(evidence)}`, () => {
      const raw = JSON.stringify({
        expectations: [{ id: 1, text: 'check the result', passed, evidence }],
        summary: { passed: Number(passed), failed: Number(!passed), total: 1, pass_rate: Number(passed) },
      });
      assert.equal(parseGrading(raw, ['check the result']), null);
    });
  }
}

test('preserves nonblank evidence including surrounding whitespace', () => {
  const evidence = '  No matching tool call was found.\n';
  const raw = JSON.stringify({
    expectations: [{ id: 1, text: 'check the result', passed: false, evidence }],
    summary: { passed: 0, failed: 1, total: 1, pass_rate: 0 },
  });
  assert.equal(parseGrading(raw, ['check the result']).expectations[0].evidence, evidence);
});

test('blank evidence retains raw grading without publishing a scored artifact', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-blank-evidence-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    const raw = JSON.stringify({
      expectations: [{ id: 1, text: 'check the result', passed: true, evidence: '' }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    });
    clearGradingSlot(base);
    assert.equal(persistGradingOutcome(base, parseGrading(raw, ['check the result']), raw), false);
    assert.equal(fs.existsSync(`${base}.grading.json`), false);
    assert.equal(fs.readFileSync(`${base}.grading.raw.txt`, 'utf8'), raw);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects grader results that omit expectations', () => {
  const raw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed in the trace' },
    ],
    summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
  });

  assert.equal(parseGrading(raw, ['first expectation', 'second expectation']), null);
});

test('rejects null expectation entries without throwing', () => {
  const cases = [
    { results: [null], declared: ['first expectation'] },
    { results: [{ id: 1, text: 'first expectation', passed: true, evidence: 'observed' }, null], declared: ['first expectation', 'second expectation'] },
  ];
  for (const { results, declared } of cases) {
    const raw = JSON.stringify({
      expectations: results,
      summary: {
        passed: results.length - 1,
        failed: 1,
        total: results.length,
        pass_rate: (results.length - 1) / results.length,
      },
    });

    assert.equal(parseGrading(raw, declared), null);
  }
});

test('rejects incomplete or inconsistent grader summaries', () => {
  const declared = ['expected behavior'];
  const expectation = { id: 1, text: 'expected behavior', passed: false, evidence: 'not observed' };
  const cases = [
    {
      expectations: [],
      summary: { passed: 0, failed: 0, total: 0, pass_rate: 0 },
      declared: [],
    },
    {
      expectations: [{ id: 1, text: 'expected behavior', passed: false }],
      summary: { passed: 0, failed: 1, total: 1, pass_rate: 0 },
      declared,
    },
    {
      expectations: [expectation],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
      declared,
    },
    {
      expectations: [expectation],
      summary: { passed: 0, total: 1, pass_rate: 0 },
      declared,
    },
    {
      expectations: [expectation],
      summary: { passed: 0, failed: 1, total: 1 },
      declared,
    },
  ];

  for (const { declared: d, ...grading } of cases) {
    assert.equal(parseGrading(JSON.stringify(grading), d), null);
  }
});

test('fails when a skill has no eval case file', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /no eval case file/);
});

test('fails when an eval case is below the required minimums', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), {
    skill_name: 'alpha-skill',
    trigger: {
      positive: [{ prompt: 'change alpha widget', top_k: 1 }],
      negative: [],
    },
    evals: [behavioralEval()],
  });

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /below required minimums/);
});

test('fails when a behavioral eval references a missing fixture', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  writeJson(
    path.join(root, 'evals', 'cases', 'alpha-skill.json'),
    completeCase('alpha-skill', 'change alpha widget', 1, ['missing/project.txt']),
  );

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /fixture not found/);
});

test('requires fixtures for execution evals', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  writeJson(
    path.join(root, 'evals', 'cases', 'alpha-skill.json'),
    completeCase('alpha-skill', 'change alpha widget', 1, []),
  );

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /needs a non-empty files\[\] fixture list/);
});

test('allows dialogue evals without fixtures', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals = [{ ...behavioralEval([]), kind: 'dialogue' }];
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);

  const result = run(root);

  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('rejects provisional execution evals', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals[0].trust_level = 'provisional';
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /is still provisional/);
});

test('allows dialogue evals with a legacy provisional marker', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals = [{ ...behavioralEval([]), kind: 'dialogue', trust_level: 'provisional' }];
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);

  const result = run(root);

  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('rejects unknown behavioral eval kinds', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals[0].kind = 'conversation';
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /unknown kind "conversation"/);
});

test('dry-runs a fixtureless dialogue eval', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
  const evalCase = completeCase('alpha-skill', 'change alpha widget');
  evalCase.evals = [{ ...behavioralEval([]), kind: 'dialogue' }];
  writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);

  const result = run(root, ['--behavioral', 'alpha-skill', '--dry-run']);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /dialogue transcript/);
});

test('enforces the configured rank-1 floor', () => {
  const root = makeSandbox();
  writeSkill(root, 'alpha-skill', 'Handles widget work. Use when implementing widget changes.');
  writeSkill(
    root,
    'beta-skill',
    'Diagnoses urgent widget failures in production. Use when repairing urgent widget failures.',
  );
  writeJson(
    path.join(root, 'evals', 'cases', 'alpha-skill.json'),
    completeCase('alpha-skill', 'urgent widget failure production', 2),
  );
  writeJson(
    path.join(root, 'evals', 'cases', 'beta-skill.json'),
    completeCase('beta-skill', 'repair urgent widget failure', 1),
  );

  const passing = run(root, ['--min-rank1', '50']);
  const failing = run(root, ['--min-rank1', '60']);

  assert.equal(passing.status, 0, passing.stdout + passing.stderr);
  assert.equal(failing.status, 1, failing.stdout + failing.stderr);
  assert.match(failing.stdout, /below required 60%/);
});

test('rejects an invalid rank-1 floor', () => {
  const root = makeSandbox();

  const result = run(root, ['--min-rank1', '101']);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /--min-rank1 must be a number from 0 to 100/);
});

// ---------- parseGrading expectation-binding tests ----------

test('accepts reordered-but-complete grader results', () => {
  const expectations = ['first expectation', 'second expectation'];
  const raw = JSON.stringify({
    expectations: [
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed' },
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed in the trace' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });
  const result = parseGrading(raw, expectations);
  assert.notEqual(result, null);
  assert.equal(result.summary.passed, 1);
  assert.equal(result.summary.failed, 1);
});

test('rejects duplicate grader results for the same expectation', () => {
  const expectations = ['first expectation', 'second expectation'];
  // Valid baseline: each id appears exactly once
  const validRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });
  assert.notEqual(parseGrading(validRaw, expectations), null);

  // Duplicate: id 1 appears twice, id 2 is missing
  const dupRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed again' },
    ],
    summary: { passed: 2, failed: 0, total: 2, pass_rate: 1 },
  });
  assert.equal(parseGrading(dupRaw, expectations), null);
});

test('rejects grader results whose ids are not in the declared set', () => {
  const expectations = ['first expectation', 'second expectation'];
  // Valid baseline
  const validRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });
  assert.notEqual(parseGrading(validRaw, expectations), null);

  // id 3 is out of range 1..2
  const badIdRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 3, text: 'unknown expectation', passed: false, evidence: 'not found' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });
  assert.equal(parseGrading(badIdRaw, expectations), null);
});

test('rejects a result set that omits a declared expectation', () => {
  const expectations = ['first expectation', 'second expectation', 'third expectation'];
  // Valid baseline
  const validRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: true, evidence: 'observed' },
      { id: 3, text: 'third expectation', passed: false, evidence: 'not observed' },
    ],
    summary: { passed: 2, failed: 1, total: 3, pass_rate: 2 / 3 },
  });
  assert.notEqual(parseGrading(validRaw, expectations), null);

  // Only 2 results for 3 expectations (id 3 omitted)
  const partialRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: true, evidence: 'observed' },
    ],
    summary: { passed: 2, failed: 0, total: 2, pass_rate: 1 },
  });
  assert.equal(parseGrading(partialRaw, expectations), null);
});

test('derives pass_rate from counters rather than trusting the grader value', () => {
  const expectations = ['first expectation', 'second expectation'];
  // Correct pass_rate should be accepted
  const validRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });
  const valid = parseGrading(validRaw, expectations);
  assert.notEqual(valid, null);
  assert.equal(valid.summary.pass_rate, 0.5);

  // Wrong pass_rate with correct counters: accepted, but recomputed
  const wrongRaw = JSON.stringify({
    expectations: [
      { id: 1, text: 'first expectation', passed: true, evidence: 'observed' },
      { id: 2, text: 'second expectation', passed: false, evidence: 'not observed' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.999 },
  });
  const corrected = parseGrading(wrongRaw, expectations);
  assert.notEqual(corrected, null);
  assert.equal(corrected.summary.pass_rate, 0.5);
  // The integer counters stay exact checks
  assert.equal(corrected.summary.passed, 1);
  assert.equal(corrected.summary.failed, 1);
});

test('replaces paraphrased grader text with the declared expectation', () => {
  const expectations = ['first expectation', 'second expectation'];
  const raw = JSON.stringify({
    expectations: [
      { id: 2, text: 'the agent did the second thing', passed: false, evidence: 'not observed' },
      { id: 1, text: 'roughly the first one', passed: true, evidence: 'observed' },
    ],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
  });

  const result = parseGrading(raw, expectations);
  assert.notEqual(result, null);
  assert.equal(result.expectations.find((r) => r.id === 1).text, 'first expectation');
  assert.equal(result.expectations.find((r) => r.id === 2).text, 'second expectation');
});

// ---------- persistGradingOutcome stale-cleanup tests ----------

test('rejected grading writes raw output', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-cleanup-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');

    const result = persistGradingOutcome(base, null, 'unparseable grader output');

    assert.equal(result, false);
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), true, 'raw output must be written');
    assert.equal(fs.readFileSync(`${base}.grading.raw.txt`, 'utf8'), 'unparseable grader output');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejected grading succeeds even when no prior grading.json exists', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-cleanup-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');

    const result = persistGradingOutcome(base, null, 'bad output');

    assert.equal(result, false);
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('accepted grading writes grading.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-cleanup-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    const grading = {
      expectations: [{ id: 1, text: 'x', passed: true, evidence: 'y' }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    };

    const result = persistGradingOutcome(base, grading, 'unused');

    assert.equal(result, true);
    const written = JSON.parse(fs.readFileSync(`${base}.grading.json`, 'utf8'));
    assert.deepEqual(written, grading);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- upfront slot-clearing tests ----------

test('a grader that throws leaves no result file behind', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-crash-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    // Stale files from a prior run
    fs.writeFileSync(`${base}.grading.json`, '{"previous":"run"}\n');
    fs.writeFileSync(`${base}.grading.raw.txt`, 'previous raw output');

    clearGradingSlot(base);

    // Executor or grader crashes — persistGradingOutcome is never called

    assert.equal(fs.existsSync(`${base}.grading.json`), false, 'stale grading.json must not survive a crash');
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), false, 'stale grading.raw.txt must not survive a crash');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('successful grading leaves no stale raw file behind', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-success-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    // Stale raw from a prior rejected run
    fs.writeFileSync(`${base}.grading.raw.txt`, 'previous raw output');

    clearGradingSlot(base);

    // Successful grading
    const grading = {
      expectations: [{ id: 1, text: 'x', passed: true, evidence: 'y' }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    };
    persistGradingOutcome(base, grading, 'unused');

    assert.equal(fs.existsSync(`${base}.grading.json`), true, 'grading.json must be written');
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), false, 'stale grading.raw.txt must not survive');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- extractExecutorModel tests ----------

test('extracts model from the stream-json init event', () => {
  const trace = [
    '{"type":"system","subtype":"init","model":"claude-sonnet-4-6-20250514","session_id":"abc"}',
    '{"type":"assistant","message":{"id":"msg_1","content":[{"type":"text","text":"Hi"}]}}',
    '{"type":"result","subtype":"success","result":"Hi"}',
  ].join('\n');

  assert.equal(extractExecutorModel(trace), 'claude-sonnet-4-6-20250514');
});

test('returns null when the trace has no init event', () => {
  const trace = [
    '{"type":"assistant","message":{"id":"msg_1","content":[]}}',
    '{"type":"result","subtype":"success","result":"done"}',
  ].join('\n');

  assert.equal(extractExecutorModel(trace), null);
});

test('returns null when the init event has no model field', () => {
  const trace = '{"type":"system","subtype":"init","session_id":"abc"}\n';

  assert.equal(extractExecutorModel(trace), null);
});

test('tolerates non-JSON lines in the trace', () => {
  const trace = [
    'not json',
    '{"type":"system","subtype":"init","model":"claude-opus-4-6","session_id":"abc"}',
  ].join('\n');

  assert.equal(extractExecutorModel(trace), 'claude-opus-4-6');
});

// ---------- persistGradingOutcome run identity tests ----------

test('accepted grading includes run metadata when provided', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-run-meta-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    const grading = {
      expectations: [{ id: 1, text: 'x', passed: true, evidence: 'y' }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    };
    const runMeta = {
      executor_model: 'claude-sonnet-4-6-20250514',
      grader_model: 'unknown',
      timestamp: '2026-09-21T00:00:00.000Z',
    };

    persistGradingOutcome(base, grading, 'unused', runMeta);

    const written = JSON.parse(fs.readFileSync(`${base}.grading.json`, 'utf8'));
    assert.deepEqual(written.run, runMeta);
    assert.deepEqual(written.expectations, grading.expectations);
    assert.deepEqual(written.summary, grading.summary);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('accepted grading omits run key when no metadata is provided', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-no-meta-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    const grading = {
      expectations: [{ id: 1, text: 'x', passed: true, evidence: 'y' }],
      summary: { passed: 1, failed: 0, total: 1, pass_rate: 1 },
    };

    persistGradingOutcome(base, grading, 'unused');

    const written = JSON.parse(fs.readFileSync(`${base}.grading.json`, 'utf8'));
    assert.equal('run' in written, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('materializes a git baseline and applies a working-tree patch', () => {
  const workspace = materializeWorkspace({ files: ['git-workflow-and-versioning'] });
  try {
    const status = spawnSync('git', ['status', '--short'], { cwd: workspace, encoding: 'utf8' });
    const commits = spawnSync('git', ['rev-list', '--count', 'HEAD'], { cwd: workspace, encoding: 'utf8' });

    assert.equal(status.status, 0, status.stdout + status.stderr);
    assert.match(status.stdout, / M git-workflow-and-versioning\/app\.js/);
    assert.equal(commits.stdout.trim(), '1');
    assert.equal(fs.existsSync(path.join(workspace, '.eval')), false);
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});


test('fixture baseline commits ignore inherited user signing requirements', () => {
  const root = makeSandbox();
  const config = path.join(root, 'global.gitconfig');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fixture-signing-test-'));
  try {
    fs.writeFileSync(config, '[commit]\n\tgpgsign = true\n[gpg]\n\tprogram = definitely-missing-eval-signer\n');
    const result = spawnSync(process.execPath, ['-e', `
      const fs = require('node:fs');
      const { materializeWorkspace } = require(${JSON.stringify(path.join(root, 'scripts', 'run-evals.js'))});
      let workspace;
      try { workspace = materializeWorkspace({ files: ['project/context.txt'] }); }
      finally { if (workspace) fs.rmSync(workspace, { recursive: true, force: true }); }
    `], { cwd: root, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: config, TMPDIR: temp, TMP: temp, TEMP: temp } });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('rejects duplicate behavioral IDs before they can overwrite a grading slot', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals.push({ ...behavioralEval(), prompt: 'A different evaluation' });
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const result = run(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /duplicate behavioral eval id=1/);
    const dryRun = run(root, ['--behavioral', 'alpha-skill', '--dry-run']);
    assert.equal(dryRun.status, 1, dryRun.stdout + dryRun.stderr);
    assert.match(dryRun.stderr, /duplicate behavioral eval id=1/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('accepts distinct behavioral IDs including zero', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals.push({ ...behavioralEval(), id: 0 });
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const result = run(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('removes the throwaway workspace when fixture setup fails', () => {
  const root = makeSandbox();
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-cleanup-test-'));
  try {
    const result = spawnSync(process.execPath, ['-e', `
      const { materializeWorkspace } = require(${JSON.stringify(path.join(root, 'scripts', 'run-evals.js'))});
      try { materializeWorkspace({ files: ['project/context.txt', 'missing.txt'] }); }
      catch (error) { console.error(error.message); }
    `], { cwd: root, encoding: 'utf8', env: { ...process.env, TMPDIR: temp, TMP: temp, TEMP: temp } });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stderr, /fixture listed in files\[\] not found/);
    assert.deepEqual(fs.readdirSync(temp), [], 'partially copied fixture data must be removed');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(temp, { recursive: true, force: true });
  }
});


test('loads quoted YAML skill identities using their decoded values', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha', 'code unit tests');
    const skill = path.join(root, 'skills', 'alpha', 'SKILL.md');
    fs.writeFileSync(skill, fs.readFileSync(skill, 'utf8').replace('name: alpha', "name: 'alpha'")
      .replace('description: code unit tests', 'description: "code unit tests"'));
    writeJson(path.join(root, 'evals', 'cases', 'alpha.json'), completeCase('alpha', 'code unit tests'));
    const result = run(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /PASSED/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

// ---------- eval shape + quality-gate pure helpers (Tier 2 upgrades) ----------

const FULL_EXPECTATIONS = ['first behavior', 'second behavior', 'third behavior'];

function validEval(overrides = {}) {
  return {
    id: 1,
    prompt: 'Do the work.',
    expected_output: 'The work is done',
    files: ['project/context.txt'],
    expectations: [...FULL_EXPECTATIONS],
    ...overrides,
  };
}

test('validateEvalShape accepts multi-turn evals with or without prompt', () => {
  const withPrompt = validateEvalShape(validEval({ turns: ['first user message', 'second user message'] }));
  assert.deepEqual(withPrompt.errors, []);
  assert.deepEqual(withPrompt.warnings, []);
  const withoutPrompt = validEval({ turns: ['first user message', 'second user message'] });
  delete withoutPrompt.prompt;
  assert.deepEqual(validateEvalShape(withoutPrompt).errors, []);
});

test('validateEvalShape rejects malformed turns', () => {
  for (const turns of [[], 'not an array', [''], ['ok', '   '], ['ok', 7]]) {
    const check = validateEvalShape(validEval({ turns }));
    assert.ok(
      check.errors.some((e) => /turns must be a non-empty array/.test(e)),
      `expected turns error for ${JSON.stringify(turns)}: ${JSON.stringify(check.errors)}`,
    );
  }
  // prompt may be omitted only when turns are present
  const noPromptNoTurns = validEval();
  delete noPromptNoTurns.prompt;
  assert.ok(validateEvalShape(noPromptNoTurns).errors.some((e) => /does not match evals\.json schema/.test(e)));
});

test('validateEvalShape rejects fewer than 3 expectations', () => {
  for (const expectations of [['only one'], ['one', 'two']]) {
    const check = validateEvalShape(validEval({ expectations }));
    assert.ok(
      check.errors.some((e) => /needs at least 3 expectations/.test(e)),
      JSON.stringify(check.errors),
    );
  }
  assert.deepEqual(validateEvalShape(validEval({ expectations: ['a', 'b', 'c'] })).errors, []);
});

test('validateEvalShape isolates pressure fixtures', () => {
  // non-pressure eval cannot reference a pressure fixture (case-insensitive)
  const leak = validateEvalShape(validEval({ files: ['project/context.txt', 'debug/time-Pressure.md'] }));
  assert.ok(leak.errors.some((e) => /non-pressure eval references pressure fixture/.test(e)));
  // pressure eval must use pressure fixtures only
  const wrongDir = validateEvalShape(validEval({ pressure: true, files: ['project/context.txt'] }));
  assert.ok(wrongDir.errors.some((e) => /must live under a path containing "pressure"/.test(e)));
  // pressure eval with pressure fixtures passes
  assert.deepEqual(validateEvalShape(validEval({ pressure: true, files: ['alpha-skill-pressure/scenario.md'] })).errors, []);
  // pressure execution eval without fixtures errors
  const noFiles = validateEvalShape(validEval({ pressure: true, files: [] }));
  assert.ok(noFiles.errors.some((e) => /pressure execution eval needs fixtures/.test(e)));
  // pressure dialogue eval without fixtures warns but does not error
  const dialogue = validateEvalShape({
    id: 1,
    kind: 'dialogue',
    pressure: true,
    turns: ['hi'],
    expected_output: 'x',
    expectations: [...FULL_EXPECTATIONS],
  });
  assert.deepEqual(dialogue.errors, []);
  assert.equal(dialogue.warnings.length, 1);
  // malformed pressure type errors
  assert.ok(validateEvalShape(validEval({ pressure: 'yes' })).errors.some((e) => /pressure must be a boolean/.test(e)));
});

test('validateNegativeTrigger requires exactly one of owner or outOfPack', () => {
  assert.deepEqual(validateNegativeTrigger({ prompt: 'x', owner: 'beta-skill' }), []);
  assert.deepEqual(validateNegativeTrigger({ prompt: 'x', outOfPack: true }), []);
  const both = validateNegativeTrigger({ prompt: 'x', owner: 'beta-skill', outOfPack: true });
  assert.ok(both.some((e) => /both owner and outOfPack/.test(e)));
  const neither = validateNegativeTrigger({ prompt: 'x' });
  assert.ok(neither.some((e) => /must declare "owner"/.test(e)));
  const emptyOwner = validateNegativeTrigger({ prompt: 'x', owner: '', outOfPack: true });
  assert.ok(emptyOwner.some((e) => /owner must be a non-empty skill name/.test(e)));
  const falseOutOfPack = validateNegativeTrigger({ prompt: 'x', outOfPack: false });
  assert.ok(falseOutOfPack.some((e) => /must declare "owner"/.test(e)));
});

test('computeTopK1Ratio counts share of positives using top_k: 1', () => {
  const cases = [
    { file: 'a.json', data: { skill_name: 'a', trigger: { positive: [{ prompt: 'p', top_k: 1 }, { prompt: 'q', top_k: 1 }, { prompt: 'r', top_k: 3 }] } } },
    { file: 'b.json', data: { skill_name: 'b', trigger: { positive: [{ prompt: 'p', top_k: 1 }, { prompt: 'q' }] } } },
  ];
  const ratio = computeTopK1Ratio(cases);
  assert.equal(ratio.total, 5);
  assert.equal(ratio.topK1, 3);
  assert.equal(ratio.ratio, 3 / 5);
  assert.deepEqual(ratio.filesNeedingTightening, ['a.json (2/3)', 'b.json (1/2)']);
  assert.equal(computeTopK1Ratio([]).ratio, 0);
  assert.equal(computeTopK1Ratio([]).total, 0);
});

test('computeDelta returns skill minus control pass rate', () => {
  assert.equal(computeDelta(0.75, 0.5), 0.25);
  assert.equal(computeDelta(0.5, 0.75), -0.25);
  assert.equal(computeDelta(1, 1), 0);
  assert.equal(computeDelta(null, 0.5), null);
  assert.equal(computeDelta(0.5, undefined), null);
  assert.equal(computeDelta(NaN, 0.5), null);
});

test('buildTurnsMessage formats turns as one transcript and falls back to prompt', () => {
  assert.equal(buildTurnsMessage({ turns: ['first', 'second'] }), '## Turn 1\nfirst\n\n## Turn 2\nsecond');
  assert.equal(buildTurnsMessage({ turns: ['only'] }), 'only');
  assert.equal(buildTurnsMessage({ prompt: 'single prompt' }), 'single prompt');
  assert.equal(buildTurnsMessage({ prompt: 'summary', turns: ['first', 'second'] }), '## Turn 1\nfirst\n\n## Turn 2\nsecond');
  assert.equal(buildTurnsMessage({}), '');
});

test('extracts session id from the init event and falls back to other events', () => {
  assert.equal(extractSessionId('{"type":"system","subtype":"init","session_id":"sess-1","model":"m"}\n'), 'sess-1');
  assert.equal(extractSessionId('not json\n{"type":"result","session_id":"sess-2"}\n'), 'sess-2');
  assert.equal(extractSessionId('not json\n'), null);
});

test('resolveModels records configured and init-reported model ids', () => {
  const trace = '{"type":"system","subtype":"init","model":"claude-reported","session_id":"s"}\n';
  assert.deepEqual(resolveModels({ model: 'claude-pinned', graderModel: 'grader-pinned' }, trace), {
    executorModel: 'claude-reported',
    graderModel: 'grader-pinned',
  });
  assert.deepEqual(resolveModels({ model: 'claude-pinned' }, trace), {
    executorModel: 'claude-reported',
    graderModel: 'claude-pinned',
  });
  assert.deepEqual(resolveModels({ model: 'claude-pinned' }, ''), {
    executorModel: 'claude-pinned',
    graderModel: 'claude-pinned',
  });
  assert.deepEqual(resolveModels({}, ''), { executorModel: 'cli-default', graderModel: 'cli-default' });
});

test('buildExecutorArgs adds model, skill prompt, and session continuation flags', () => {
  const base = buildExecutorArgs({});
  assert.ok(base.includes('-p'));
  assert.ok(base.includes('--output-format'));
  assert.equal(base.includes('--append-system-prompt'), false);
  assert.equal(base.includes('--model'), false);
  const skill = buildExecutorArgs({ model: 'm-1', skillPrompt: 'SKILL BODY' });
  assert.equal(skill[skill.indexOf('--model') + 1], 'm-1');
  assert.match(skill[skill.indexOf('--append-system-prompt') + 1], /SKILL BODY/);
  const resumed = buildExecutorArgs({ resumeSessionId: 'sess-9' });
  assert.deepEqual(resumed.slice(-2), ['--resume', 'sess-9']);
  const continued = buildExecutorArgs({ continueSession: true });
  assert.equal(continued[continued.length - 1], '--continue');
});

test('parseArgs reads Tier-3 flags and defaults', () => {
  assert.deepEqual(parseArgs([]), {
    behavioral: null,
    minRank1: null,
    showRank1Misses: false,
    dryRun: false,
    model: null,
    graderModel: null,
    runs: 1,
    control: false,
  });
  const parsed = parseArgs([
    '--behavioral', 'alpha-skill', '--model', 'claude-opus-5', '--grader-model', 'claude-sonnet-4-6',
    '--runs', '3', '--control', '--dry-run',
  ]);
  assert.equal(parsed.behavioral, 'alpha-skill');
  assert.equal(parsed.model, 'claude-opus-5');
  assert.equal(parsed.graderModel, 'claude-sonnet-4-6');
  assert.equal(parsed.runs, 3);
  assert.equal(parsed.control, true);
  assert.equal(parsed.dryRun, true);
  const deterministic = parseArgs(['--min-rank1', '95', '--show-rank1-misses']);
  assert.equal(deterministic.minRank1, 95);
  assert.equal(deterministic.showRank1Misses, true);
  assert.equal(deterministic.runs, 1);
});

test('parseArgs rejects invalid Tier-3 flag values', () => {
  for (const bad of [['--runs'], ['--runs', '0'], ['--runs', '-2'], ['--runs', '1.5'], ['--runs', 'abc'], ['--runs', '--control']]) {
    assert.throws(() => parseArgs(bad), /--runs must be a positive integer/, JSON.stringify(bad));
  }
  assert.throws(() => parseArgs(['--model']), /--model requires a model id/);
  assert.throws(() => parseArgs(['--model', '--control']), /--model requires a model id/);
  assert.throws(() => parseArgs(['--grader-model']), /--grader-model requires a model id/);
  assert.throws(() => parseArgs(['--min-rank1', '101']), /--min-rank1 must be a number from 0 to 100/);
});

test('clearGradingSlot removes stale grading and metadata files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grading-meta-'));
  try {
    const base = path.join(dir, 'my-skill.eval-1');
    fs.writeFileSync(`${base}.grading.json`, '{}\n');
    fs.writeFileSync(`${base}.grading.raw.txt`, 'raw');
    fs.writeFileSync(`${base}.metadata.json`, '{}\n');
    clearGradingSlot(base);
    assert.equal(fs.existsSync(`${base}.grading.json`), false);
    assert.equal(fs.existsSync(`${base}.grading.raw.txt`), false);
    assert.equal(fs.existsSync(`${base}.metadata.json`), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- Tier-2 quality-gate CLI tests ----------

test('sandbox accepts a dialogue eval that uses turns[]', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals = [{
      id: 1,
      kind: 'dialogue',
      turns: ['Start the review.', 'Now check the edge case.'],
      expected_output: 'A review that covers both turns',
      expectations: [...FULL_EXPECTATIONS],
    }];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const result = run(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /PASSED/);
    const dryRun = run(root, ['--behavioral', 'alpha-skill', '--dry-run']);
    assert.equal(dryRun.status, 0, dryRun.stdout + dryRun.stderr);
    assert.match(dryRun.stdout, /2 sequential turn/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('fails Tier 2 when an eval has fewer than 3 expectations and names the file', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals[0].expectations = ['one', 'two'];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const result = run(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /alpha-skill\.json: eval id=1 needs at least 3 expectations \(has 2\)/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('fails Tier 2 when fewer than half of positive prompts use top_k: 1', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget', 1);
    evalCase.trigger.positive[0].top_k = 3;
    evalCase.trigger.positive[1].top_k = 3;
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const result = run(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /top_k:1 quality gate: 1\/3 positive prompts/);
    assert.match(result.stdout, /alpha-skill\.json \(1\/3\)/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('fails Tier 2 when a negative declares neither or both of owner and outOfPack', () => {
  for (const [label, negative, pattern] of [
    ['neither', { prompt: 'unrelated banana request' }, /must declare "owner"/],
    ['both', { prompt: 'unrelated banana request', owner: 'alpha-skill', outOfPack: true }, /both owner and outOfPack/],
  ]) {
    const root = makeSandbox();
    try {
      writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
      const evalCase = completeCase('alpha-skill', 'change alpha widget');
      evalCase.trigger.negative[0] = negative;
      writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
      const result = run(root);
      assert.equal(result.status, 1, `${label}: ${result.stdout}${result.stderr}`);
      assert.match(result.stdout, /alpha-skill\.json: negative trigger:/);
      assert.match(result.stdout, pattern);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  }
});

test('fails Tier 2 when pressure fixtures leak between evals and accepts a declared pressure eval', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    fs.mkdirSync(path.join(root, 'evals', 'fixtures', 'alpha-skill-pressure'), { recursive: true });
    fs.writeFileSync(path.join(root, 'evals', 'fixtures', 'alpha-skill-pressure', 'scenario.md'), 'pressured\n');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    // non-pressure eval referencing a pressure fixture -> error
    evalCase.evals = [behavioralEval(['project/context.txt', 'alpha-skill-pressure/scenario.md'])];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const leak = run(root);
    assert.equal(leak.status, 1, leak.stdout + leak.stderr);
    assert.match(leak.stdout, /alpha-skill\.json: eval id=1 non-pressure eval references pressure fixture "alpha-skill-pressure\/scenario\.md"/);
    // declared pressure eval with a pressure fixture -> passes
    evalCase.evals = [{ ...behavioralEval(['alpha-skill-pressure/scenario.md']), id: 1, pressure: true }];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const ok = run(root);
    assert.equal(ok.status, 0, ok.stdout + ok.stderr);
    // pressure eval pointing at a non-pressure fixture -> error
    evalCase.evals = [{ ...behavioralEval(['project/context.txt']), id: 1, pressure: true }];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const wrong = run(root);
    assert.equal(wrong.status, 1, wrong.stdout + wrong.stderr);
    assert.match(wrong.stdout, /pressure eval fixture "project\/context\.txt" must live under a path containing "pressure"/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects Tier-3 flags without --behavioral', () => {
  const root = makeSandbox();
  try {
    for (const args of [['--control'], ['--runs', '3'], ['--model', 'm']]) {
      const result = run(root, args);
      assert.equal(result.status, 1, `${args.join(' ')}: ${result.stdout}${result.stderr}`);
      assert.match(result.stderr, /apply only to --behavioral evals/);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

// ---------- Tier-3 CLI integration tests (stubbed claude) ----------

test('behavioral CLI runs skill and control arms with --runs, records real models, and reports delta', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals = [behavioralEval(['project/context.txt'])];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const callsFile = path.join(root, 'calls.jsonl');
    const stub = path.join(root, 'stub-claude.cjs');
    fs.writeFileSync(stub, `
      const fs = require('node:fs');
      const realExecFileSync = require('child_process').execFileSync;
      require('child_process').execFileSync = (command, args, opts = {}) => {
        if (command !== 'claude') return realExecFileSync(command, args, opts);
        fs.appendFileSync(${JSON.stringify(callsFile)}, JSON.stringify({ args, input: typeof opts.input === 'string' ? opts.input : null }) + '\\n');
        if (args.includes('--output-format')) {
          const hasSkill = args.includes('--append-system-prompt');
          return JSON.stringify({ type: 'system', subtype: 'init', model: hasSkill ? 'skill-exec-model' : 'control-exec-model', session_id: 'sess-1' }) + '\\n' +
            JSON.stringify({ type: 'result', subtype: 'success', result: hasSkill ? 'skill-trace' : 'control-trace' }) + '\\n';
        }
        const input = opts.input || '';
        const passCount = input.includes('skill-trace') ? 3 : 1;
        return JSON.stringify({
          expectations: [1, 2, 3].map((i) => ({ id: i, text: 'x', passed: i <= passCount, evidence: 'observed' })),
          summary: { passed: passCount, failed: 3 - passCount, total: 3, pass_rate: passCount / 3 },
        });
      };
    `);
    const result = spawnSync(process.execPath, [
      '--require', stub, path.join(root, 'scripts', 'run-evals.js'),
      '--behavioral', 'alpha-skill', '--model', 'exec-pinned', '--grader-model', 'grader-pinned',
      '--runs', '2', '--control',
    ], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const resultsDir = path.join(root, 'evals', 'results');
    const meta = (name) => JSON.parse(fs.readFileSync(path.join(resultsDir, `${name}.metadata.json`), 'utf8'));
    const skill1 = meta('alpha-skill.eval-1');
    assert.equal(skill1.arm, 'skill');
    assert.equal(skill1.run, 1);
    assert.equal(skill1.runs, 2);
    assert.equal(skill1.evalId, 1);
    assert.equal(skill1.executorModel, 'skill-exec-model');
    assert.equal(skill1.graderModel, 'grader-pinned');
    assert.equal(skill1.passed, 3);
    assert.equal(skill1.total, 3);
    assert.ok(skill1.timestamp);
    assert.equal(meta('alpha-skill.eval-1.run-2').run, 2);
    assert.equal(meta('alpha-skill.eval-1.run-2').arm, 'skill');
    const control1 = meta('alpha-skill.eval-1.control');
    assert.equal(control1.arm, 'control');
    assert.equal(control1.executorModel, 'control-exec-model');
    assert.equal(control1.passed, 1);
    assert.equal(meta('alpha-skill.eval-1.control.run-2').arm, 'control');
    const grading = JSON.parse(fs.readFileSync(path.join(resultsDir, 'alpha-skill.eval-1.grading.json'), 'utf8'));
    assert.equal(grading.run.grader_model, 'grader-pinned');
    assert.equal(grading.run.executor_model, 'skill-exec-model');
    assert.equal(grading.run.arm, 'skill');
    const report = JSON.parse(fs.readFileSync(path.join(resultsDir, 'alpha-skill.report.json'), 'utf8'));
    assert.equal(report.arms.skill.passRate, 1);
    assert.equal(report.arms.control.passRate, 1 / 3);
    assert.ok(Math.abs(report.delta - 2 / 3) < 1e-9);
    assert.equal(report.evals[0].control.passRate, 1 / 3);
    assert.ok(Math.abs(report.evals[0].delta - 2 / 3) < 1e-9);
    assert.match(result.stdout, /Δ \(skill - control\): \+0\.67/);
    const calls = fs.readFileSync(callsFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    const executors = calls.filter((c) => c.args.includes('--output-format'));
    const graders = calls.filter((c) => !c.args.includes('--output-format'));
    assert.equal(executors.length, 4); // 2 runs x 2 arms x 1 turn
    assert.equal(graders.length, 4);
    for (const c of executors) {
      assert.equal(c.args[c.args.indexOf('--model') + 1], 'exec-pinned');
      assert.ok(c.args.includes('--allowedTools'));
    }
    assert.equal(executors.filter((c) => c.args.includes('--append-system-prompt')).length, 2);
    for (const c of graders) {
      assert.deepEqual(c.args.slice(0, 3), ['-p', '--model', 'grader-pinned']);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('behavioral CLI sends turns[] sequentially in one resumed session', () => {
  const root = makeSandbox();
  try {
    writeSkill(root, 'alpha-skill', 'Handles alpha widgets. Use when changing alpha widgets.');
    const evalCase = completeCase('alpha-skill', 'change alpha widget');
    evalCase.evals = [{
      id: 1,
      kind: 'dialogue',
      turns: ['First user turn.', 'Second user turn.'],
      expected_output: 'Both turns are handled',
      expectations: [...FULL_EXPECTATIONS],
    }];
    writeJson(path.join(root, 'evals', 'cases', 'alpha-skill.json'), evalCase);
    const callsFile = path.join(root, 'calls.jsonl');
    const stub = path.join(root, 'stub-claude.cjs');
    fs.writeFileSync(stub, `
      const fs = require('node:fs');
      const realExecFileSync = require('child_process').execFileSync;
      require('child_process').execFileSync = (command, args, opts = {}) => {
        if (command !== 'claude') return realExecFileSync(command, args, opts);
        fs.appendFileSync(${JSON.stringify(callsFile)}, JSON.stringify({ args, input: typeof opts.input === 'string' ? opts.input : null }) + '\\n');
        if (args.includes('--output-format')) {
          return JSON.stringify({ type: 'system', subtype: 'init', model: 'turn-exec-model', session_id: 'sess-42' }) + '\\n' +
            JSON.stringify({ type: 'result', subtype: 'success', result: 'ok' }) + '\\n';
        }
        return JSON.stringify({
          expectations: [1, 2, 3].map((i) => ({ id: i, text: 'x', passed: true, evidence: 'observed' })),
          summary: { passed: 3, failed: 0, total: 3, pass_rate: 1 },
        });
      };
    `);
    const result = spawnSync(process.execPath, [
      '--require', stub, path.join(root, 'scripts', 'run-evals.js'),
      '--behavioral', 'alpha-skill',
    ], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const calls = fs.readFileSync(callsFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    const executors = calls.filter((c) => c.args.includes('--output-format'));
    const graders = calls.filter((c) => !c.args.includes('--output-format'));
    assert.equal(executors.length, 2);
    assert.equal(graders.length, 1);
    assert.equal(executors[0].input, 'First user turn.');
    assert.equal(executors[1].input, 'Second user turn.');
    assert.ok(executors[0].args.includes('--append-system-prompt'));
    assert.equal(executors[0].args.includes('--resume'), false);
    assert.equal(executors[0].args.includes('--continue'), false);
    assert.ok(executors[1].args.includes('--append-system-prompt'));
    assert.deepEqual(
      executors[1].args.slice(executors[1].args.indexOf('--resume'), executors[1].args.indexOf('--resume') + 2),
      ['--resume', 'sess-42'],
    );
    assert.equal(executors[1].args.includes('--continue'), false);
    const metadata = JSON.parse(fs.readFileSync(path.join(root, 'evals', 'results', 'alpha-skill.eval-1.metadata.json'), 'utf8'));
    assert.equal(metadata.executorModel, 'turn-exec-model');
    assert.equal(metadata.graderModel, 'cli-default');
    assert.equal(metadata.passed, 3);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
