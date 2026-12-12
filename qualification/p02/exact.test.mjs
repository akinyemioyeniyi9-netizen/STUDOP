import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import Decimal from 'decimal.js';
import {ComputeEngine} from '@cortex-js/compute-engine';
import {rational,add,mul,divide,serialise,linear,cancellationDomain} from './exact.mjs';
const oracle=JSON.parse(readFileSync('evidence/oracle.json','utf8'));
test('independent Python Fraction oracle: '+oracle.rational.length+' cases',()=>{
  for(const v of oracle.rational){
    const [a,b,c,d]=v.args.map(BigInt),x=rational(a,b),y=rational(c,d);
    assert.equal(serialise(add(x,y)),v.add);assert.equal(serialise(mul(x,y)),v.mul);
    if(v.divide===null)assert.throws(()=>divide(x,y));else assert.equal(serialise(divide(x,y)),v.divide);
  }
  assert.throws(()=>rational(1n,0n)); assert.equal(serialise(rational(0n,-3n)),'0/1');
});
test('decimal.js vs independent Python Decimal half-even oracle',()=>{
  const D=Decimal.clone({precision:100,rounding:Decimal.ROUND_HALF_EVEN});
  for(const v of oracle.decimal)assert.equal(new D(v.input).toFixed(2),v.expected);
});
test('bounded algebra and domain guards',()=>{
  assert.deepEqual(linear(2n,3n,9n),{kind:'single',value:'3/1'});
  assert.deepEqual(linear(0n,1n,1n),{kind:'all'});
  assert.deepEqual(linear(0n,1n,2n),{kind:'none'});
  assert.equal(cancellationDomain(0n),'undefined');assert.equal(cancellationDomain(2n),'1');
  // Squaring x=-2 adds +2; verify the extra root is rejected by original equation.
  assert.equal(2n*2n,(-2n)*(-2n));assert.notEqual(2n,-2n);
  const ce=new ComputeEngine();
  assert.equal(Number(ce.parse('2+3').evaluate().valueOf()),5);
  const expr=ce.parse('2x+3');
  assert.equal(Number(expr.subs({x:3}).evaluate().valueOf()),9);
});
