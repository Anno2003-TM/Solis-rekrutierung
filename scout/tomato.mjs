// Public Tomato.gg 30-day stats only. Serial requests, checkpointed results and bounded retries.
import {useOwnRecent,useOwnThousand} from './recent.mjs';
export const TOMATO_STATE_VERSION=2;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const numeric=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x));
const n=x=>numeric(x)?Number(x):null;
export function parseRecent(rec,ids){
  if(!rec||typeof rec!=='object')return null;
  const total=n(rec.battles??rec.overall?.battles??rec.overallStats?.battles);
  const known=[rec.tankStats,rec.tanks,rec.tank_stats,rec.overall?.tankStats].find(Array.isArray);
  let tanks=known;
  if(!tanks){
    const lists=[];const walk=(v,d)=>{if(!v||d>4)return;if(Array.isArray(v)){if(v.length&&typeof v[0]==='object'&&['tank_id','tankId','tankid','id','tank'].some(k=>k in v[0]))lists.push(v);return;}if(typeof v==='object')Object.values(v).forEach(x=>walk(x,d+1));};
    walk(rec,0);tanks=lists.sort((a,b)=>b.length-a.length)[0];
  }
  if(!Array.isArray(tanks)){if(total===0)return {b:0,d:0,w:0,total};return null}
  if(!tanks.length&&total!==0)return null;
  let b=0,d=0,w=0,winKnown=true;
  const seen=new Set();
  for(const t of tanks){
    if(!t||typeof t!=='object')return null;
    const id=String(t.tank_id??t.tankId??t.tankid??t.id??(typeof t.tank==='object'?t.tank?.id??t.tank?.tank_id:t.tank));
    if(!/^\d+$/.test(id)||seen.has(id))return null;seen.add(id);
    if(!ids.has(id))continue;
    const bt=n(t.battles??t.total_battles??t.totalBattles);
    if(bt===null||bt<0||!Number.isInteger(bt))return null;
    if(bt===0)continue;
    const dpg=n(t.dpg??t.avgDamage);
    const dmg=n(t.damage_dealt??t.totalDamage)??(dpg!==null?dpg*bt:n(t.damage));
    if(dmg===null||dmg<0)return null;
    const wr=n(t.winrate??t.winRate),wins=n(t.wins??t.totalWins)??(wr!==null?(wr>1?wr/100:wr)*bt:null);
    if(wins===null||wins<0||wins>bt+0.01)winKnown=false;else w+=wins;
    b+=bt;d+=dmg;
  }
  if(total!==null&&(!Number.isInteger(total)||total<0||b>total))return null;
  return {b,d,w:winKnown?w:null,total:total!==null&&total>=0?total:null};
}
export function summary(state){
  const count={total:state.players.length,ok:0,local:0,unavailable:0,pending:0,missing:0,denied:0,requests:state.requests||0};
  for(const p of state.players){
    if(p.tomato?.status==='ok')count.ok++;
    else if(p.tomato?.status==='local')count.local++;
    else if(p.tomato?.status==='missing'){count.unavailable++;count.missing++}
    else if(p.tomato?.status==='denied'){count.unavailable++;count.denied++}
    else count.pending++;
  }
  return count;
}
export function retryAfter(value,now){
  if(value!==null&&value!==undefined&&String(value).trim()!==''){
    const sec=Number(value);if(Number.isFinite(sec)&&sec>=0)return Math.max(1000,sec*1000);
    const date=Date.parse(value);if(Number.isFinite(date))return Math.max(1000,date-now);
  }
  return 60000;
}
function apply(p,rec,minimum,stamp){
  p.rb=rec.b;p.rdays=30;p.rsrc=rec.b>=minimum?'tomato.gg':null;
  p.rdpg=rec.b>=minimum?Math.round(rec.d/rec.b):null;
  p.rwr=rec.b>=minimum&&rec.w!==null?+(rec.w/rec.b*100).toFixed(2):null;
  p.recent_at=new Date(stamp).toISOString();p.tomato_at=p.recent_at;
  if(rec.total!==null){p.b30=rec.total;p.b30src='tomato.gg'}
  p.tomato={status:'ok'};
  useOwnRecent(p);
}
// Letzte 1000 Gefechte (alle Stufen gezählt, DPG nur aus T10-Panzern)
function applyK(p,rec,minimum){
  if(!rec){if(!useOwnThousand(p)){for(const k of ['kb','kdpg','kwr','ktotal','ksrc','kat'])delete p[k];}return}
  p.kb=rec.b;p.ktotal=rec.total;p.ksrc='tomato.gg';p.kat=p.tomato_at;
  p.kdpg=rec.b>=minimum?Math.round(rec.d/rec.b):null;
  p.kwr=rec.b>=minimum&&rec.w!==null?+(rec.w/rec.b*100).toFixed(2):null;
}
export async function collectTomato(state,{key,fetcher=fetch,clock=Date.now,wait=sleep,timeout=()=>AbortSignal.timeout(25000),save=()=>{},progress=()=>{},log=console.log,deadline=Infinity,gap=1400,minBattles=15}={}){
  const ids=new Set(state.tankIds.map(String));
  let useBattles=true,kShown=false;
  let lastStart=0,globalNotBefore=0,authStreak=0,serviceStreak=0,handled=0,lastSaved=clock();
  // No parallel starts. Adhere to the documented 60 requests/minute maximum with a margin.
  const interval=Math.max(1400,Number(gap)||1400);
  const finish=reason=>{state.reason=reason;save(state);const c=summary(state);progress(c.total-c.pending,c.total,c);return c};
  for(const p of state.players)if(!p.tomato)p.tomato={status:'pending',tries:0,nextAt:0};
  if(!key)return finish(summary(state).pending?'missing-key':'complete');
  progress(state.players.length-summary(state).pending,state.players.length,summary(state));
  while(true){
    const pending=state.players.filter(p=>p.tomato?.status==='pending');
    if(!pending.length)return finish('complete');
    if(clock()+30000>=deadline)return finish('deadline');
    const t=clock();
    const p=pending.reduce((chosen,p)=>(p.tomato.nextAt||0)<=t&&(!chosen||(p.tomato.tries||0)<(chosen.tomato.tries||0))?p:chosen,null);
    const nextAt=Math.min(...pending.map(p=>p.tomato.nextAt||0));
    const readyAt=Math.max(globalNotBefore,lastStart+interval,p?t:nextAt);
    if(readyAt>t){if(readyAt+30000>=deadline)return finish('retry-scheduled');await wait(readyAt-t);continue}
    if(!p)continue;
    lastStart=clock();let response,status,reason;
    p.tomato.tries=(p.tomato.tries||0)+1;state.requests=(state.requests||0)+1;
    try{
      response=await fetcher('https://api.tomato.gg/api/player/recents/eu/'+encodeURIComponent(String(p.id))+'?days=30'+(useBattles?'&battles=1000':''),{headers:{'x-api-key':key},signal:timeout()});
      status=response.status;
      if(response.ok){
        const body=await response.json(),rec=parseRecent(body?.data?.days?.['30'],ids);
        if(rec){apply(p,rec,minBattles,clock());authStreak=0;serviceStreak=0;
          const kRaw=body?.data?.battles?.['1000'];
          if(useBattles&&!kShown){kShown=true;log('Tomato.gg 1000-Gefechte-Daten: '+(kRaw?'vorhanden':'fehlen (Schlüssel: '+Object.keys(body?.data?.battles||{}).join(',')+')'));}
          applyK(p,kRaw?parseRecent(kRaw,ids):null,minBattles);
          // WN8 im Zeitraum (alle Stufen, von tomato berechnet)
          const per=o=>n(o?.overall?.battles)>=minBattles?n(o?.overall?.wn8):null;
          p.rwn8=per(body?.data?.days?.['30']);p.kwn8=p.ksrc==='tomato.gg'&&kRaw?per(kRaw):null;}
        else reason='invalid-response';
      }else if(status===404){
        authStreak=0;serviceStreak=0;
        p.tomato.misses=(p.tomato.misses||0)+1;
        if(p.tomato.misses>=2)p.tomato={status:'missing'};
        else{p.tomato.nextAt=clock()+120000;reason='not-found-retry'}
      }else if(status===403||status===401){
        const raw=(await response.text().catch(()=>'' )).slice(0,500);
        // Respect denied/private profiles; never request another privileged endpoint or key.
        if(status===403&&/private|profile access|access denied|forbidden profile/i.test(raw)&&!/invalid.*key|api.key/i.test(raw)){
          p.tomato={status:'denied'};authStreak=0;serviceStreak=0;
        }else{
          authStreak++;p.tomato.nextAt=clock()+60000;globalNotBefore=clock()+Math.max(60000,retryAfter(response.headers?.get('Retry-After'),clock()));
          reason='authorization';
          if(authStreak>=3){log('Tomato.gg verweigert den API-Zugriff (401/403); offene Abfragen werden gesichert und später erneut versucht.');return finish('authorization')}
        }
      }else if(status===429){
        authStreak=0;serviceStreak=0;reason='rate-limit';
        globalNotBefore=clock()+retryAfter(response.headers?.get('Retry-After'),clock());
        p.tomato.nextAt=globalNotBefore;
      }else if(status===400&&useBattles){
        // Parameter für die letzten 1000 Gefechte wird nicht angenommen -> ohne weitermachen
        useBattles=false;p.tomato.tries--;state.requests--;log('Tomato.gg nimmt battles=1000 nicht an, weiter nur mit 30 Tagen.');continue;
      }else if(status===400){
        // Fixed URL/parameter rejected: do not hammer the service.
        log('Tomato.gg lehnt die Anfrageparameter ab (400).');
        return finish('request-rejected');
      }else reason='upstream';
    }catch{reason='network'}
    if(['upstream','network','invalid-response'].includes(reason)){
      authStreak=0;serviceStreak++;
      const backoff=Math.min(300000,30000*2**Math.min(4,serviceStreak-1));
      globalNotBefore=clock()+Math.min(backoff,60000);
      // Isolated failures are retried after other players; prolonged outages resume in a later run.
      p.tomato.nextAt=clock()+((p.tomato.tries%5===0)?4*3600000:backoff);
    }
    if(reason&&p.tomato.status==='pending'){p.tomato.lastReason=reason;if(handled%30===0)log('Tomato.gg: '+reason+'; offene Spieler bleiben in der Warteschlange.')}
    handled++;
    if(handled%15===0||clock()-lastSaved>=20000){save(state);lastSaved=clock();}
    const c=summary(state);progress(c.total-c.pending,c.total,c);
  }
}
