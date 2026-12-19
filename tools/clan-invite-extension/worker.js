'use strict';
importScripts('portal.js');
let inFlight=false;
function validated(m,sender){
  if(m?.type!=='SOLX_SINGLE_INVITE'||sender.frameId!==0||!sender.tab?.id)return null;
  try{const u=new URL(sender.url);if(u.origin!=='https://anno2003-tm.github.io'||!u.pathname.startsWith('/Solis-rekrutierung/'))return null;}catch{return null;}
  const account=String(m.account||''),name=String(m.name||''),text=String(m.text||'').trim();
  if(!/^[1-9]\d{0,9}$/.test(account)||Number(account)>2147483647||!/^[A-Za-z0-9_-]{2,24}$/.test(name)||!text||text.length>500||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(text))return null;
  return {account,name,text};
}
function targetUrl(task){return 'https://eu.wargaming.net/clans/wot/search/?language=de#wgsearch&type=accounts&search='+encodeURIComponent(task.name)+'&account_id='+encodeURIComponent(task.account)+'&limit=10';}
async function loaded(tabId){
  const until=Date.now()+13000;
  while(Date.now()<until){const tab=await chrome.tabs.get(tabId);if(tab.status==='complete')return;await new Promise(r=>setTimeout(r,150));}
  throw new Error('WG-Seite nicht geladen');
}
async function execute(task,sourceTabId){
  let injected=false;
  try{
    const tab=await chrome.tabs.create({url:targetUrl(task),active:true});
    await loaded(tab.id);
    injected=true;
    const r=await chrome.scripting.executeScript({target:{tabId:tab.id,frameIds:[0]},func:submitSingleInvite,args:[task]});
    const result=r?.[0]?.result;
    if(result?.state==='sent'){
      // Only close our own, newly opened WG tab after an acknowledgement. On an uncertain
      // result leave it open so the officer can inspect it. Never touch other WG tabs.
      try{const current=await chrome.tabs.get(tab.id);if(current.url===targetUrl(task)){await chrome.tabs.update(sourceTabId,{active:true});await chrome.tabs.remove(tab.id);}}catch{}
    }
    return result&&['sent','blocked','unknown'].includes(result.state)?result:{state:'unknown',message:'WG hat den Versandstatus nicht bestätigt.'};
  }catch{return injected?{state:'unknown',message:'Versandstatus unbekannt. Bitte im WG-Portal prüfen.'}:{state:'blocked',message:'WG-Seite konnte nicht geöffnet werden. Keine Einladung gesendet.'};}
}
chrome.runtime.onMessage.addListener((m,sender,respond)=>{
  const task=validated(m,sender);
  if(!task){respond({state:'blocked',message:'Ungültige Einladung oder Herkunft.'});return false;}
  if(inFlight){respond({state:'blocked',message:'Es läuft bereits eine Einladung.'});return false;}
  inFlight=true;
  execute(task,sender.tab.id).then(respond).finally(()=>{inFlight=false;});
  return true;
});
