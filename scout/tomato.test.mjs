import test from 'node:test';
import assert from 'node:assert/strict';
import {collectTomato,parseRecent,summary,retryAfter} from './tomato.mjs';

const rec={overall:{battles:40},tankStats:[{id:1,battles:10,dpg:3000,winrate:60},{id:2,battles:20,dpg:4000,winrate:55},{id:11,battles:10,dpg:8000,winrate:90}]};
const response=(status,body={},retry=null)=>({status,ok:status===200,headers:{get:()=>retry},json:async()=>body,text:async()=>typeof body==='string'?body:JSON.stringify(body)});
const good=()=>response(200,{data:{days:{'30':rec}}});
const state=ids=>({tankIds:['1','2'],players:ids.map(id=>({id,rdpg:null,mdpg:1800,tomato:{status:'pending',tries:0,nextAt:0}}))});
function sim(handler,start=100000){
  let time=start;const starts=[],calls=[],saved=[];
  return {starts,calls,saved,opts:{key:'test-key',clock:()=>time,wait:async ms=>{assert.ok(ms>=0);time+=ms},timeout:()=>undefined,log:()=>{},save:s=>saved.push(JSON.parse(JSON.stringify(s))),fetcher:async url=>{starts.push(time);const id=Number(url.match(/eu\/(\d+)/)[1]);calls.push(id);return handler(id,calls.length)}},now:()=>time};
}
test('per-tank weighted T10 recents include low-play tanks, not tier XI',()=>{
  assert.deepEqual(parseRecent(rec,new Set(['1','2'])),{b:30,d:110000,w:17,total:40});
  assert.equal(parseRecent({overall:{battles:20},tankStats:[]},new Set(['1'])),null);
  assert.deepEqual(parseRecent({battles:0,tankStats:[]},new Set(['1'])),{b:0,d:0,w:0,total:0});
  assert.equal(retryAfter('12',0),12000);assert.equal(retryAfter(null,0),60000);
});
test('all eligible players queried, serialized, Retry-After honoured',async()=>{
  const q=state([20,21,22]),s=sim((_id,i)=>i===1?response(429,{},'5'):good());
  const c=await collectTomato(q,s.opts);
  assert.equal(c.ok,3);assert.equal(c.pending,0);assert.equal(c.requests,4);
  assert.ok(s.starts[1]-s.starts[0]>=5000);
  assert.ok(s.starts.every((t,i)=>i===0||t-s.starts[i-1]>=1400));
  assert.equal(q.players[0].rdpg,3667);assert.equal(q.players[0].b30,40);
});
test('404 retried; denied profile is not bypassed; other player completes',async()=>{
  const q=state([30,31,32]),s=sim(id=>id===30?response(404):id===31?response(403,'Denied profile access'):good());
  const c=await collectTomato(q,s.opts);
  assert.equal(c.ok,1);assert.equal(c.missing,1);assert.equal(c.denied,1);assert.equal(c.pending,0);
  assert.equal(s.calls.filter(x=>x===30).length,2);assert.equal(s.calls.filter(x=>x===31).length,1);
});
test('invalid API key pauses safely without marking open players complete',async()=>{
  const q=state([40,41,42,43]),s=sim(()=>response(403,'Invalid API key'));
  const c=await collectTomato(q,s.opts);
  assert.equal(q.reason,'authorization');assert.equal(c.pending,4);assert.equal(c.requests,3);assert.ok(s.saved.length);
  const resumed=sim(()=>good(),s.now()+3600000);
  const finished=await collectTomato(s.saved.at(-1),resumed.opts);
  assert.equal(finished.ok,4);assert.equal(finished.pending,0);
});
test('deadline checkpoint resumes only unfinished players',async()=>{
  const q=state([50,51,52]),s=sim(id=>id===50?good():response(429,{},'120'));
  const partial=await collectTomato(q,{...s.opts,deadline:s.now()+45000});
  assert.equal(partial.ok,1);assert.equal(partial.pending,2);
  const resumed=sim(()=>good(),s.now()+3600000);
  const done=await collectTomato(s.saved.at(-1),resumed.opts);
  assert.equal(done.ok,3);assert.equal(done.pending,0);assert.ok(!resumed.calls.includes(50));
});
test('missing key and temporary upstream failure do not produce fake completion',async()=>{
  const q=state([60,61]),s=sim(()=>response(502));
  const missing=await collectTomato(q,{...s.opts,key:''});assert.equal(missing.pending,2);assert.equal(s.calls.length,0);
  const result=await collectTomato(q,{...s.opts,deadline:s.now()+45000});
  assert.equal(result.pending,2);assert.equal(summary(q).ok,0);
});
test('last 1000 battles parsed when present, 400 falls back to 30 days',async()=>{
  const q=state([70]),s=sim(()=>response(200,{data:{days:{'30':rec},battles:{'1000':{overall:{battles:1000},tankStats:[{id:1,battles:100,dpg:3500,winrate:60}]}}}}));
  await collectTomato(q,s.opts);
  assert.equal(q.players[0].kdpg,3500);assert.equal(q.players[0].rwn8,null);assert.equal(q.players[0].kb,100);assert.equal(q.players[0].ktotal,1000);
  let n=0;const q2=state([71]),s2=sim(()=>++n===1?response(400):good());
  const c=await collectTomato(q2,s2.opts);
  assert.equal(c.ok,1);assert.equal(q2.players[0].kdpg,undefined);
});
test('period WN8 taken from tomato overall',async()=>{
  const q=state([80]),s=sim(()=>response(200,{data:{days:{'30':{overall:{battles:40,wn8:2500},tankStats:rec.tankStats}},battles:{'1000':{overall:{battles:1000,wn8:2300},tankStats:rec.tankStats}}}}));
  await collectTomato(q,s.opts);
  assert.equal(q.players[0].rwn8,2500);assert.equal(q.players[0].kwn8,2300);
});
