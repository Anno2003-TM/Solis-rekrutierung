// Rolling intervals from public, cumulative Wargaming counters. No per-battle data is fabricated.
export const HISTORY_DAYS=365;
const DAILY_DAYS=65;
const DAY=86400000;
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const valid=e=>Array.isArray(e)&&e.slice(0,5).length===5&&e.slice(0,5).every(whole)&&e[3]<=e[1]&&e[1]<=e[4];
const grows=(a,b)=>[1,2,3,4].every(i=>b[i]>=a[i])&&(b[3]-a[3])<=(b[1]-a[1])&&(b[1]-a[1])<=(b[4]-a[4])&&((b[1]>a[1])||b[2]===a[2]);
const observed=e=>Number.isFinite(Date.parse(e[6]))?e[6]:new Date(e[0]*DAY).toISOString();
export function record(history,current){
  // One observation per UTC day; do not turn API failures into zero measurements.
  if(!valid(current))return null;
  const rows=(Array.isArray(history)?history:[]).filter(e=>valid(e)&&e[0]>=current[0]-HISTORY_DAYS&&e[0]<current[0]).sort((a,b)=>a[0]-b[0]);
  // Keep daily points for recent windows and one real weekly point for older data.
  // This reaches ~1,000 battles even for slower players without an unbounded JSON file.
  const older=new Map(),daily=[];for(const e of rows){if(e[0]<current[0]-DAILY_DAYS){const key=Math.floor(e[0]/7);older.set(key,e);}else daily.push(e);}
  return [...older.values(),...daily,current];
}
function sample(a,b){
  const battles=b[1]-a[1],all=b[4]-a[4],damage=b[2]-a[2],wins=b[3]-a[3];
  return {days:b[0]-a[0],battles,all,dp:battles?Math.round(damage/battles):null,wr:battles?+(wins/battles*100).toFixed(2):null,from:observed(a),at:observed(b)};
}
export function ownMeasurements(history,scope,minimum=15){
  const latest=history?.at(-1);if(!valid(latest)||latest[5]!==scope)return null;
  // Only consecutive, internally consistent observations since the last reset/catalog change.
  const series=[latest];
  for(let i=history.length-2;i>=0;i--){
    const e=history[i];if(!valid(e)||e[5]!==scope||e[0]>=series[0][0]||!grows(e,series[0]))break;
    series.unshift(e);
  }
  function windowAt(end,target,tolerance){
    const b=series[end],candidates=series.slice(0,end).filter(a=>Math.abs(b[0]-a[0]-target)<=tolerance&&grows(a,b));
    candidates.sort((a,c)=>Math.abs(b[0]-a[0]-target)-Math.abs(b[0]-c[0]-target)||a[0]-c[0]);
    return candidates.length?sample(candidates[0],b):null;
  }
  const end=series.length-1,windows={};
  for(const [target,tolerance] of [[7,1],[14,2],[30,3]]){const m=windowAt(end,target,tolerance);if(m)windows[target]=m;}
  function byBattles(target){const options=series.slice(0,-1).filter(a=>grows(a,latest)&&Math.abs(latest[4]-a[4]-target)<=target/10).sort((a,b)=>Math.abs(latest[4]-a[4]-target)-Math.abs(latest[4]-b[4]-target)||b[0]-a[0]);return options.length?sample(options[0],latest):null;}
  const hundred=byBattles(100),thousand=byBattles(1000);
  const trend=[];for(let i=Math.max(1,end-13);i<=end;i++){
    const m=windowAt(i,7,1);if(m&&m.battles>=minimum&&m.dp!==null)trend.push([series[i][0],m.dp,m.battles,m.days]);
  }
  return {windows,hundred,thousand,trend,days:latest[0]-series[0][0]};
}
export const mature=m=>!!m&&m.days>=27&&m.days<=33&&m.battles>=15&&Number.isFinite(m.dp);
export const nearThousand=m=>!!m&&m.all>=900&&m.all<=1100&&m.battles>=15&&Number.isFinite(m.dp);
export function useOwnRecent(p){
  const m=p.own_recent?.windows?.[30];if(!mature(m))return false;
  Object.assign(p,{rb:m.battles,rdpg:m.dp,rwr:m.wr,rdays:m.days,rsrc:'eigene Messung',recent_at:m.at,recent_at_estimated:false});
  // Actual count if 30-day span, otherwise a clearly labelled projection.
  if(!Number.isFinite(p.b30)||p.b30src!=='tomato.gg'){
    p.b30=Math.round(m.all*30/m.days);p.b30src=m.days===30?'eigene Messung':'eigene Messung (hochgerechnet)';
  }
  return true;
}
export function useOwnThousand(p){
  const m=p.own_recent?.thousand;if(!nearThousand(m))return false;
  Object.assign(p,{kb:m.battles,kdpg:m.dp,kwr:m.wr,ktotal:m.all,ksrc:'eigene Messung',kat:m.at});
  // WN8 from a different interval must not accompany the own DPG as if same sample.
  delete p.kwn8;return true;
}
export function reuseTomato(p,old,now=Date.now()){
  // Keep the published 1000-battle metric available, but refresh external metrics weekly.
  // Own 30-day measurement is mandatory; no API reduction while data is still immature.
  if(!mature(p.own_recent?.windows?.[30])||!old||old.stats_scope!==p.stats_scope)return false;
  const age=now-Date.parse(old.tomato_at);
  if(!Number.isFinite(age)||age<0||age>=7*DAY||!['ok','local'].includes(old.tomato_status))return false;
  const ownK=nearThousand(p.own_recent?.thousand);
  const oldK=old.ksrc==='tomato.gg'&&Number.isFinite(Date.parse(old.kat))&&Number.isFinite(old.kb)&&old.ktotal!=null;
  if(!ownK&&!oldK)return false;
  useOwnRecent(p);
  if(ownK)useOwnThousand(p);else for(const k of ['kb','kdpg','kwr','ktotal','ksrc','kat','kwn8'])if(old[k]!=null)p[k]=old[k];
  if(old.rwn8!=null)p.rwn8=old.rwn8;
  p.tomato_at=old.tomato_at;p.tomato={status:'local'};return true;
}
