'use strict';
(() => {
  const CHANNEL = 'solx-clan-invite-v1';
  const VERSION = chrome.runtime.getManifest().version;
  let permit = null, busy = false;
  const reply = (type, fields={}) => window.postMessage({channel:CHANNEL,type,...fields}, location.origin);
  // Only a real click on a specific candidate may authorize a request. No timer-initiated sends.
  document.addEventListener('click', event => {
    const b = event.target instanceof Element && event.target.closest('button[data-clan-invite]');
    if (!event.isTrusted || !b || b.disabled || busy) return;
    permit = {id:b.dataset.clanInvite, at:Date.now()};
  }, true);
  window.addEventListener('message', async event => {
    const m=event.data;
    if(event.source!==window || event.origin!==location.origin || m?.channel!==CHANNEL) return;
    if(m.type==='ping'){reply('ready',{version:VERSION});return;}
    // Read-only, bounded status request; never reaches the invitation send path.
    if(m.type==='status-query'){
      const requestId=String(m.requestId||'');if(!/^[a-zA-Z0-9-]{8,80}$/.test(requestId)||!Array.isArray(m.tasks))return;
      if(busy){reply('status-result',{requestId,result:{state:'blocked',message:'Eine Einladung läuft gerade.'}});return;}
      try{const result=await chrome.runtime.sendMessage({type:'SOLX_INVITE_STATUS',tasks:m.tasks});reply('status-result',{requestId,result});}
      catch{reply('status-result',{requestId,result:{state:'blocked',message:'WG-Statusabgleich nicht erreichbar.'}});}
      return;
    }
    if(m.type!=='send')return;
    const id=String(m.account), requestId=String(m.requestId||'');
    if(busy || !permit || permit.id!==id || Date.now()-permit.at>30000 || !/^[a-zA-Z0-9-]{8,80}$/.test(requestId)){
      reply('result',{requestId,result:{state:'blocked',message:'Kein gültiger Einzelklick oder eine Einladung läuft bereits.'}});return;
    }
    permit=null; busy=true;
    try{
      const result=await chrome.runtime.sendMessage({type:'SOLX_SINGLE_INVITE',account:id,name:m.name,text:m.text});
      reply('result',{requestId,result:result||{state:'unknown',message:'Versandstatus nicht bestätigt. Bitte im WG-Portal prüfen.'}});
    }catch{reply('result',{requestId,result:{state:'unknown',message:'Verbindung zur Erweiterung unterbrochen. Bitte vor einem neuen Versuch im Clanportal prüfen.'}});}
    finally{busy=false;}
  });
  reply('ready',{version:VERSION});
})();
