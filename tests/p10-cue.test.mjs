import test from 'node:test';
import assert from 'node:assert/strict';
import {createCue} from '../qualification/p02/p10-cue.mjs';
test('P10 audio startup settles, cancels stale requests and preserves mute',{timeout:8000},async()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'AudioContext');
 let mode='hang',resumeResolve,oscillators=0;
 class FakeAudio{
  state='suspended';currentTime=0;destination={};
  resume(){if(mode==='hang')return new Promise(r=>{resumeResolve=()=>{this.state='running';r();};});if(mode==='reject')return Promise.reject(Error('no audio output'));this.state='running';return Promise.resolve();}
  createOscillator(){oscillators++;return {frequency:{},connect(){},disconnect(){},start(){},stop(){}};}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
  async close(){this.state='closed';}
 }
 Object.defineProperty(globalThis,'AudioContext',{configurable:true,value:FakeAudio});
 const cue=createCue();
 try{
  const start=Date.now();assert.equal(await cue.play(false),'unavailable');assert.ok(Date.now()-start<2500);assert.equal(cue.evidence().played,0);resumeResolve();await Promise.resolve();assert.equal(cue.evidence().played,0);assert.equal(oscillators,0);
  await cue.dispose();mode='reject';assert.equal(await cue.play(false),'unavailable');assert.equal(cue.evidence().played,0);
  await cue.dispose();mode='hang';const pending=cue.play(false);assert.equal(await cue.play(true),'muted');resumeResolve();assert.equal(await pending,'cancelled');assert.equal(cue.evidence().last,'muted');assert.equal(oscillators,0);
  await cue.dispose();mode='success';assert.equal(await cue.play(false),'scheduled');assert.equal(cue.evidence().played,1);assert.equal(oscillators,1);assert.equal(await cue.play(true),'muted');assert.equal(cue.evidence().played,1);
 }finally{await cue.dispose();if(previous)Object.defineProperty(globalThis,'AudioContext',previous);else delete globalThis.AudioContext;}
});
