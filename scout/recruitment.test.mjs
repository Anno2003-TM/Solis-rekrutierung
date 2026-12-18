import test from 'node:test';
import assert from 'node:assert/strict';
import r from './recruitment.js';
const D=86400000,now=Date.parse('2026-12-18T12:00Z'),oldAt=now-D;
const c={dpg:2700,t10b:50,wr:0,days:7,b30:100,rbmin:0,inact:50};
const base={id:1,rdpg:3000,mdpg:2900,mb:300,wr:55,last:now/1000,b30:120,rb:80,why:'clanlos',clan:null};
const old={...base,last:oldAt/1000};
const comparison={available:true,eligibleAt:oldAt};
test('new discoveries and now-qualified players use the same local criteria',()=>{
  assert.equal(r.newMatch({...base,new_since_last:true},'scout',c,comparison,now).kind,'discovered');
  const p={...base,previous_eligibility:r.previousEligibility({...old,rdpg:2600})};
  const hit=r.newMatch(p,'scout',c,comparison,now);
  assert.equal(hit.kind,'qualified');assert.ok(hit.title.includes('DPG'));
  assert.equal(r.newMatch(p,'scout',{...c,dpg:2500},comparison,now),null);
  assert.equal(r.newMatch(p,'scout',{...c,dpg:3100},comparison,now),null);
});
test('clan changes qualify independently in the corresponding tabs',()=>{
  const active={...old,clan:{tag:'ABC'},why:'aktiver Clan',clanAct:{pct:80}};
  const p={...base,previous_eligibility:r.previousEligibility(active)};
  assert.equal(r.newMatch(p,'scout',c,comparison,now).label,'Jetzt clanlos');
  assert.equal(r.newMatch(p,'poach',c,comparison,now),null);
  const target={...base,clan:{tag:'ABC'},why:'Clan inaktiv',clanAct:{pct:40},previous_eligibility:r.previousEligibility(active)};
  assert.equal(r.newMatch(target,'scout',c,comparison,now).label,'Clan jetzt passend');
  const toActive={...active,last:base.last,previous_eligibility:r.previousEligibility(old)};
  assert.equal(r.newMatch(toActive,'poach',c,comparison,now).kind,'qualified');
});
test('last-battle age evaluated as of its own snapshot, not today',()=>{
  const p={...base,previous_eligibility:r.previousEligibility({...old,last:oldAt/1000-7*86400})};
  assert.equal(r.newMatch(p,'scout',c,comparison,now),null);
  p.previous_eligibility=r.previousEligibility({...old,last:oldAt/1000-9*86400});
  assert.equal(r.newMatch(p,'scout',c,comparison,now).kind,'qualified');
});
test('missing comparison and missing previous measurements do not invent new qualification',()=>{
  const p={...base,previous_eligibility:r.previousEligibility({...old,b30:20})};
  assert.equal(r.newMatch(p,'scout',c,{available:false,eligibleAt:oldAt},now),null);
  assert.equal(r.newMatch(p,'scout',c,{available:true,eligibleAt:NaN},now),null);
  assert.equal(r.newMatch(base,'scout',c,comparison,now),null);
  assert.equal(r.eligible({...base,last:null},'scout',c,now),false);
  assert.equal(r.eligible({...base,rb:5},'scout',{...c,rbmin:15},now),false);
});
function database(start){
  let row=start&&{...start};const clone=p=>p&&{...p};return {get:()=>clone(row),io(actor,known){return {actor,known,
    read:async()=>clone(row),
    insert:async()=>{if(row)return null;row={id:1,name:'Player',status:'Neu',contacted_by:null,reserved_by:actor,note:'',reserved_at:'confirmed'};return clone(row)},
    reserve:async()=>{if(!row||row.status!=='Neu'||row.reserved_by||row.contacted_by)return null;row={...row,reserved_by:actor,reserved_at:'confirmed'};return clone(row)}
  }}};
}
test('two simultaneous new draft requests: inserts are exclusive',async()=>{
  const db=database(null);const results=await Promise.allSettled([r.reserveForDraft(db.io('Recruiter_A',false)),r.reserveForDraft(db.io('Recruiter_B',false))]);
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.filter(x=>x.status==='rejected').length,1);assert.equal(db.get().status,'Neu');assert.equal(db.get().contacted_by,null);
});
test('two existing unassigned drafts: conditional reservation is exclusive',async()=>{
  const db=database({id:1,status:'Neu',reserved_by:null,contacted_by:null,note:'keep this'});
  const results=await Promise.allSettled([r.reserveForDraft(db.io('Recruiter_A',true)),r.reserveForDraft(db.io('Recruiter_B',true))]);
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(db.get().note,'keep this');assert.equal(db.get().status,'Neu');assert.equal(db.get().contacted_by,null);
});
test('own reservation and existing own contact are idempotent and do not change status',async()=>{
  const own=database({id:1,status:'Neu',reserved_by:'Recruiter_A',contacted_by:null});
  const result=await r.reserveForDraft(own.io('recruiter_a',true));assert.equal(result.status,'reserved');assert.equal(own.get().status,'Neu');
  const contacted=database({id:1,status:'Im Gespräch',reserved_by:null,contacted_by:'Recruiter_A'});
  assert.equal((await r.reserveForDraft(contacted.io('Recruiter_A',true))).status,'contacted');assert.equal(contacted.get().status,'Im Gespräch');
});
test('other recruiter, closed status, bad actor and unavailable db block chat launch',async()=>{
  const blocked=database({id:1,status:'Neu',reserved_by:'Recruiter_B',contacted_by:null});await assert.rejects(r.reserveForDraft(blocked.io('Recruiter_A',true)));
  const closed=database({id:1,status:'Aussortiert',reserved_by:null,contacted_by:null});await assert.rejects(r.reserveForDraft(closed.io('Recruiter_A',true)));
  const contacted=database({id:1,status:'Angeschrieben',reserved_by:null,contacted_by:'Recruiter_B'});await assert.rejects(r.reserveForDraft(contacted.io('Recruiter_A',true)));
  await assert.rejects(r.reserveForDraft(blocked.io('invalid name',true)));
  await assert.rejects(r.reserveForDraft({actor:'Recruiter_A',known:true,read:async()=>{throw Error('offline')}}));
  await assert.rejects(r.reserveForDraft({actor:'Recruiter_A',known:true,read:async()=>({status:'Neu'}),reserve:async()=>null}));
});
