import test from 'node:test';
import assert from 'node:assert/strict';
import {record,ownMeasurements,mature,nearThousand,useOwnRecent,useOwnThousand,reuseTomato,HISTORY_DAYS} from './recent.mjs';
import {collectTomato,summary} from './tomato.mjs';
const DAY=86400000,scope='all-tier10-v1:abc',now=Date.parse('2026-12-18T12:00:00Z'),day=Math.floor(now/DAY);
const row=(offset,b,d,w,all,s=scope)=>[day+offset,b,d,w,all,s,new Date(now+offset*DAY).toISOString()];
const seq=Array.from({length:41},(_,i)=>row(i-40,1000+i*10,3000000+i*34000,500+i*6,5000+i*25));
const current=()=>ownMeasurements(seq,scope);
test('measured windows use actual counter differences, not averages of averages',()=>{
  const q=current();assert.equal(q.windows[7].dp,3400);assert.equal(q.windows[14].battles,140);assert.equal(q.windows[30].all,750);assert.equal(q.windows[30].wr,60);assert.equal(q.windows[30].days,30);
  assert.equal(q.hundred.all,100);assert.equal(q.hundred.battles,40);assert.equal(q.thousand.all,1000);assert.equal(q.thousand.battles,400);assert.equal(q.thousand.dp,3400);assert.equal(q.trend.length,14);
});
test('approximately 1000 battles means a real sample, never interpolated',()=>{
  const q=ownMeasurements([row(-37,1000,3000000,500,5000),row(0,1200,3650000,610,5960)],scope);
  assert.equal(q.thousand.all,960);assert.equal(q.thousand.dp,3250);assert.equal(nearThousand(q.thousand),true);
  assert.equal(ownMeasurements([row(-37,1000,3000000,500,5000),row(0,1200,3650000,610,5800)],scope).thousand,null);
});
test('date gaps, sparse samples and catalog resets cannot make fake recent data',()=>{
  const q=ownMeasurements([row(-20,1000,3000000,500,5000),row(0,1100,3350000,550,5500)],scope);
  assert.equal(q.windows[30],undefined);assert.equal(q.thousand,null);
  assert.equal(ownMeasurements([row(-30,1000,3000000,500,5000,'old'),seq.at(-1)],scope).days,0);
  assert.equal(ownMeasurements([row(-30,3000,9000000,1700,8000),seq.at(-1)],scope).days,0);
  assert.equal(mature({days:30,battles:14,dp:4000}),false);
});
test('daily snapshot deduplicated and invalid observations rejected',()=>{
  assert.equal(record(seq,seq.at(-1)).length,seq.length);
  assert.equal(record(seq,row(0,10,NaN,5,50)),null);
  assert.equal(record(seq,row(0,10,10000,11,50)),null);
  assert.equal(record([row(-HISTORY_DAYS-1,1,1,1,1)],seq.at(-1)).length,1);
});
test('older snapshots are compacted weekly while daily recents remain intact',()=>{
  const older=Array.from({length:300},(_,i)=>row(i-300,1000+i,3000000+i*3000,500,5000+i*4));
  const h=record(older,row(0,1300,3900000,500,6200));assert.ok(h.length<120);assert.ok(h.some(e=>e[0]===day-1));assert.ok(h[0][0]<day-290);
});
test('own recent and thousand use labelled real counts',()=>{
  const p={own_recent:current()};assert.equal(useOwnRecent(p),true);assert.equal(p.rsrc,'eigene Messung');assert.equal(p.rdpg,3400);
  assert.equal(useOwnThousand(p),true);assert.equal(p.ktotal,1000);assert.equal(p.ksrc,'eigene Messung');
});
test('mature locally measured players skip Tomato with weekly expiry; coverage remains honest',async()=>{
  const old={stats_scope:scope,tomato_status:'ok',tomato_at:new Date(now-DAY).toISOString(),ksrc:'tomato.gg',kat:new Date(now-DAY).toISOString(),kb:600,ktotal:1000,kdpg:3500,rwn8:2700};
  const p={id:1,stats_scope:scope,own_recent:current()};
  assert.equal(reuseTomato(p,old,now),true);assert.equal(p.tomato.status,'local');assert.equal(p.rwn8,2700);assert.equal(p.tomato_at,old.tomato_at);assert.equal(p.ktotal,1000);
  let calls=0;const c=await collectTomato({players:[p],tankIds:[1]},{key:'',fetcher:()=>{calls++;throw Error()},log:()=>{}});
  assert.equal(calls,0);assert.equal(c.local,1);assert.equal(c.ok,0);assert.equal(c.pending,0);
  assert.equal(reuseTomato({stats_scope:scope,own_recent:current()},old,now+7*DAY),false);
  assert.equal(reuseTomato({stats_scope:scope,own_recent:{windows:{}}},old,now),false);
});
test('fresh tomato query retains mature own Recent while supplying actual 1000 battle data',async()=>{
  const p={id:1,stats_scope:scope,own_recent:current(),tomato:{status:'pending',tries:0,nextAt:0}};
  const q=await collectTomato({players:[p],tankIds:[1]},{key:'test',clock:()=>now,timeout:()=>undefined,fetcher:async()=>({ok:true,status:200,json:async()=>({data:{days:{'30':{overall:{battles:40},tankStats:[{id:1,battles:40,dpg:2000,winrate:50}]}},battles:{'1000':{overall:{battles:1000},tankStats:[{id:1,battles:500,dpg:3800,winrate:60}]}}}})}),log:()=>{}});
  assert.equal(q.ok,1);assert.equal(p.rdpg,3400);assert.equal(p.rsrc,'eigene Messung');assert.equal(p.kdpg,3800);assert.equal(p.ksrc,'tomato.gg');assert.equal(p.ktotal,1000);
});
