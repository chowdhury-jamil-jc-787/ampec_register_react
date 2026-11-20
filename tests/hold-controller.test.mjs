import test from 'node:test';
import assert from 'node:assert/strict';
import { createHoldController } from '../src/utils/holdController.js';
function fixture(){let calls=0,id=0;const jobs=new Map();const removed=[];const hold=createHoldController({duration:1400,onComplete:()=>calls++,schedule:(fn,ms)=>{jobs.set(++id,{fn,ms});return id},unschedule:k=>removed.push(k)});return {hold,jobs,removed,get calls(){return calls}}}
test('hold schedules one timed completion',()=>{const f=fixture();assert.equal(f.hold.start(),true);assert.equal(f.jobs.get(1).ms,1400);f.jobs.get(1).fn();assert.equal(f.calls,1);assert.equal(f.hold.holding,false)});
test('repeated press cannot schedule concurrent holds',()=>{const f=fixture();f.hold.start();assert.equal(f.hold.start(),false);assert.equal(f.jobs.size,1)});
test('early release cancels clock action',()=>{const f=fixture();f.hold.start();f.hold.cancel();f.jobs.get(1).fn();assert.equal(f.calls,0);assert.deepEqual(f.removed,[1])});
test('stale timer cannot complete a later hold',()=>{const f=fixture();f.hold.start();f.hold.cancel();f.hold.start();f.jobs.get(1).fn();assert.equal(f.calls,0);f.jobs.get(2).fn();assert.equal(f.calls,1)});
test('duplicate timer callback cannot clock twice',()=>{const f=fixture();f.hold.start();f.jobs.get(1).fn();f.jobs.get(1).fn();assert.equal(f.calls,1)});
test('cancellation is idempotent',()=>{const f=fixture();f.hold.cancel();f.hold.start();f.hold.cancel();f.hold.cancel();assert.equal(f.calls,0);assert.equal(f.hold.holding,false)});
