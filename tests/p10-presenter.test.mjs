import test from 'node:test';import assert from 'node:assert/strict';import {rgbaFrame,pixelHash} from '../qualification/p02/p10-presenter.mjs';
test('P10 software adapter presentation validates bounded real RGBA bytes',()=>{
 const source=new Uint8Array([1,2,3,4,122,14,46,255,5,6,7,8]);const frame=rgbaFrame(source.subarray(4,8),1,1);assert.deepEqual([...frame],[122,14,46,255]);assert.equal(pixelHash(frame),pixelHash(source.subarray(4,8)));frame[0]=0;assert.equal(source[4],122);assert.notEqual(pixelHash(frame),pixelHash(source.subarray(4,8)));
 for(const [bytes,w,h] of [[source,1,1],[new Uint8Array(4),1921,1],[new Uint8Array(4),1,1081],[null,1,1],[source,0,3]])assert.throws(()=>rgbaFrame(bytes,w,h),/INVALID_GPU_RGBA_FRAME/);
});
