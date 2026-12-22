import test from 'node:test';
import assert from 'node:assert/strict';
import req from './requirements.js';
const {DEFAULTS,validate,parseRow,collectionBounds,covers,view,same}=req;
test('the official default is 2500 T10 DPG with the existing recruitment settings',()=>{
  assert.equal(DEFAULTS.dpg,2500);assert.equal(DEFAULTS.t10b,50);assert.equal(DEFAULTS.b30,100);
  assert.ok(same(validate(DEFAULTS),DEFAULTS));
});
test('reject invalid, incomplete and coercible criteria',()=>{
  for(const v of [{...DEFAULTS,dpg:'2500'},{...DEFAULTS,wr:101},{...DEFAULTS,days:0},{...DEFAULTS,rbmin:1.5},{...DEFAULTS,noclan:1},{...DEFAULTS,lang:'other'},{...DEFAULTS,extra:1},{...DEFAULTS,dpg:null}])assert.equal(validate(v),null);
  const {days,...missing}=DEFAULTS;assert.equal(validate(missing),null);
  assert.ok(validate({...DEFAULTS,dpg:2000,wr:51.5,days:30}));
});
test('personal view filters can only strengthen, never weaken the shared requirement',()=>{
  const central={...DEFAULTS,rbmin:30};assert.equal(view(central,10).rbmin,30);assert.equal(view(central,50).rbmin,50);assert.equal(central.rbmin,30);
});
test('revisioned database values must be complete and valid',()=>{
  const row={values:DEFAULTS,revision:1,updated_at:'2026-12-18T12:00:00Z',updated_by:'Anno_IsQuestionable'};
  assert.equal(parseRow(row).revision,1);assert.equal(parseRow({...row,revision:0}),null);assert.equal(parseRow({...row,updated_at:'?'}),null);
  assert.equal(parseRow({...row,values:{dpg:2500}}),null);
});
test('stricter targets use the existing collection while loosened targets widen it',()=>{
  const base=collectionBounds(DEFAULTS);
  assert.deepEqual(base,{minMetaDpg:2000,minMetaBattles:30,inactivePct:70,candidateActiveDays:14,poachT10Dpg:2000,poachT10Battles:50,poachActiveDays:7});
  assert.ok(covers(base,{...DEFAULTS,dpg:3000,t10b:100,days:3,inact:30}));
  const loose={...DEFAULTS,dpg:1900,t10b:12,days:30,inact:80};
  const widened=collectionBounds(loose);
  assert.equal(widened.minMetaDpg,1900);assert.equal(widened.minMetaBattles,12);
  assert.equal(widened.candidateActiveDays,30);assert.equal(widened.inactivePct,80);
  assert.equal(covers(base,loose),false);assert.equal(covers(widened,loose),true);
  assert.equal(collectionBounds({...DEFAULTS,days:-10}),null);
});
test('personal DPG view can go below the clan target but not below the collection floor',()=>{
  const c={...DEFAULTS};assert.equal(view(c,0,0).dpg,2500);assert.equal(view(c,0,2200).dpg,2200);
  assert.equal(view(c,0,1500).dpg,req.PERSONAL_MIN_DPG);assert.equal(view(c,0,3100).dpg,3100);assert.equal(c.dpg,2500);
});
