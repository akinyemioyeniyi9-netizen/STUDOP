import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('all 80 parent requirements have unique planned PR and test allocations',()=>{
  const rows=readFileSync(new URL('../docs/traceability.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1);
  const expected=['FR','NFR','IX'].flatMap((prefix,i)=>Array.from({length:[32,16,32][i]},(_,n)=>prefix+'-'+String(n+1).padStart(3,'0')));
  const ids=rows.map(row=>row.split(',')[0]);
  assert.equal(rows.length,80);
  assert.deepEqual([...ids].sort(),expected.sort());
  for(const row of rows){
    assert.match(row,/^[A-Z]+-\d{3},"[^"]*P\d{2}[^"]*",AT-[A-Z]+-\d{3},planned$/);
    const id=row.split(',')[0]; assert.ok(row.endsWith(',AT-'+id+',planned'));
  }
});
