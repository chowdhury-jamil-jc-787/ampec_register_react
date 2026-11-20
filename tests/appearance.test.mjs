import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_APPEARANCE, normaliseAppearance, readAppearance, APPEARANCE_STORAGE_KEY } from '../src/utils/appearancePreferences.js';
test('appearance defaults are complete and independently copied',()=>{const a=normaliseAppearance(null);a.accent='blue';assert.equal(DEFAULT_APPEARANCE.accent,'teal');assert.deepEqual(normaliseAppearance(null),DEFAULT_APPEARANCE)});
test('allowed appearance settings persist without unrelated properties',()=>{const result=normaliseAppearance({accent:'violet',motion:'off',mapSize:'tall',density:'compact',pointerLight:false,unexpected:'x'});assert.equal(result.accent,'violet');assert.equal(result.motion,'off');assert.equal(result.mapSize,'tall');assert.equal(result.pointerLight,false);assert.equal(result.unexpected,undefined)});
test('invalid strings and booleans do not become CSS settings',()=>{assert.deepEqual(normaliseAppearance({accent:'url(javascript:bad)',motion:'fast',pointerLight:'false',notifications:0}),DEFAULT_APPEARANCE)});
test('malformed browser storage falls back to defaults',()=>{assert.deepEqual(readAppearance({getItem:()=>'{'}),DEFAULT_APPEARANCE)});
test('unavailable browser storage falls back to defaults',()=>{assert.deepEqual(readAppearance({getItem:()=>{throw Error('denied')}}),DEFAULT_APPEARANCE);assert.deepEqual(readAppearance(null),DEFAULT_APPEARANCE)});
test('existing motion-off preference is migrated',()=>{assert.equal(readAppearance({getItem:key=>key==='ampec-register-motion'?'off':null}).motion,'off')});
test('saved normalized appearance wins over legacy motion setting',()=>{assert.equal(readAppearance({getItem:key=>key===APPEARANCE_STORAGE_KEY?'{"motion":"expressive"}':'off'}).motion,'expressive')});
test('arrays and primitives are not valid preference objects',()=>{for(const value of [[],true,'blue',123]) assert.deepEqual(normaliseAppearance(value),DEFAULT_APPEARANCE)});

test('Presets produce materially different surfaces and motion settings', async () => {
  const { APPEARANCE_PRESETS, activeAppearancePreset, normaliseAppearance } = await import('../src/utils/appearancePreferences.js');
  for (const key of ['balanced', 'expressive', 'minimal']) assert.equal(activeAppearancePreset(normaliseAppearance(APPEARANCE_PRESETS[key])), key);
  assert.equal(APPEARANCE_PRESETS.minimal.motion, 'off');
  assert.equal(APPEARANCE_PRESETS.minimal.surface, 'flat');
  assert.equal(APPEARANCE_PRESETS.expressive.motion, 'expressive');
  assert.equal(APPEARANCE_PRESETS.expressive.background, 'strong');
});
