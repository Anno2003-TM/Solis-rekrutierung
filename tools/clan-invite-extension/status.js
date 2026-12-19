'use strict';
// Read-only WG recruitment list. This function can only expand rows, select
// the invitation tab/filter and turn list pages. It never submits any form.
async function readInviteStatus(tasks){
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const text=e=>norm(e?.innerText||e?.textContent);
  const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
  const all=(root,sel)=>[...root.querySelectorAll(sel)].filter(visible);
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const deadline=Date.now()+42000;
  const wait=async(fn,ms=3500)=>{const end=Math.min(deadline,Date.now()+ms);do{const v=fn();if(v)return v;await sleep(175)}while(Date.now()<end);return null;};
  const portal=()=>location.origin==='https://eu.wargaming.net'&&location.pathname==='/clans/wot/recruit_members/';
  const isClanLink=(a,path)=>{try{const u=new URL(a.href);return u.origin==='https://eu.wargaming.net'&&u.pathname===path;}catch{return false;}};
  const authenticated=()=>portal()&&all(document,'#js-topmenu a[href]').some(a=>isClanLink(a,'/clans/wot/500163536/'));
  const inviteTab=()=>all(document,'ul.tabs-group > li').find(e=>/^Claneinladungen(?:\s*\(\d+\))?$/i.test(text(e)));
  const allFilter=()=>all(document,'ul.strips > li').find(e=>/^Alle Einladungen(?:\s*\(\d+\))?$/i.test(text(e)));
  const widget=()=>all(document,'.widget_description.js-description').find(e=>text(e)==='Claneinladungen der letzten 28 Tage werden gezeigt.')?.closest('.widget');
  const rowList=w=>all(w,'.tbl-requests_body.js-table-body > .js-entry-row[data-id]');
  const nameOf=row=>{const e=row.querySelector('.player_name .js-truncate-name');return norm(e?.getAttribute('data-tooltip-content')||text(e));};
  const signature=w=>rowList(w).map(e=>e.getAttribute('data-id')).join(',');
  const calendar=(d,t)=>{const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d);if(!m||!/^\d{2}:\d{2}$/.test(t))return null;return `${m[3]}-${m[2]}-${m[1]}T${t}`;};
  function receipt(row,task){
    if(!authenticated()||!row.classList.contains('tbl-requests_tr__state-active'))return null;
    const root=row.nextElementSibling;if(!visible(root)||!text(root).includes('Claneinladung'))return null;
    const a=all(root,'a[href]').find(e=>{try{const u=new URL(e.href);return u.hostname==='worldoftanks.eu'&&u.pathname===`/community/accounts/${task.account}-${task.name}/`&&text(e)==='Profil des Spielers';}catch{return false;}});
    if(!a)return null;
    const officer=all(root,'a[href]').find(e=>{try{const u=new URL(e.href);return isClanLink(e,'/clans/wot/500163536/players/')&&/(?:^|&)expanded_player=\d+(?:&|$)/.test(u.hash.slice(1));}catch{return false;}});
    if(!officer||!/^[A-Za-z0-9_-]{2,24}$/.test(text(officer)))return null;
    let s='';
    for(let p=officer.parentElement;p&&root.contains(p);p=p.parentElement){const t=text(p);if(!t.includes('Eingeladen von'))continue;if(/Die Einladung läuft am|dem Clan beigetreten\.|Die Einladung (?:ist|wurde)|Der Spieler hat die Einladung/.test(t)){s=t;break;}}
    if(!s)return null;
    const issued=/Eingeladen von\s+.+?\s+am\s+(\d{2}\.\d{2}\.\d{4})\s+um\s+(\d{2}:\d{2})/.exec(s);
    const expires=/Die Einladung läuft am\s+(\d{2}\.\d{2}\.\d{4})\s+um\s+(\d{2}:\d{2})\s+ab\./.exec(s);
    if(!issued)return null;
    let state=null,expiry=null;
    if(/Der Spieler ist am \d{2}\.\d{2}\.\d{4} um \d{2}:\d{2} dem Clan beigetreten\./.test(s))state='accepted';
    else if(expires){state='pending';expiry=calendar(expires[1],expires[2]);}
    else if(/Die Einladung ist (?:am \d{2}\.\d{2}\.\d{4} um \d{2}:\d{2} )?abgelaufen\./.test(s))state='expired';
    else if(/Der Spieler hat die Einladung (?:am \d{2}\.\d{2}\.\d{4} um \d{2}:\d{2} )?abgelehnt\./.test(s)||/Die Einladung wurde abgelehnt\./.test(s))state='declined';
    else if(/Die Einladung wurde zurückgezogen\./.test(s))state='withdrawn';
    if(!state)return null;
    return {account:task.account,name:task.name,invitationId:row.getAttribute('data-id'),state,inviter:text(officer),invitedAt:calendar(issued[1],issued[2]),expiry,checkedAt:Date.now()};
  }
  const records=[],attempted=[],visited=new Set();let inspected=0,pages=0,partial=false;
  const output=(state,message)=>({state,message,records,attempted,inspected,pages,partial});
  try{
    if(!await wait(authenticated,9000))return output('blocked','WG-Anmeldung oder SOLX-Berechtigung nicht bestätigt.');
    const tab=await wait(inviteTab);if(!tab)return output('blocked','WG-Einladungsübersicht nicht erkannt.');
    if(!allFilter()){(tab.querySelector('a,button')||tab).click();}
    const filter=await wait(allFilter);if(!filter)return output('blocked','WG-Einladungsfilter nicht erkannt.');
    if(!widget()){(filter.querySelector('a,button')||filter).click();}
    let w=await wait(widget);if(!w)return output('blocked','WG-Einladungsansicht nicht eindeutig erkannt.');
    const targets=new Map();for(const t of tasks){const k=t.name.toLowerCase();if(targets.has(k))targets.set(k,null);else targets.set(k,t);}
    // At most eight profile reads and six pages per pass; no repeated action on
    // a failed page. A later pass picks other candidates using their check times.
    for(let page=1;page<=6&&Date.now()<deadline;page++){
      w=widget();if(!w||!authenticated()){partial=true;break;}
      const current=await wait(()=>rowList(w).length?rowList(w):null,4000);
      if(!current){if(/keine (?:Claneinladungen|Einladungen)/i.test(text(w)))break;partial=true;break;}
      pages++;
      for(const row of current){
        const key=row.getAttribute('data-id'),target=targets.get(nameOf(row).toLowerCase());
        if(!target||visited.has(key))continue;
        if(inspected>=8||Date.now()>deadline-3000){partial=true;break;}
        visited.add(key);attempted.push(target.account);inspected++;
        // The only row click is the observed WG list expansion element.
        if(!row.classList.contains('tbl-requests_tr__state-active'))row.click();
        const r=await wait(()=>receipt(row,target),3200);if(r)records.push(r);
        else partial=true;
      }
      if(inspected>=8||Date.now()>deadline-3000){partial=true;break;}
      const pg=all(w,'.js-paging-widget a[href]').find(a=>text(a)===String(page+1));
      if(!pg)break;
      const before=signature(w);pg.click();
      if(!await wait(()=>{const n=widget();return n&&signature(n)&&signature(n)!==before},4500)){partial=true;break;}
      if(page===6)partial=true;
    }
    return output('ok',partial?'Teilabgleich: nur eindeutig bestätigte Zustände übernommen.':'WG-Einladungen gelesen.');
  }catch{return output(records.length?'ok':'blocked','WG-Ansicht konnte nicht sicher gelesen werden. Keine unbestätigten Zustände übernommen.');}
}
if(typeof module==='object')module.exports=readInviteStatus;
