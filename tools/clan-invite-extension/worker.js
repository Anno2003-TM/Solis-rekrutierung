'use strict';
importScripts('portal.js','status.js');
let inFlight=false;
let statusInFlight=false,lastStatusRead=0;
const STATUS_URL='https://eu.wargaming.net/clans/wot/recruit_members/?language=de';
function statusOrigin(sender){try{const u=new URL(sender.url);return sender.frameId===0&&!!sender.tab?.id&&u.origin==='https://anno2003-tm.github.io'&&u.pathname.startsWith('/Solis-rekrutierung/');}catch{return false;}}
function statusTasks(m,sender){
  if(m?.type!=='SOLX_INVITE_STATUS'||!statusOrigin(sender)||!Array.isArray(m.tasks)||m.tasks.length>400)return null;
  const rows=[];const ids=new Set();
  for(const t of m.tasks){const account=String(t?.account||''),name=String(t?.name||'');if(!/^[1-9]\d{0,9}$/.test(account)||Number(account)>2147483647||!/^[A-Za-z0-9_-]{2,24}$/.test(name)||ids.has(account))continue;ids.add(account);rows.push({account,name});}
  return rows;
}
async function executeStatus(tasks){
  if(!tasks.length)return {state:'ok',records:[],attempted:[],message:'Keine Kandidaten zu prüfen.'};
  let tab;
  try{
    tab=await chrome.tabs.create({url:STATUS_URL,active:false});await loaded(tab.id);
    const r=await chrome.scripting.executeScript({target:{tabId:tab.id,frameIds:[0]},func:readInviteStatus,args:[tasks]});
    return r?.[0]?.result||{state:'blocked',message:'Keine eindeutige Rückmeldung vom WG-Portal.'};
  }catch{return {state:'blocked',message:'WG-Status nicht lesbar. Keine Statusänderung.'};}
  finally{if(tab)try{const t=await chrome.tabs.get(tab.id),u=new URL(t.url);if(!t.active&&u.origin==='https://eu.wargaming.net'&&u.pathname==='/clans/wot/recruit_members/')await chrome.tabs.remove(tab.id);}catch{}}
}
function validated(m,sender){
  if(m?.type!=='SOLX_SINGLE_INVITE'||sender.frameId!==0||!sender.tab?.id)return null;
  try{const u=new URL(sender.url);if(u.origin!=='https://anno2003-tm.github.io'||!u.pathname.startsWith('/Solis-rekrutierung/'))return null;}catch{return null;}
  const account=String(m.account||''),name=String(m.name||''),text=String(m.text||'').trim();
  if(!/^[1-9]\d{0,9}$/.test(account)||Number(account)>2147483647||!/^[A-Za-z0-9_-]{2,24}$/.test(name)||!text||text.length>500||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(text))return null;
  return {account,name,text};
}
function targetUrl(task){return 'https://eu.wargaming.net/clans/wot/search/?language=de#wgsearch&type=accounts&search='+encodeURIComponent(task.name)+'&account_id='+encodeURIComponent(task.account)+'&limit=10';}
function isTargetPage(url,task){try{const u=new URL(url),q=new URLSearchParams(u.hash.slice(1));return u.origin==='https://eu.wargaming.net'&&u.pathname==='/clans/wot/search/'&&q.get('account_id')===task.account&&q.get('search')===task.name;}catch{return false;}}
async function loaded(tabId){
  const until=Date.now()+13000;
  while(Date.now()<until){const tab=await chrome.tabs.get(tabId);if(tab.status==='complete')return;await new Promise(r=>setTimeout(r,150));}
  throw new Error('WG-Seite nicht geladen');
}
async function execute(task,sourceTabId){
  let injected=false;
  try{
    // Keep the officer on SOLX. The ordinary WG form is rendered in a separate
    // inactive tab; no pointer movement or simulated physical mouse input is used.
    const tab=await chrome.tabs.create({url:targetUrl(task),active:false});
    await loaded(tab.id);
    injected=true;
    const r=await chrome.scripting.executeScript({target:{tabId:tab.id,frameIds:[0]},func:submitSingleInvite,args:[task]});
    let result=r?.[0]?.result;
    if(result?.state==='unknown'){
      // The form may not update in place. Reload the SAME player once, and only
      // inspect the persisted receipt. This does not execute another submit.
      try{const current=await chrome.tabs.get(tab.id);if(isTargetPage(current.url,task)){
        await chrome.tabs.reload(tab.id);
        await loaded(tab.id);
        const checked=await chrome.scripting.executeScript({target:{tabId:tab.id,frameIds:[0]},func:submitSingleInvite,args:[task,true]});
        if(checked?.[0]?.result?.state==='sent')result=checked[0].result;
      }}catch{}
    }
    if(result?.state==='sent'){
      // Only close our own, newly opened WG tab after an acknowledgement. On an uncertain
      // result leave it open so the officer can inspect it. Never touch other WG tabs.
      try{const current=await chrome.tabs.get(tab.id);if(isTargetPage(current.url,task)){if(current.active)await chrome.tabs.update(sourceTabId,{active:true});await chrome.tabs.remove(tab.id);}}catch{}
    }
    return result&&['sent','blocked','unknown'].includes(result.state)?result:{state:'unknown',message:'WG hat den Versandstatus nicht bestätigt.'};
  }catch{return injected?{state:'unknown',message:'Versandstatus unbekannt. Bitte im WG-Portal prüfen.'}:{state:'blocked',message:'WG-Seite konnte nicht geöffnet werden. Keine Einladung gesendet.'};}
}
chrome.runtime.onMessage.addListener((m,sender,respond)=>{
  if(m?.type==='SOLX_INVITE_STATUS'){
    const tasks=statusTasks(m,sender);
    if(!tasks){respond({state:'blocked',message:'Ungültige Herkunft oder Statusabfrage.'});return false;}
    if(inFlight||statusInFlight||Date.now()-lastStatusRead<30000){respond({state:'blocked',message:'Bitte kurz warten; Statusabgleich bereits aktiv oder Einladung läuft.'});return false;}
    statusInFlight=true;lastStatusRead=Date.now();executeStatus(tasks).then(respond).finally(()=>{statusInFlight=false;});return true;
  }
  const task=validated(m,sender);
  if(!task){respond({state:'blocked',message:'Ungültige Einladung oder Herkunft.'});return false;}
  if(inFlight){respond({state:'blocked',message:'Es läuft bereits eine Einladung.'});return false;}
  inFlight=true;
  execute(task,sender.tab.id).then(respond).finally(()=>{inFlight=false;});
  return true;
});
