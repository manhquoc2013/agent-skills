#!/usr/bin/env node
// Runner-compatible entry point for the skill-lint tests (node --test discovers
// `*.test.js`); the suite itself lives in skill-lint-test.js, which test-all.js runs.
'use strict';

require('./skill-lint-test.js');
