/* SOLX shared recruiting criteria. The server independently validates the same ranges. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.SOLXRequirements=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const DEFAULTS=Object.freeze({dpg:2500,t10b:50,wr:0,days:7,noclan:'1',inact:50,lang:'de',b30:100,rbmin:0});
  const LIMITS=Object.freeze({dpg:[0,15000,1],t10b:[0,100000,1],wr:[0,100,0],days:[1,60,1],inact:[0,100,0],b30:[0,10000,1],rbmin:[0,10000,1]});
  function validate(v){
    if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==Object.keys(DEFAULTS).length)return null;
    const out={};
    for(const [k,[min,max,integer]] of Object.entries(LIMITS)){
      const n=v[k];if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))return null;out[k]=n;
    }
    if(!['0','1'].includes(v.noclan)||!['','de'].includes(v.lang))return null;
    return {...out,noclan:v.noclan,lang:v.lang};
  }
  function parseRow(row){
    const values=validate(row?.values);
    if(!values||!Number.isSafeInteger(row?.revision)||row.revision<1||!Number.isFinite(Date.parse(row.updated_at)))return null;
    return {values,revision:row.revision,updated_at:row.updated_at,updated_by:typeof row.updated_by==='string'?row.updated_by:null};
  }
  function same(a,b){return Object.keys(DEFAULTS).every(k=>a?.[k]===b?.[k])}
  function view(values,minRecent){return {...values,rbmin:Math.max(values.rbmin,Math.max(0,Math.floor(Number(minRecent)||0)))}}
  // The Scout keeps its existing operational prefilters. Looser shared bounds
  // widen collection; stricter clan targets only narrow the website immediately.
  function collectionBounds(v){
    if(!v||!['dpg','t10b','days','inact'].every(k=>typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=LIMITS[k][0]&&v[k]<=LIMITS[k][1]))return null;
    if(!Number.isInteger(v.dpg)||!Number.isInteger(v.t10b)||!Number.isInteger(v.days))return null;
    return {minMetaDpg:Math.min(2500,v.dpg),minMetaBattles:Math.max(1,Math.min(30,v.t10b)),inactivePct:Math.max(70,v.inact),candidateActiveDays:Math.max(14,v.days),poachT10Dpg:Math.min(2500,v.dpg),poachT10Battles:Math.max(1,Math.min(50,v.t10b)),poachActiveDays:Math.max(7,v.days)};
  }
  function covers(criteria,values){
    const desired=collectionBounds(values);if(!desired||!criteria)return false;
    return ['minMetaDpg','minMetaBattles','poachT10Dpg','poachT10Battles'].every(k=>Number(criteria[k])<=desired[k])&&
      ['inactivePct','poachActiveDays'].every(k=>Number(criteria[k])>=desired[k])&&Number(criteria.candidateActiveDays??criteria.activeDays)>=desired.candidateActiveDays;
  }
  return {DEFAULTS,LIMITS,validate,parseRow,same,view,collectionBounds,covers};
});
