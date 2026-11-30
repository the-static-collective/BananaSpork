import assert from 'node:assert/strict';
import { checkDomestic } from './attention.mjs';
const checks = checkDomestic();
assert.equal(checks.length, 15);
for (const check of checks) console.log('PASS', check);
