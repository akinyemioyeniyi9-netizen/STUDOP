import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import config from '../apps/web/next.config.mjs';
const read = p => JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('static export and private packages',()=>{assert.equal(config.output,'export');assert.equal(read('package.json').private,true);assert.equal(read('apps/web/package.json').private,true);});
test('runtime and direct dependencies are pinned',()=>{assert.match(read('package.json').packageManager,/^pnpm@\d+\.\d+\.\d+$/);for(const v of Object.values({...read('apps/web/package.json').dependencies,...read('apps/web/package.json').devDependencies})) assert.match(v,/^\d+\.\d+\.\d+$/);});
