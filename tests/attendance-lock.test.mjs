import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttendanceActionLock } from '../src/utils/attendanceActionLock.js';
test('page and mobile clock controls cannot acquire the same in-flight action',()=>{const lock=createAttendanceActionLock();assert.equal(lock.acquire(),true);assert.equal(lock.acquire(),false);lock.release();assert.equal(lock.acquire(),true);lock.release()});
test('all clock controls receive busy-state updates and can unsubscribe',()=>{const lock=createAttendanceActionLock();const states=[];const stop=lock.subscribe(()=>states.push(lock.getSnapshot()));lock.acquire();lock.release();lock.release();stop();lock.acquire();assert.deepEqual(states,[true,false])});
