import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudit,auditBatch,batchProblems,discoveryIssues,finalIssues,validAccount,validClan,validTanks,validCandidate} from './quality.mjs';
import {parseRecent} from './tomato.mjs';
const a={account_id:10,nickname:'ScoutTester',last_battle_time:100,statistics:{all:{battles:5000,wins:2500,damage_dealt:10000000}}};
const metrics={stats_scope:'all-tier10-v1',tier10_count:200,german_clans:5000,prefiltered:4000,skipped:0};
const player={id:10,name:'ScoutTester',battles:5000,mb:200,mdpg:2500,dpg:2000,wr:50,mwr:50,rb:40,rdpg:2600,rwr:55,b30:60};
const counts={total:1,ok:1,local:0,pending:0,unavailable:0,missing:0,denied:0};
const out={stats_scope:'all-tier10-v1',tank_catalog:'abc',criteria:{minMetaDpg:2500},candidates:[player]};
test('complete discovery passes; missing key is never treated as confirmed absence',()=>{
  const q=createAudit();assert.deepEqual(auditBatch(q,'members',[10],{10:a},validAccount),[a]);
  assert.deepEqual(discoveryIssues(q,metrics,metrics),[]);
  auditBatch(q,'members',[11],{},validAccount);
  assert.deepEqual(batchProblems(q),[]);assert.ok(q.warnings.some(s=>s.includes('fehlende')));
  auditBatch(q,'members',[20,21,22,23,24,25,26],{},validAccount);
  assert.ok(batchProblems(q).some(s=>s.includes('fehlende')));
});
test('explicit null is distinguished from malformed or omitted responses',()=>{
  const q=createAudit();auditBatch(q,'members',[10,11],{10:a,11:null},validAccount);
  assert.equal(q.groups.members.unavailable,1);assert.equal(q.groups.members.unknown,0);assert.deepEqual(batchProblems(q),[]);
  auditBatch(q,'members',[12],{12:{...a,account_id:12,statistics:{all:{battles:5,wins:6,damage_dealt:1}}}},validAccount);
  assert.equal(q.groups.members.unknown,1);assert.deepEqual(batchProblems(q),[]);assert.ok(q.warnings.length>0);
});
test('incomplete clan rosters, duplicate tank ids and empty tank histories are rejected',()=>{
  assert.equal(validClan({clan_id:1,tag:'X',name:'X',members_count:5,members:[{account_id:2}]},1),false);
  const members=n=>Array.from({length:n},(_,i)=>({account_id:i+1}));
  assert.equal(validClan({clan_id:1,tag:'X',name:'X',members_count:18,members:members(16)},1),true);
  assert.equal(validClan({clan_id:1,tag:'X',name:'X',members_count:18,members:members(10)},1),false);
  const c={clan_id:1,tag:'X',name:'X',members_count:2,members:[{account_id:2},{account_id:3}]};
  assert.equal(validClan(c,1),true);
  const tank={tank_id:1,all:{battles:10,wins:5,damage_dealt:10000}};
  assert.equal(validTanks([tank]),true);assert.equal(validTanks([tank,tank]),false);assert.equal(validTanks([]),false);
});
test('mass API failures and partial runs prevent publishing',()=>{
  const q=createAudit();assert.deepEqual(discoveryIssues(q,{...metrics,skipped:6,api_calls:9000},metrics),[]);assert.ok(discoveryIssues(q,{...metrics,skipped:50,api_calls:9000},metrics).length);
  assert.ok(discoveryIssues(q,{...metrics,partial:true},metrics).length);
  assert.ok(discoveryIssues(q,{...metrics,german_clans:2000},metrics).length);
  assert.ok(discoveryIssues(q,{...metrics,tier10_count:100},metrics).length);
});
test('valid snapshot and complete coverage pass without requiring every profile to exist',()=>{
  assert.equal(validCandidate(player),true);assert.deepEqual(finalIssues(out,counts,null,{},[player]),[]);
  assert.deepEqual(finalIssues(out,{...counts,ok:0,unavailable:1,missing:1},null,{},[player]),[]);
});
test('pending, inconsistent and malformed results block a publication',()=>{
  assert.ok(finalIssues(out,{...counts,ok:0,pending:1},null,{},[player]).length);
  assert.ok(finalIssues(out,{...counts,total:2},null,{},[player]).length);
  const broken={...player,rwr:110};assert.ok(finalIssues({...out,candidates:[broken]},counts,null,{},[broken]).length);
  assert.ok(finalIssues({...out,candidates:[]},counts,null,{},[player]).length);
});
test('unexpected candidate collapse is blocked but changing recruitment criteria is permitted',()=>{
  const old={...out,candidates:Array.from({length:50},(_,i)=>({...player,id:i+100}))};
  assert.ok(finalIssues(out,counts,old,{},[player]).some(s=>s.includes('Kandidatenzahl')));
  assert.deepEqual(finalIssues(out,counts,{...old,criteria:{minMetaDpg:2300}}, {},[player]),[]);
});
test('mass unavailable Tomato profiles are blocked',()=>{
  const players=Array.from({length:100},(_,i)=>({...player,id:i+1}));
  assert.ok(finalIssues({...out,candidates:players},{total:100,ok:60,local:0,unavailable:40,missing:40,denied:0,pending:0},null,{},players).some(x=>x.includes('nicht verfügbare')));
});
test('invalid recent payloads cannot masquerade as zero battles',()=>{
  assert.equal(parseRecent({tankStats:[]},new Set(['1'])),null);
  assert.equal(parseRecent({overall:{battles:5},tankStats:[{id:1,battles:10,dpg:2500}]},new Set(['1'])),null);
  assert.deepEqual(parseRecent({overall:{battles:0},tankStats:[]},new Set(['1'])),{b:0,d:0,w:0,total:0});
});

test('deleted accounts among clan leavers do not block the run, a real outage still does',()=>{
  const run=(group,unavailable)=>batchProblems({groups:{[group]:{expected:3629,valid:3629-unavailable,unavailable,unknown:0}},warnings:[],issues:[]});
  assert.deepEqual(run('Clan-Verlasser',73),[]);
  assert.equal(run('Clan-Verlasser',400).length,1);
  assert.equal(run('Mitglieder',73).length,1);
});
