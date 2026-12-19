#!/usr/bin/env node
// Runner-compatible entry point for the validate-versions tests (node --test
// discovers `*.test.js`); the suite itself lives in validate-versions-test.js.
'use strict';

require('./validate-versions-test.js');
