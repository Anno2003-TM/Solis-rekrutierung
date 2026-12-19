'use strict';
// Executed once in the official WG search page. Deliberately uses the visible form, not private endpoints.
async function submitSingleInvite(task,verifyOnly=false) {
  const result=(state,message)=>({state,message});
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const visible=e=>!!e && e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none';
  const text=e=>norm(e?.innerText||e?.textContent);
  const all=(root,sel)=>Array.from(root.querySelectorAll(sel)).filter(visible);
  const hash=()=>new URLSearchParams(location.hash.slice(1));
  const matchesLocation=()=>location.origin==='https://eu.wargaming.net' && location.pathname==='/clans/wot/search/' && hash().get('account_id')===task.account && hash().get('search')===task.name;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const until=async(fn,ms)=>{const end=Date.now()+ms;do{const x=fn();if(x)return x;await sleep(150)}while(Date.now()<end);return null;};
  const buttons=()=>all(document,'button,input[type="submit"],[role="button"]').filter(e=>/^(Einladung senden|Send Invite)$/i.test(text(e)||e.value||''));
  const hasCandidate=()=>all(document,'a[href]').some(a=>{try{const u=new URL(a.href);return u.hostname==='worldoftanks.eu'&&u.pathname===`/community/accounts/${task.account}-${task.name}/`&&/^(Profil des Spielers|Player profile)$/i.test(text(a));}catch{return false;}});
  // The official authenticated sidebar identifies the recruiter's clan. Its tag is
  // hidden at narrower browser widths; the exact clan link remains present.
  const hasSolx=()=>all(document,'#js-sidebar a[href]').some(a=>{try{const u=new URL(a.href);return u.origin==='https://eu.wargaming.net'&&u.pathname==='/clans/wot/500163536/';}catch{return false;}});
  const clanless=()=>/Der Spieler ist in keinem Clan\.|The player is not in a clan\./i.test(text(document.body));
  const alreadyPending=()=>/(?:bereits (?:eingeladen|eine Einladung)|Einladung (?:ist )?ausstehend|already (?:been )?(?:invited|sent)|pending invitation)/i.test(text(document.body));
  // WG renders a persistent receipt in the exact player's invitation section, rather
  // than a generic "Einladung gesendet" toast. See the confirmed Ezreal_wick invite.
  function inviteReceipt(requireText){
    if(!matchesLocation()||!hasCandidate()||!hasSolx())return false;
    const links=all(document,'a[href]').filter(a=>{try{const u=new URL(a.href);return u.origin==='https://eu.wargaming.net'&&u.pathname==='/clans/wot/500163536/players/'&&/(?:^|&)expanded_player=\d+(?:&|$)/.test(u.hash.slice(1));}catch{return false;}});
    for(const a of links)for(let root=a.parentElement;root&&root!==document.body;root=root.parentElement){
      const s=text(root);
      if(!/(?:Claneinladung|Clan invitation)/i.test(s)||!/(?:Eingeladen von|Invited by)/i.test(s)||!/(?:Die Einladung läuft am .+? ab\.|The invitation expires (?:on |at )?)/i.test(s))continue;
      // A receipt predating our click must stop another send; after our click the
      // receipt must also contain the exact prepared message and no send button.
      if(requireText&&(!s.includes(norm(task.text))||all(root,'button,input[type="submit"],[role="button"]').some(e=>/^(Einladung senden|Send Invite)$/i.test(text(e)||e.value||''))))continue;
      return true;
    }
    return false;
  }
  function form(){
    if(!matchesLocation()||!hasCandidate()||!hasSolx()||!clanless())return null;
    const bs=buttons();if(bs.length!==1)return null;
    const b=bs[0];if(b.disabled||b.getAttribute('aria-disabled')==='true')return null;
    for(let root=b.parentElement;root && root!==document.body;root=root.parentElement){
      if(!/Claneinladung|Clan invite|Clan invitation/i.test(text(root)))continue;
      const fields=all(root,'textarea').filter(e=>!e.disabled&&!e.readOnly);
      if(fields.length!==1)return null;
      return {b,field:fields[0]};
    }
    return null;
  }
  const success=()=>{
    if(inviteReceipt(true))return true;
    const s=text(document.body);
    // Positive acknowledgement only. Disappearing buttons, timeouts and generic HTTP navigation are NOT success.
    if(/Einladung konnte nicht|Einladung (?:wurde )?nicht gesendet|keine Einladung gesendet|fehlgeschlagen|not sent/i.test(s)||alreadyPending())return false;
    return /(?:Einladung (?:wurde )?(?:erfolgreich )?(?:gesendet|versendet)[.!]?|Invitation (?:has been )?(?:successfully )?sent[.!]?)/i.test(s)||all(document,'button,a,[role="button"]').some(e=>/^(Einladung zurückziehen|Einladung widerrufen|Withdraw invitation|Revoke invitation)$/i.test(text(e)));
  };
  let clicked=false;
  try{
    if(!matchesLocation())return result('blocked','WG-Seite stimmt nicht mit dem Zielspieler überein.');
    // Used only after a single click with an uncertain result. This path cannot send.
    if(verifyOnly){
      const confirmed=await until(()=>inviteReceipt(true),6500);
      return confirmed?result('sent','WG bestätigt die Einladung im Spielerprofil.'):result('unknown','Keine eindeutige Bestätigung im WG-Portal. Bitte prüfen; keine Wiederholung.');
    }
    const f=await until(()=>inviteReceipt(false)?{already:true}:form(),11000);
    if(!f)return result('blocked','WG-Formular nicht eindeutig verfügbar. Prüfe Login, Clanmitgliedschaft, Einladungsberechtigung und Spielerstatus.');
    if(f.already||success()||alreadyPending())return result('blocked','Eine Einladung ist bereits im Portal vorhanden. Keine weitere gesendet.');
    if(f.field.value.trim())return result('blocked','Im WG-Formular steht bereits Text. Keine Einladung gesendet.');
    if(f.field.maxLength>0&&task.text.length>f.field.maxLength)return result('blocked','Der Einladungstext überschreitet das WG-Limit.');
    const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;
    setter.call(f.field,task.text);
    f.field.dispatchEvent(new Event('input',{bubbles:true}));
    f.field.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(250);
    const verified=form();
    if(!verified || verified.field!==f.field || verified.b!==f.b || verified.field.value!==task.text || success() || alreadyPending() || inviteReceipt(false))return result('blocked','Das ausgefüllte WG-Formular konnte nicht eindeutig verifiziert werden.');
    clicked=true;
    verified.b.click(); // exactly once; never retry a click
    const confirmed=await until(()=>matchesLocation()&&hasCandidate()&&success(),6500);
    return confirmed?result('sent','WG hat den Versand bestätigt.'):result('unknown','Versand ausgelöst, aber WG hat ihn nicht eindeutig bestätigt. Bitte im Clanportal prüfen; keine Wiederholung.');
  }catch{return clicked?result('unknown','Versandstatus unbekannt. Bitte im Clanportal prüfen.'):result('blocked','Formularprüfung fehlgeschlagen. Keine Einladung gesendet.');}
}
if(typeof module==='object')module.exports=submitSingleInvite;
