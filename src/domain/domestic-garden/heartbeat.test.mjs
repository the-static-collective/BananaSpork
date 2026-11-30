import assert from 'node:assert/strict';
import { checkDomestic } from './attention.mjs';
import { checkHeartbeat } from './heartbeat.mjs';
const domestic = checkDomestic();
const heartbeat = checkHeartbeat();
assert.equal(domestic.length, 15);
assert.equal(heartbeat.length, 22);
for (const check of [...domestic, ...heartbeat]) console.log('PASS', check);
