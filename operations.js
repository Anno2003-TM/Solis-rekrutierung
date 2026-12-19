/* SOLX optional diagnostics. Pure calculations: no network or data writes. */
(() => {
  'use strict';
  const MARK='WG-Claneinladung bestätigt', DAY=86400000;
  const STATES=['pending','accepted','expired','declined','withdrawn'];
  const NAMES=/^[A-Za-z0-9_-]{2,24}$/;
  const ACCOUNT=/^[1-9]\d{0,9}$/;
  const DATE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
  const number=v=>typeof v==='number'&&Number.isFinite(v);
  const validDate=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
  const hasMarker=c=>typeof c?.note==='string'&&c.note.includes(MARK);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
  const id=c=>String(c?.id??'');
  function normalizeReceipt(r,candidate,now=Date.now()){
    if(!r||!candidate||!ACCOUNT.test(String(r.account))||Number(r.account)>2147483647||String(r.account)!==id(candidate)||!NAMES.test(r.name||'')||String(candidate.name).toLowerCase()!==r.name.toLowerCase()||!STATES.includes(r.state)||!NAMES.test(r.inviter||'')||!/^\d{1,15}$/.test(String(r.invitationId))||!DATE.test(r.invitedAt||'')||!validDate(r.invitedAt)||!number(r.checkedAt)||r.checkedAt>now+60000||r.checkedAt<now-60*DAY)return null;
    return {account:String(r.account),name:r.name,invitationId:String(r.invitationId),state:r.state,inviter:r.inviter,invitedAt:r.invitedAt,expiry:DATE.test(r.expiry||'')&&validDate(r.expiry)?r.expiry:null,checkedAt:r.checkedAt};
  }
  function mergeReceipt(previous,next){
    if(!previous)return next;
    // The portal can retain several invitations for a player. Prefer the actual
    // latest invitation, never a later observation of an older invitation.
    if(next.invitedAt!==previous.invitedAt)return next.invitedAt>previous.invitedAt?next:previous;
    if(next.invitationId!==previous.invitationId)return Number(next.invitationId)>Number(previous.invitationId)?next:previous;
    return next.checkedAt>=previous.checkedAt?next:previous;
  }
  function inviteView(c,records,member=false,now=Date.now()){
    const raw=own(records,id(c))?records[id(c)]:null;
    const r=normalizeReceipt(raw,c,now),marked=hasMarker(c),known=marked||!!r;
    if(!known)return {known:false,state:'none',label:''};
    // Current membership is authoritative for the candidate's existing joined
    // status, but not proof that a particular invitation was accepted.
    if(member&&(!r||r.state==='pending'))return {known:true,state:'unknown',label:'Bei SOLX · WG-Einladung unklar',receipt:r};
    if(!r)return {known:true,state:'unknown',label:'Versand bestätigt · Abgleich offen'};
    const label={pending:'Ausstehend',accepted:'Angenommen',expired:'Abgelaufen',declined:'Abgelehnt',withdrawn:'Zurückgezogen'}[r.state];
    const stale=r.state==='pending'&&now-r.checkedAt>45*60000;
    return {known:true,state:r.state,label:stale?'Zuletzt ausstehend':label,receipt:r,stale,confirmed:!stale};
  }
  function groupInvitations(candidates,records,isMember=()=>false,now=Date.now()){
    const groups=new Map();
    for(const c of candidates||[]){
      const v=inviteView(c,records,isMember(c),now);
      if(!c.contacted_by&&!v.known)continue;
      // SOLX ownership is authoritative for the site, WG inviter is shown separately.
      const name=c.contacted_by||v.receipt?.inviter||'Ohne Zuordnung',key=name.toLowerCase();
      const a=groups.get(key)||{name,total:0,open:0,joined:0,invites:0,pending:0,accepted:0,expired:0,unknown:0,declined:0};
      if(c.contacted_by){a.total++;if(['Angeschrieben','Im Gespräch','Probezeit'].includes(c.status))a.open++;if(c.status==='Aufgenommen')a.joined++;}
      if(v.known){a.invites++;if(v.state==='pending'&&!v.stale)a.pending++;else if(v.state==='accepted')a.accepted++;else if(v.state==='expired')a.expired++;else if(v.state==='declined'||v.state==='withdrawn')a.declined++;else a.unknown++;}
      groups.set(key,a);
    }
    const keys=['total','open','joined','invites','pending','accepted','expired','unknown','declined'];
    const rows=[...groups.values()].sort((a,b)=>b.joined-a.joined||b.total-a.total||a.name.localeCompare(b.name));
    const team=Object.fromEntries(keys.map(k=>[k,rows.reduce((s,r)=>s+r[k],0)]));team.name='Team gesamt';
    return [team,...rows];
  }
  function auditScout(scout,now=Date.now()){
    const rows=Array.isArray(scout?.candidates)?scout.candidates:[];
    const counts={duplicate:0,invalid:0,missing:0,stale:0,uncertain:0,small:0,outlier:0};
    const examples={duplicate:[],invalid:[],missing:[],stale:[],uncertain:[],small:[],outlier:[]},seen=new Set();
    function note(key,p){counts[key]++;if(examples[key].length<4)examples[key].push(String(p?.name||p?.id||'Unbekannt').slice(0,24));}
    for(const p of rows){
      if(!p||typeof p!=='object'){note('invalid',p);continue;}
      let broken=!ACCOUNT.test(id(p))||Number(p.id)>2147483647||!NAMES.test(p.name||'');
      if(seen.has(id(p)))note('duplicate',p);else seen.add(id(p));
      for(const field of ['mdpg','rdpg','kdpg','rb','mb','kb','battles','rdays'])if(p[field]!=null&&(!number(p[field])||p[field]<0))broken=true;
      for(const field of ['wr','mwr','rwr','kwr'])if(p[field]!=null&&(!number(p[field])||p[field]<0||p[field]>100))broken=true;
      if(number(p.rdpg)&&number(p.rb)&&p.rb===0&&p.rdpg>0)broken=true;
      if(number(p.rtrend)&&number(p.rprevious)&&number(p.rdpg)&&Math.abs(p.rdpg-p.rprevious-p.rtrend)>1)broken=true;
      if(broken)note('invalid',p);
      if(!number(p.rdpg)||p.rdpg<0){note('missing',p);continue;}
      const at=validDate(p.recent_at)?Date.parse(p.recent_at):NaN;
      if(Number.isFinite(at)&&now-at>7*DAY)note('stale',p);
      if(!Number.isFinite(at)||at>now+DAY||p.recent_at_estimated||!['tomato.gg','eigene Messung'].includes(p.rsrc)||p.recent_scope!=='all-tier10-v1'||!number(p.rb)||!number(p.rdays)||p.rdays<=0)note('uncertain',p);
      if(number(p.rb)&&p.rb<50||number(p.rdays)&&p.rdays<7)note('small',p);
      // A heuristic review flag, not a rejection threshold.
      if(p.rdpg>10000||number(p.mdpg)&&p.mdpg>10000||number(p.kdpg)&&p.kdpg>10000)note('outlier',p);
    }
    return {total:rows.length,counts,examples,missingData:!!scout?.missing};
  }
  function scheduleAudit(scout){
    const run=()=>{try{
      const el=document.getElementById('ops-quality-summary'),detail=document.getElementById('ops-quality-details');if(!el||!detail)return;
      const a=auditScout(scout);if(a.missingData){el.textContent='Zusatzprüfung: kein Scout-Datenstand verfügbar.';detail.replaceChildren();return;}
      const labels={duplicate:'Doppelte Spieler-ID',invalid:'Unplausible oder widersprüchliche Daten',missing:'Keine Recent-Werte',stale:'Recent älter als 7 Tage',uncertain:'Quelle, Messdatum oder Zeitraum unklar',small:'Kleine Stichprobe',outlier:'DPG-Ausreißer über 10.000'};
      el.textContent='Zusatzprüfung · '+a.total.toLocaleString('de-DE')+' Spieler · '+(a.counts.duplicate+a.counts.invalid?'Daten zur Kontrolle markiert':'Keine Strukturfehler erkannt');
      detail.replaceChildren();
      for(const [key,label] of Object.entries(labels)){const line=document.createElement('li');line.textContent=label+': '+a.counts[key].toLocaleString('de-DE')+(a.examples[key].length?' · z. B. '+a.examples[key].join(', '):'');detail.append(line);}
    }catch{/* Diagnostics must never interfere with the published Scout. */}};
    if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:4000});else setTimeout(run,0);
  }
  const api={normalizeReceipt,mergeReceipt,inviteView,groupInvitations,auditScout,scheduleAudit};
  globalThis.SOLXOps=Object.freeze(api);
  if(typeof module==='object')module.exports=api;
})();
