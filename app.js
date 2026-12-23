/* SOLX Rekrutierung – Seitenlogik (aus index.html ausgelagert) */
{
/* ==== Konfiguration: hier einmal eintragen ==== */
const CFG={
  appId:'231fdd01df4c4b3118b5fc2603d8a467',   // Wargaming Application-ID (Mobile)
  sbUrl:'https://fexpluhacyhhiypkmadl.supabase.co',   // Supabase Project URL, z. B. https://xyz.supabase.co
  sbKey:'sb_publishable_qzIh5qJZnRf9KlB8FFt2dw_eLJ7avux'    // Supabase anon/public key
};
/* ============================================== */
const recruitment=globalThis.SOLXRecruitment;
const API='https://api.worldoftanks.eu/wot/';
const STATUS=['Neu','Angeschrieben','Im Gespräch','Probezeit','Aufgenommen','Abgelehnt','Kein Interesse','Aussortiert'];
const ACTIVE_STATUS=STATUS.filter(s=>s!=='Probezeit');
const requirements=globalThis.SOLXRequirements;
const DEF=requirements.DEFAULTS;
const SHARED=!!(CFG.sbUrl&&CFG.sbKey);
const T10_SCOPE='all-tier10-v1', LEGACY_SCOPE='old-meta-v1';
const LEGACY_RECRUITMENT_DEFAULTS={
  "Im Clan": [
    "Moin, kurze Frage: ist bei dir im Clan grad noch richtig was los?\nBei SOLX wird jeden Tag gezockt: Bollwerk, Vorstöße, Manöver und einfach Zugfahren. Durchs Bollwerk gibt's regelmäßig Reserven, und im Discord ist eigentlich immer jemand da, mit dem du fahren kannst.\nKein Zwang, keine Mindestzahl an Gefechten, wir sind deutschsprachig und wollen Spaß an guten Runden haben.\nSchau einfach mal unverbindlich rein und fahr ein paar Gefechte mit, dann merkst du selbst ob's passt: https://discord.gg/NCczEGVYXy",
    "Moin, kurze Frage: Hast du Lust, beim Aufbau eines deutschsprachigen Clans dabei zu sein?\nWir bauen SOLX gerade auf. Einige von uns sind mit ihren Main-Accounts noch in anderen Clans und wechseln rüber, sobald wir genug Leute für regelmäßige Vorstöße haben.\nUnser Ziel sind Vorstöße, Bollwerk, Manöver und gemeinsame Züge – ohne Gefechtszwang. Schau gern unverbindlich bei uns rein: https://discord.gg/NCczEGVYXy",
    "Moin, kurze Frage: Hast du Lust, beim Aufbau eines deutschsprachigen Clans dabei zu sein?\nWir bauen SOLX gerade auf und fahren bereits aktiv Bollwerk, damit genug Booster am Start sind. Einige von uns sind mit ihren Main-Accounts noch in anderen Clans und wechseln rüber, sobald wir genug Leute für regelmäßige Vorstöße haben.\nAuch Manöver und Zugfahren gehören dazu – ohne Gefechtszwang. Schau gern unverbindlich rein: https://discord.gg/NCczEGVYXy"
  ],
  "Clanlos": [
    "Moin, hab gesehen du bist grad ohne Clan unterwegs. Schon mal überlegt, wieder irgendwo einzusteigen?\nBei SOLX wird jeden Tag gezockt: Bollwerk, Vorstöße, Manöver und einfach Zugfahren. Durchs Bollwerk gibt's regelmäßig Reserven, die du ohne Clan komplett verpasst, und im Discord ist eigentlich immer jemand da, mit dem du fahren kannst.\nKein Zwang, keine Mindestzahl an Gefechten, wir sind deutschsprachig und wollen Spaß an guten Runden haben.\nSchau einfach mal unverbindlich rein und fahr ein paar Gefechte mit, dann merkst du selbst ob's passt: https://discord.gg/NCczEGVYXy",
    "Moin, hab gesehen du bist grad ohne Clan unterwegs. Schon mal überlegt, wieder irgendwo einzusteigen?\nBei SOLX wird jeden Tag gezockt: Bollwerk, Vorstöße, Manöver und Zugfahren. Es gibt regelmäßig Reserven und im Discord findest du Leute zum Fahren.\nKein Zwang, keine Mindestzahl an Gefechten – wir sind deutschsprachig und wollen Spaß an guten Runden haben.\nSchau unverbindlich rein und fahr ein paar Gefechte mit: https://discord.gg/NCczEGVYXy",
    "Moin, hab gesehen, dass du gerade clanlos bist. Hättest du Lust, SOLX mit aufzubauen?\nWir sind aktuell noch im Aufbau. Einige unserer Main-Accounts sind noch in anderen Clans und wechseln zu SOLX, sobald wir genug Leute für regelmäßige Vorstöße haben.\nWir wollen deutschsprachig Vorstöße, Bollwerk, Manöver und Züge fahren – ohne Gefechtszwang. Komm gern unverbindlich auf unseren Discord: https://discord.gg/NCczEGVYXy",
    "Moin, hab gesehen, dass du gerade clanlos bist. Hättest du Lust, SOLX mit aufzubauen?\nWir sind ein deutschsprachiger Clan im Aufbau und fahren schon aktiv Bollwerk, damit genug Booster am Start sind. Einige unserer Main-Accounts sind noch in anderen Clans und wechseln zu SOLX, sobald wir genug Leute für regelmäßige Vorstöße haben.\nAußerdem wollen wir Manöver und gemeinsame Züge fahren – ohne Gefechtszwang. Schau gern rein: https://discord.gg/NCczEGVYXy"
  ],
  "Nachhacken": [
    "Hey, nochmal kurz wegen SOLX. Das Angebot steht noch: komm einfach mal in den Discord und fahr ne Runde mit, ganz unverbindlich: https://discord.gg/NCczEGVYXy\nWenn nicht auch kein Ding 🙂",
    "Hey, nochmal kurz wegen SOLX. Wir sind noch im Aufbau. Einige von uns sind mit ihren Main-Accounts noch in anderen Clans und wechseln rüber, sobald bei uns regelmäßig Vorstöße möglich sind. Falls du Lust hast, von Anfang an dabei zu sein, schau gern unverbindlich rein: https://discord.gg/NCczEGVYXy\nWenn nicht, auch kein Ding 🙂",
    "Hey, nochmal kurz wegen SOLX. Wir sind noch im Aufbau, fahren aber schon aktiv Bollwerk für die Booster. Einige von uns wechseln mit ihren Main-Accounts zu SOLX, sobald genug Leute für regelmäßige Vorstöße da sind. Wenn du Lust hast, von Anfang an dabei zu sein, komm gern unverbindlich rein: https://discord.gg/NCczEGVYXy\nWenn nicht, auch kein Ding 🙂"
  ]
};
const TPL={
  "Im Clan": "Moin, kurze Frage: Hast du Lust, beim Aufbau eines deutschsprachigen Clans dabei zu sein?\nWir bauen SOLX gerade auf und fahren bereits aktiv Bollwerk, damit genug Booster am Start sind. Als Nächstes wollen wir regelmäßig Vorstöße fahren.\nAuch Manöver und Zugfahren gehören dazu – ohne Gefechtszwang. Schau gern unverbindlich rein: https://discord.gg/NCczEGVYXy",
  "Clanlos": "Moin, hab gesehen, dass du gerade clanlos bist. Hättest du Lust, SOLX mit aufzubauen?\nWir sind ein deutschsprachiger Clan im Aufbau und fahren schon aktiv Bollwerk, damit genug Booster am Start sind. Als Nächstes wollen wir regelmäßig Vorstöße fahren.\nAußerdem gibt's Manöver und gemeinsame Züge – ohne Gefechtszwang. Schau gern rein: https://discord.gg/NCczEGVYXy",
  "Nachhacken": "Hey, nochmal kurz wegen SOLX. Wir sind noch im Aufbau, fahren aber schon aktiv Bollwerk für die Booster, und als Nächstes kommen regelmäßige Vorstöße. Wenn du Lust hast, von Anfang an dabei zu sein, komm gern unverbindlich rein: https://discord.gg/NCczEGVYXy\nWenn nicht, auch kein Ding 🙂"
};
const DRAFT_CLANLESS=TPL.Clanlos;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>n==null||isNaN(n)?'–':n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const load=(k,d)=>{try{const v=localStorage.getItem('solx.'+k);return v?JSON.parse(v):d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('solx.'+k,JSON.stringify(v))}catch{}};
let centralRow=requirements.parseRow(load('clan-requirements',null));
let crit=SHARED?{...(centralRow?.values||DEF)}:(requirements.validate({...DEF,...load('crit',{})})||{...DEF});
let viewRecentMin=Math.max(0,Math.min(10000,Math.floor(Number(load('scout-view-rbmin',load('crit',{}).rbmin||0))||0)));
let viewDpg=requirements.personalDpg(load('scout-view-dpg',0));
const scoutCriteria=()=>requirements.view(crit,viewRecentMin,viewDpg);
let cands=(CFG.sbUrl&&CFG.sbKey)?[]:load('cands',[]);
let last=[];
/* Clan-Ränge */
const ROLES={commander:'Kommandant',executive_officer:'Stellv. Kommandant',personnel_officer:'Personaloffizier',combat_officer:'Gefechtsoffizier',intelligence_officer:'Aufklärungsoffizier',quartermaster:'Quartiermeister',recruitment_officer:'Rekrutierungsoffizier',junior_officer:'Unteroffizier',private:'Soldat',recruit:'Rekrut',reservist:'Reservist'};
const roleTxt=r=>r?esc(ROLES[r]||r.replace(/_/g,' ')):'';
/* Sortieren */
let sortS={k:'rdpg',dir:-1},sortC={k:'rdpg',dir:-1};
let recentScoutIndex=new Map(),scoutIndex=new Map();
const hasRecent=p=>p?.rdpg!=null&&String(p.rdpg).trim()!==''&&Number.isFinite(Number(p.rdpg))&&Number(p.rdpg)>=0;
const recentScope=p=>p?.recent_scope||p?.stats_scope||LEGACY_SCOPE;
const recentRank=p=>!hasRecent(p)?0:recentScope(p)===T10_SCOPE?2:1;
function allTier10View(p){
  const rs=hasRecent(p)?recentScope(p):p.recent_scope;
  const n={...p,...(rs?{recent_scope:rs}:{})};
  // Legacy rows already contain lifetime all-T10 totals from WG, independently of their Meta subset.
  if(p.stats_scope!==T10_SCOPE&&p.t10b!=null&&Number.isFinite(Number(p.t10b))&&Number(p.t10b)>=0&&(p.t10dpg!=null&&Number.isFinite(Number(p.t10dpg))||Number(p.t10b)===0)){
    n.stats_scope=T10_SCOPE;n.mb=Number(p.t10b);n.mdpg=n.mb?Number(p.t10dpg):null;n.mwr=null;
  }
  return n;
}
const sval=(p,k)=>k==='rdpg'?(hasRecent(p)?Number(p.rdpg):-1):k==='last'?(p.last||0):k==='name'?p.name.toLowerCase():k==='clan'?(p.clan?.tag||'~'+(p.prev?.tag||'')).toLowerCase():k==='status'?STATUS.indexOf(p.status):k==='contacted_by'?(p.contacted_by||'~').toLowerCase():(p[k]??-1);
function sortRows(a,s){return [...a].sort((x,y)=>{if(s.k==='rdpg'&&recentRank(x)!==recentRank(y))return recentRank(y)-recentRank(x);const u=sval(x,s.k),v=sval(y,s.k);return (u<v?-1:u>v?1:0)*s.dir||String(x.name||'').localeCompare(String(y.name||''),'de')})}
function markSort(id,s){document.querySelectorAll('#'+id+' th[data-s]').forEach(th=>{const active=th.dataset.s===s.k;th.classList.toggle('asc',active&&s.dir>0);th.classList.toggle('desc',active&&s.dir<0);th.setAttribute('aria-sort',active?(s.dir>0?'ascending':'descending'):'none')})}
const WN_KEYS=['wn8','t10wn8','rwn8','kdpg','kb','kwr','kwn8','ktotal','ksrc','kat','tomato_at','own_recent'];
function recentView(p){
  p=allTier10View(p);
  {const sx=scoutIndex.get(String(p.id));if(sx){p={...p};for(const k of WN_KEYS){if(sx[k]!=null||!['wn8','t10wn8'].includes(k))p[k]=sx[k];}}}
  const scoutValue=recentScoutIndex.get(String(p.id));
  if(!hasRecent(scoutValue))return p;
  if(recentRank(p)>recentRank(scoutValue))return p;
  if(recentRank(p)===recentRank(scoutValue)&&p.recent_at&&scoutValue.recent_at&&Date.parse(p.recent_at)>Date.parse(scoutValue.recent_at))return p;
  return {...p,recent_scope:recentScope(scoutValue),rdpg:scoutValue.rdpg,rb:scoutValue.rb,rdays:scoutValue.rdays,rwr:scoutValue.rwr,rsrc:scoutValue.rsrc,recent_at:scoutValue.recent_at,recent_at_estimated:scoutValue.recent_at_estimated,tomato_status:scoutValue.tomato_status,rtrend:scoutValue.rtrend,rprevious:scoutValue.rprevious,rprevious_at:scoutValue.rprevious_at};
}
function trendBadge(p){
  if(recentScope(p)!==T10_SCOPE||!Number.isFinite(p.rtrend)||!Number.isFinite(p.rprevious)||!Number.isFinite(Date.parse(p.rprevious_at))||Number(p.rdpg)-p.rprevious!==p.rtrend)return '';
  const n=p.rtrend, direction=n>0?'up':n<0?'down':'flat', delta=(n>0?'+':'')+fmt(n);
  const title='Gegenüber '+new Date(p.rprevious_at).toLocaleDateString('de-DE')+': '+fmt(p.rprevious)+' → '+fmt(Number(p.rdpg))+' DPG ('+delta+')';
  return '<span class="dpg-trend '+direction+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+(n>0?'↑':n<0?'↓':'→')+' '+esc(delta)+'</span>';
}
// Heuristic data-basis rating. This is not a statistical confidence interval or a player rating.
function recentReliability(p,now=Date.now()){
  const at=Date.parse(p.recent_at),age=Number.isFinite(at)?Math.max(0,(now-at)/86400000):null;
  const battles=p.rb!=null&&Number.isFinite(Number(p.rb))?Number(p.rb):null,span=p.rdays!=null&&Number.isFinite(Number(p.rdays))?Number(p.rdays):null;
  if(!hasRecent(p))return {key:'missing',label:'Keine Recent-Daten',age,battles,span,why:'Kein verwertbarer Recent-DPG vorhanden.'};
  if(recentScope(p)!==T10_SCOPE)return {key:'legacy',label:'Alte Meta-Auswahl',age,battles,span,why:'Nicht mit dem neuen DPG aller Tier-X-Panzer vergleichbar.'};
  if(age===null||battles===null||span===null||span<=0||battles<=0||!['tomato.gg','eigene Messung'].includes(p.rsrc))return {key:'unknown',label:'Basis: unklar',age,battles,span,why:'Quelle, Messdatum, Stichprobe oder Zeitraum nicht vollständig bekannt.'};
  if(age>7)return {key:'stale',label:'Veraltet',age,battles,span,why:'Recent-Messung älter als 7 Tage.'};
  if(age<=3&&span>=21&&battles>=100&&!p.recent_at_estimated)return {key:'high',label:'Basis: hoch',age,battles,span,why:'Mindestens 100 T10-Gefechte, mindestens 21 Tage Messzeitraum und höchstens 3 Tage altes bestätigtes Messdatum.'};
  if(battles>=50&&span>=7)return {key:'medium',label:'Basis: mittel',age,battles,span,why:'Mindestens 50 T10-Gefechte über mindestens 7 Tage, aber die Voraussetzungen für eine hohe Datenbasis sind nicht vollständig erfüllt.'};
  return {key:'low',label:'Basis: gering',age,battles,span,why:'Weniger als 50 T10-Gefechte oder kürzer als 7 Tage; Momentaufnahme stärker von einzelnen Gefechten beeinflusst.'};
}
function wnTag(v,label,title){v=Number(v);const c=v>=2900?'#7b3fd1':v>=2450?'#9b62e0':v>=2000?'#3d8fd6':v>=1600?'#3fa34d':v>=1200?'#8bbf3c':v>=900?'#d8a73a':'#c9503a';
  return '<span class="wn8" title="'+esc(title)+'" style="display:inline-block;font:600 11px Inter,sans-serif;padding:1px 6px;border-radius:6px;margin-top:3px;color:#fff;background:'+c+'">'+esc(label)+' '+fmt(v)+'</span>'}
function kCell(p,list){
  const own=p.ksrc==='eigene Messung', source=own?'Eigene Messung'+(p.ktotal===1000?'':' · Näherung'):'tomato.gg', at=Number.isFinite(Date.parse(p.kat))?' · Stand '+new Date(p.kat).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}):'';
  if(p.kdpg!=null&&Number.isFinite(Number(p.kdpg)))return '<b>'+fmt(Number(p.kdpg))+'</b><div class="small note">'+fmt(p.kb)+' T10-Gef.'+(p.kwr!=null?' · '+fmt(p.kwr,1)+' %':'')+'</div><div class="small note">'+esc(source+(own?' · '+fmt(p.ktotal)+' Gef. gesamt':'')+at)+'</div>';
  if(p.kb!=null)return '<span class="note">zu wenig T10</span><div class="small note">'+fmt(p.kb)+' T10-Gef.</div>';
  return list?'<span class="note" title="Nur für Spieler aus dem Scout">–</span>':'<span class="note">kommt mit nächstem Lauf</span>';
}
function recentCell(p){
  const q=recentReliability(p),details=[];
  if(q.battles!==null&&(hasRecent(p)||p.tomato_status==='ok'))details.push(fmt(q.battles)+' Gef.');
  if(q.span!==null&&q.span>0&&(hasRecent(p)||p.tomato_status==='ok'))details.push(fmt(q.span)+' Tage');
  const source=p.rsrc||(p.tomato_status==='ok'?'tomato.gg':null);
  if(source)details.push(source);
  const reason=p.tomato_status==='denied'||p.tomato_status==='missing'?'Tomato nicht verfügbar':'';
  const date=q.age===null?'Stand unbekannt':(p.recent_at_estimated?'Scout-Stand ':'Stand ')+new Date(p.recent_at).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit'})+(q.age<1?' · unter 1 Tag alt':q.age<2?' · 1 Tag alt':' · '+fmt(Math.floor(q.age))+' Tage alt');
  const detailsHtml=details.length?'<div class="small note recent-sample">'+esc(details.join(' · '))+'</div>':'';
  if(!hasRecent(p)){
    const label=p.tomato_status==='ok'&&q.battles!==null?'Zu wenig Recent-Gefechte':'Keine Recent-Daten';
    return '<span class="note">'+esc(label)+'</span>'+detailsHtml+(q.age!==null?'<div class="small note">'+esc(date)+'</div>':'')+(reason?'<div class="small note">'+esc(reason)+'</div>':'');
  }
  return '<b>'+fmt(Number(p.rdpg))+'</b>'+trendBadge(p)+detailsHtml+'<div class="small note recent-date">'+esc(date)+'</div><span class="recent-quality '+q.key+'" title="'+esc(q.why)+'" aria-label="'+esc(q.label+': '+q.why)+'">'+esc(q.label)+'</span>'+(reason?'<div class="small note">'+esc(reason)+'</div>':'');
}

const recentSampleMatches=(p,min)=>!(Number(min)>0)||(hasRecent(p)&&Number.isFinite(Number(p.rb))&&Number(p.rb)>=Number(min));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* Tabs */
let scoutMode='normal';
function tab(t){const tn=t;scoutMode=t==='poach'?'poach':'normal';if(t==='poach')t='scout';if(t==='set'){readRecruitmentCompatibility();loadClanRequirements();}if(t==='set'&&($('appid').value||CFG.appId)&&!$('metagrid').children.length)renderMeta();document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tn));document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===t));if(t==='scout'){renderScout();syncScoutWorkflow(true);refreshSolxRoster()}if(t==='list'){renderList();if(SHARED)syncList().then(()=>{renderList();refreshSolxRoster()});else refreshSolxRoster()}if(t==='overview'){renderOverview();if(SHARED)syncList().then(()=>{renderOverview();loadHistory();refreshSolxRoster()});else{loadHistory();refreshSolxRoster()}}if(t==='msg')renderMsg()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
document.querySelector('nav').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const tabs=[...document.querySelectorAll('nav button')],i=tabs.indexOf(document.activeElement);
  if(i<0)return;e.preventDefault();
  const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[n].focus();tab(tabs[n].dataset.t);
});
const themeButton=$('theme-toggle');
function renderTheme(){const l=document.documentElement.dataset.theme==='light';themeButton.textContent=l?'Dunkel':'Hell';themeButton.setAttribute('aria-label',l?'Dunkles Design aktivieren':'Helles Design aktivieren');themeButton.title=themeButton.getAttribute('aria-label');}
themeButton.onclick=()=>{const t=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=t;try{localStorage.setItem('solx.theme',t)}catch{}renderTheme()};renderTheme();

/* API */
async function api(path,params){
  const id=$('appid').value.trim()||CFG.appId;
  if(!id)throw new Error('Bitte zuerst unter „Einstellungen“ die Application-ID eintragen.');
  const q=new URLSearchParams({application_id:id,...params});
  for(let a=0;a<3;a++){
    const r=await fetch(API+path+'?'+q);const raw=await r.text();
    if(!raw.trim())throw new Error('Wargaming-API hat keine Daten zurückgegeben. Bitte erneut versuchen.');
    let j;try{j=JSON.parse(raw)}catch{throw new Error('Wargaming-API hat eine ungültige Antwort geliefert. Bitte erneut versuchen.')}
    if(j.status==='ok')return j;
    if(j.error?.message==='REQUEST_LIMIT_EXCEEDED'){await sleep(600);continue}
    throw new Error('API-Fehler: '+(j.error?.message||'unbekannt')+(j.error?.field?' ('+j.error.field+')':''));
  }
  throw new Error('API-Limit erreicht, bitte kurz warten.');
}
async function t10Ids(force=false){
  const c=load('t10-all-v1',null);
  if(!force&&c&&Date.now()-c.at<864e5&&Object.keys(c.v||{}).length)return c.v;
  const v={};let p=1,tot=1;
  do{const j=await api('encyclopedia/vehicles/',{tier:10,fields:'short_name,name,tier',page_no:p,limit:100});
    const pages=Number(j.meta?.page_total);
    if(!Number.isInteger(pages)||pages<p||!Object.keys(j.data||{}).length)throw new Error('Unvollständiger T10-Fahrzeugkatalog.');
    for(const[k,x]of Object.entries(j.data))if(Number(x?.tier)===10&&(x.short_name||x.name))v[k]=x.short_name||x.name;
    tot=pages;p++}while(p<=tot);
  if(!Object.keys(v).length)throw new Error('Keine Tier-X-Fahrzeuge gefunden.');
  save('t10-all-v1',{at:Date.now(),v});return v;
}
async function resolveNames(names){
  const ids={};
  for(let i=0;i<names.length;i+=100){
    const j=await api('account/list/',{search:names.slice(i,i+100).join(','),type:'exact'});
    for(const a of j.data||[])ids[a.account_id]=a.nickname;
  }
  return Object.keys(ids);
}
async function fetchPlayers(names){return fetchByIds(await resolveNames(names))}
async function accInfo(ids,fields){const out={};for(let i=0;i<ids.length;i+=100)Object.assign(out,(await api('account/info/',{account_id:ids.slice(i,i+100).join(','),fields})).data||{});return out}
const SOLX_CLAN_ID=500163536, SOLX_ROSTER_TTL=120000;
let solxRoster=null,solxRosterAt=0,solxRosterBusy=false,solxRosterError=false,solxStatusSyncError=false;
const rosterFresh=()=>!!solxRoster&&Date.now()-solxRosterAt<5*60000;
const isSolxMember=p=>rosterFresh()&&solxRoster.has(String(p.id));
function renderRosterStatus(){
  const el=$('solx-roster-status');if(!el)return;
  if(!rosterFresh()){
    el.textContent=solxRosterError?'SOLX-Mitgliedschaft derzeit nicht überprüfbar.':'SOLX-Mitgliedschaft wird geprüft …';
    return;
  }
  const count=cands.filter(c=>isSolxMember(c)&&c.status!=='Aussortiert').length;
  el.textContent='SOLX-Mitgliedschaft: '+fmt(count)+' Kandidaten im Clan · geprüft '+new Date(solxRosterAt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'+(solxRosterError?' · letzter erfolgreicher Stand':'')+(solxStatusSyncError?' · automatischer Statusabgleich derzeit nicht verfügbar':'');
}
async function refreshSolxRoster(force=false){
  if(solxRosterBusy||document.hidden||(!force&&Date.now()-solxRosterAt<SOLX_ROSTER_TTL))return;
  solxRosterBusy=true;
  const before=solxRoster;let statusChanged=false;
  try{
    const j=await api('clans/info/',{clan_id:String(SOLX_CLAN_ID),fields:'clan_id,tag,members_count,members.account_id'});
    const clan=j.data?.[SOLX_CLAN_ID];
    if(!clan||Number(clan.clan_id)!==SOLX_CLAN_ID||String(clan.tag).toUpperCase()!=='SOLX'||!Array.isArray(clan.members)||!clan.members.length||!Number.isInteger(Number(clan.members_count))||clan.members.length!==Number(clan.members_count)||clan.members.some(m=>!Number.isSafeInteger(Number(m.account_id))||Number(m.account_id)<=0)||new Set(clan.members.map(m=>Number(m.account_id))).size!==clan.members.length)throw new Error('Unvollständige Clan-Mitgliederliste');
    solxRoster=new Set(clan.members.map(m=>String(m.account_id)));solxRosterAt=Date.now();solxRosterError=false;
    if(SHARED&&listLoaded&&workflowReady&&$('ckey').value.trim()){
      try{const changes=await workflowRequest('rpc/solx_sync_membership','POST',{p_member_ids:[...solxRoster].map(Number),p_observed_at:new Date(solxRosterAt).toISOString()});
        if(!changes||typeof changes!=='object')throw new Error('Statusabgleich nicht bestätigt');
        solxStatusSyncError=false;if(Number(changes.changed)>0){statusChanged=true;await syncList();}
      }catch{solxStatusSyncError=true}
    }
  }catch{solxRosterError=true}
  finally{solxRosterBusy=false;renderRosterStatus()}
  const changed=before!==solxRoster&&(!before||before.size!==solxRoster?.size||[...before].some(id=>!solxRoster.has(id)));
  if((changed||statusChanged)&&$('scout').classList.contains('on'))renderScout();
  if($('list').classList.contains('on')&&!document.activeElement?.matches('#ctable input, #ctable select'))renderList();
  if($('overview').classList.contains('on')){renderOverview();loadHistory()}
}
const rosterTabActive=()=>['scout','list','overview'].some(id=>$(id).classList.contains('on'));
setInterval(()=>{if(rosterTabActive())refreshSolxRoster()},SOLX_ROSTER_TTL);
window.addEventListener('focus',()=>{if(rosterTabActive())refreshSolxRoster()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&rosterTabActive())refreshSolxRoster()});
const clanCache=new Map();
async function clanActivity(clanIds){
  // Aus dem Scout übernommene Einträge haben keine Mitgliederliste und müssen nachgeladen werden.
  const need=clanIds.filter(id=>{const c=clanCache.get(+id);return !c||c.count>0&&!c.members.length});
  for(let i=0;i<need.length;i+=10){
    const info=(await api('clans/info/',{clan_id:need.slice(i,i+10).join(','),fields:'clan_id,tag,name,members_count,members.account_id,is_clan_disbanded'})).data||{};
    for(const c of Object.values(info)){
      if(!c)continue;const mids=(c.members||[]).map(m=>m.account_id);
      const lb=await accInfo(mids,'last_battle_time');
      const act=mids.filter(m=>{const d=days(lb[m]?.last_battle_time);return d!=null&&d<=crit.days}).length;
      clanCache.set(+c.clan_id,{id:+c.clan_id,tag:c.tag,name:c.name,count:mids.length,active:act,pct:mids.length?act/mids.length*100:0,members:mids,disb:c.is_clan_disbanded});
      await sleep(100);
    }
  }
  return clanIds.map(id=>clanCache.get(+id)).filter(Boolean);
}
async function fetchByIds(aid,prog=status){
  aid=aid.map(String);if(!aid.length)return[];
  const t10=await t10Ids();
  const info=await accInfo(aid,'nickname,client_language,last_battle_time,created_at,statistics.all.battles,statistics.all.wins,statistics.all.damage_dealt');
  let clans={};for(let i=0;i<aid.length;i+=100){try{Object.assign(clans,(await api('clans/accountinfo/',{account_id:aid.slice(i,i+100).join(','),fields:'clan.tag,clan.name,clan.clan_id'})).data||{})}catch{}}
  const cids=[...new Set(Object.values(clans).map(c=>c?.clan?.clan_id).filter(Boolean))];
  if(cids.length){prog(`Prüfe Aktivität von ${cids.length} Clan(s) …`);try{await clanActivity(cids)}catch{}}
  const out=[];
  for(const id of aid){
    const a=info[id];if(!a)continue;
    prog(`Lade Panzerstatistik ${out.length+1}/${aid.length} …`);
    let tanks;try{tanks=(await api('tanks/stats/',{account_id:id,fields:'tank_id,all.battles,all.damage_dealt,all.wins'})).data?.[id]}catch{}
    if(!Array.isArray(tanks)){await sleep(120);continue}
    let b=0,d=0,w=0;const top=[];
    for(const t of tanks){const tid=String(t.tank_id);if(!t10[tid]||!t.all?.battles)continue;
      b+=t.all.battles;d+=t.all.damage_dealt;w+=t.all.wins;top.push({n:t10[tid],b:t.all.battles,dpg:t.all.damage_dealt/t.all.battles})}
    top.sort((x,y)=>y.b-x.b);
    const s=a.statistics?.all||{},cl=clans?.[id]?.clan||null;
    out.push({id:+id,name:a.nickname,lang:a.client_language||'',battles:s.battles||0,wr:s.battles?s.wins/s.battles*100:null,dpg:s.battles?s.damage_dealt/s.battles:null,
      stats_scope:T10_SCOPE,t10b:b,t10dpg:b?d/b:null,mb:b,mdpg:b?d/b:null,mwr:b?w/b*100:null,top:top.slice(0,4),last:a.last_battle_time,clan:cl,at:Date.now()});
    await sleep(120);
  }
  return out;
}

/* Bewertung */
function days(ts){return ts?Math.floor((Date.now()/1000-ts)/86400):null}
function clanOf(p){return p.clan?clanCache.get(+p.clan.clan_id)||p.clanAct||null:null}
// Wie im Scout: Recent-DPG zählt, ohne Recent-Wert der Gesamt-DPG.
function ratedDpg(p){
  const v=recentView(p),recent=hasRecent(v)&&recentScope(v)===T10_SCOPE;
  return {dpg:recent?Number(v.rdpg):p.mdpg??null,recent};
}
function judge(p){
  const c=crit,r=[],{dpg}=ratedDpg(p),mb=p.mb??p.t10b;
  r.push({k:'T10-DPG',ok:dpg!=null&&dpg>=c.dpg,soft:dpg!=null&&dpg>=c.dpg*.9});
  r.push({k:'T10-Gefechte',ok:mb>=c.t10b,soft:mb>=c.t10b/2});
  r.push({k:'Siegrate',ok:p.wr!=null&&p.wr>=c.wr,soft:p.wr!=null&&p.wr>=c.wr-1.5});
  const dd=days(p.last);r.push({k:'Aktiv',ok:dd!=null&&dd<=c.days});
  if(c.lang&&(p.de||p.lang))r.push({k:'Deutsch',ok:!!p.de||p.lang===c.lang,soft:true});
  // Gezielt abgeworbene Spieler kommen aus aktiven Clans; der Clanstatus zählt dort wie im Scout nicht.
  if(c.noclan==='1'&&!(p.clan&&recruitment.isPoach(p))){const ca=clanOf(p);r.push({k:!p.clan?'Clanlos':'Clan inaktiv',ok:!p.clan||(ca&&ca.pct<c.inact),soft:false})}
  const fails=r.filter(x=>!x.ok),hard=fails.filter(x=>!x.soft);
  const verdict=!fails.length?['ok','Passt']:!hard.length?['warn','Knapp']:['bad','Passt nicht'];
  return{r,verdict};
}
const vb=p=>{const{verdict:[c,t]}=judge(p);return`<span class="v ${c}">${t}</span>`};
const cls=(ok,soft)=>ok?'ok':soft?'warn':'bad';
const tomato=p=>`https://tomato.gg/stats/EU/${encodeURIComponent(p.name)}=${p.id}`;
const lastTxt=p=>{const d=days(p.last);return d==null?'–':d===0?'heute':d===1?'gestern':`vor ${d} Tagen`};
const clanNameLine=c=>c?.name?`<div class="note clan-name" title="${esc(c.name)}">${esc(c.name)}</div>`:'';
const clanTxt=p=>{if(!p.clan)return'<span class="ok">clanlos</span>'+(p.prev?.tag?`<div class="small note">vorher [${esc(p.prev.tag)}]</div>${clanNameLine(p.prev)}`:'');const ca=clanOf(p);return`<b>[${esc(p.clan.tag)}]</b>${clanNameLine(p.clan.name?p.clan:ca)}`+(ca?`<div class="small ${ca.pct<crit.inact?'ok':'note'}">${fmt(ca.active)}/${fmt(ca.count)} aktiv${ca.pct<crit.inact?', inaktiv':''}</div>`:'')};
const langTxt=p=>p.de?'<span class="ok">Deutsch bestätigt</span>':p.lang?`Spiel auf ${esc(p.lang.toUpperCase())}`:'Sprache im Gespräch klären';

/* Prüfen */
function status(t){$('status').textContent=t}
$('go').onclick=async()=>{
  const names=[...new Set($('names').value.split(/[\s,;]+/).map(s=>s.trim()).filter(Boolean))].slice(0,100);
  if(!names.length){status('Bitte mindestens einen Namen eingeben.');return}
  $('go').disabled=true;status('Suche Spieler …');
  try{
    last=await fetchPlayers(names);
    const found=new Set(last.map(p=>p.name.toLowerCase()));
    const miss=names.filter(n=>!found.has(n.toLowerCase()));
    status(`${last.length} gefunden`+(miss.length?`, nicht gefunden: ${miss.join(', ')}`:''));
    renderResults();
  }catch(e){status(e.message)}
  $('go').disabled=false;
};
$('onlyok').onchange=renderResults;
function renderResults(){
  let ps=[...last].sort((a,b)=>(b.mdpg||0)-(a.mdpg||0));
  if($('onlyok').checked)ps=ps.filter(p=>judge(p).verdict[0]!=='bad');
  if(!ps.length){$('results').innerHTML=last.length?'<p class="note">Keiner erfüllt die Anforderungen.</p>':'';return}
  $('results').innerHTML=ps.map(p=>{
    const{r}=judge(p),rated=ratedDpg(p),inC=cands.find(c=>c.id===p.id),inList=!!inC;
    const pct=crit.dpg?Math.min(100,(rated.dpg||0)/crit.dpg*100):100;
    return`<div class="card"><div class="row" style="margin-top:0;justify-content:space-between">
      <div><h3 style="font-size:26px">${detailButton(p,"results")} ${vb(p)}</h3><div class="note">${inC?`<b class="warn">Schon auf der Liste: ${esc(inC.status)}${inC.contacted_by?' (angeschrieben von <span class="recruiter-name">'+esc(inC.contacted_by)+'</span>)':inC.reserved_by?' (reserviert für <span class="recruiter-name">'+esc(inC.reserved_by)+'</span>)':''}</b><br>`:''}${clanTxt(p)}<div>${langTxt(p)} · letztes Gefecht ${lastTxt(p)} · ${fmt(p.battles)} Gefechte · <a href="${tomato(p)}" target="_blank" rel="noopener">tomato.gg</a></div></div></div>
      <div class="candidate-actions result-actions">${draftBtn(p,"results")}${inviteBtn(p,"results")}${inList?(reservedActions(p)||`<button class="btn alt" disabled>Auf der Liste</button>`):`<button class="btn alt scout-contact" data-add="${p.id}" data-add-status="Angeschrieben" title="Nach dem Senden als angeschrieben speichern">Angeschrieben</button><button class="btn alt scout-add" data-add="${p.id}" data-add-status="Neu" title="Ohne Kontaktzuordnung zur Liste hinzufügen">Zur Liste</button>`}</div></div>
      <div class="grid" style="margin-top:14px">
       <div><div class="note">T10-DPG ${rated.recent?'recent':'gesamt'} (Ziel ${fmt(crit.dpg)})</div><div class="big ${cls(r[0].ok,r[0].soft)}">${fmt(rated.dpg)}</div><div class="bar"><i style="width:${pct}%"></i></div>${rated.recent?`<div class="note">Gesamt: ${fmt(p.mdpg)}</div>`:''}</div>
       <div><div class="note">Gefechte auf T10</div><div class="big ${cls(r[1].ok,r[1].soft)}">${fmt(p.mb)}</div><div class="note">Siegrate auf T10: ${fmt(p.mwr,1)} %</div></div>
       <div><div class="note">Siegrate gesamt</div><div class="big ${cls(r[2].ok,r[2].soft)}">${fmt(p.wr,1)} %</div><div class="note">Ø DPG gesamt ${fmt(p.dpg)}</div></div>
       <div><div class="note">Meistgespielte T10</div>${p.top.length?p.top.map(t=>`<div class="small">${esc(t.n)}: ${fmt(t.b)} · ${fmt(t.dpg)} DPG</div>`).join(''):'<div class="small">keine</div>'}</div>
      </div>
      <div class="row">${r.map(x=>`<span class="v ${cls(x.ok,x.soft)}">${x.ok?'✓':'✗'} ${x.k}</span>`).join('')}</div></div>`}).join('');
  $('results').querySelectorAll('[data-add]').forEach(b=>b.onclick=async()=>{const p=last.find(x=>x.id==b.dataset.add);b.disabled=true;await addCand(p,b.dataset.addStatus);renderResults()});
}

/* Kandidaten (gemeinsam über Supabase, sonst lokal) */
const me=()=>$('me').value.trim();
let workflowReady=!SHARED, listLoaded=!SHARED, historyFilter=null;
const sameNick=(a,b)=>!!a&&!!b&&String(a).toLowerCase()===String(b).toLowerCase();
// Wiedervorlage: abgelehnte Spieler nach REVISIT_DAYS wieder vorschlagen
// Frisch clanlos: Austritt vor höchstens FRESH_DAYS Tagen und seitdem bzw. zuletzt noch aktiv.
// left_day (UTC-Tag) liefert der Scout aus Clanverlauf und täglichem Mitgliedervergleich, auf etwa einen Tag genau.
const FRESH_DAYS=7;
const leftDate=p=>!p.clan&&Number.isInteger(p.left_day)?new Date(p.left_day*864e5).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'}):null;
const isFreshClanless=(p,now=Date.now())=>{
  if(p.clan||!Number.isInteger(p.left_day))return false;
  const age=Math.floor(now/864e5)-p.left_day;
  return age>=0&&age<=FRESH_DAYS&&Number(p.last)>0&&now/1000-p.last<=FRESH_DAYS*86400;
};
const REVISIT_DAYS=60,REVISIT_STATUS=['Kein Interesse','Abgelehnt'];
const isRevisit=c=>!!c&&REVISIT_STATUS.includes(c.status)&&(Date.now()-(Date.parse(c.updated_at)||Date.parse(c.contacted_at)||Number(c.added)||Date.now()))/864e5>=REVISIT_DAYS;
// Nachfassen: wer seit FOLLOWUP_DAYS auf „Angeschrieben“ steht, wird markiert.
const FOLLOWUP_DAYS=3,FOLLOWUP_FILTER='__followup';
const contactAgeDays=c=>{const t=Date.parse(c?.contacted_at)||Date.parse(c?.updated_at);return t?Math.floor((Date.now()-t)/864e5):null};
const needsFollowup=c=>!!c&&c.status==='Angeschrieben'&&(contactAgeDays(c)??0)>=FOLLOWUP_DAYS;
const followupTag=c=>needsFollowup(c)?'<div class="followup-tag" title="Seit '+contactAgeDays(c)+' Tagen angeschrieben ohne Statusänderung">Nachfassen fällig · '+contactAgeDays(c)+' Tage</div>':'';
const blockedInScout=(entry,actor)=>!!entry&&((!!entry.reserved_by&&!sameNick(entry.reserved_by,actor))||(!!entry.contacted_by&&!sameNick(entry.contacted_by,actor)));
const STATS_SKIP=['reserved_by','reserved_at','status','note','contacted_by','contacted_at','added_by','added','updated_by','updated_at'];
function toRow(c){const stats={};for(const[k,v]of Object.entries(c))if(!STATS_SKIP.includes(k)&&k!=='id'&&k!=='name')stats[k]=v;
  return{id:c.id,name:c.name,status:c.status,note:c.note||'',contacted_by:c.contacted_by||null,contacted_at:c.contacted_at||null,added_by:c.added_by||null,updated_by:me()||null,stats}}
function fromRow(r){return allTier10View({...(r.stats||{}),id:+r.id,name:r.name,status:r.status,note:r.note||'',contacted_by:r.contacted_by,contacted_at:r.contacted_at,added_by:r.added_by,added:Date.parse(r.added_at)||Date.now(),updated_by:r.updated_by,updated_at:r.updated_at,reserved_by:r.reserved_by||null,reserved_at:r.reserved_at||null})}
async function sb(method,q,body,prefer,signal){
  const key=$('ckey').value.trim();
  if(!key)throw new Error('Bitte unter „Einstellungen“ das Clan-Passwort eintragen.');
  const r=await fetch(CFG.sbUrl.replace(/\/$/,'')+'/rest/v1/candidates'+q,{method,cache:'no-store',signal,headers:{apikey:CFG.sbKey,...(CFG.sbKey.startsWith('eyJ')?{Authorization:'Bearer '+CFG.sbKey}:{}),'Content-Type':'application/json','x-clan-key':key,Prefer:prefer||'return=representation'},body:body?JSON.stringify(body):undefined});
  if(!r.ok){const t=await r.text();throw new Error(r.status===401||r.status===403||/row-level/i.test(t)?'Kein Zugriff: Clan-Passwort falsch?':'Datenbank-Fehler '+r.status)}
  // PostgREST commonly responds to return=minimal with 201 or 204 and no body.
  // A successful HTTP response is sufficient here; never parse an empty body.
  if(r.status===204||(prefer||'').includes('return=minimal'))return null;
  const raw=await r.text();
  if(!raw.trim()){
    if(method==='GET')throw new Error('Datenbank hat keine Kandidatendaten zurückgegeben. Bitte erneut laden.');
    return null;
  }
  try{return JSON.parse(raw)}catch{throw new Error('Ungültige Datenbank-Antwort. Bitte erneut versuchen.')}
}
// Supabase liefert höchstens 1.000 Zeilen pro Abfrage: seitenweise laden, sonst fehlen ältere Kandidaten.
const PAGE_ROWS=1000;
async function sbAll(q){
  const rows=[],seen=new Set();
  for(let offset=0;;offset+=PAGE_ROWS){
    const page=await sb('GET',q+'&limit='+PAGE_ROWS+'&offset='+offset);
    if(!Array.isArray(page))return null;
    for(const r of page)if(!seen.has(r.id)){seen.add(r.id);rows.push(r)}
    if(page.length<PAGE_ROWS)return rows;
  }
}
function listMsg(t){$('lst').textContent=t}
function candidateMsg(t,error=false){
  listMsg(t);
  const active=document.querySelector('section.on')?.id,el=active==='scout'?$('saction'):active==='check'?$('caction'):null;
  if(el){el.textContent=t;el.hidden=!t;el.classList.toggle('bad',error)}
}
async function workflowRequest(path,method='GET',body,signal){
  const key=$('ckey').value.trim();if(!key)throw new Error('Clan-Passwort fehlt.');
  const response=await fetch(CFG.sbUrl.replace(/\/$/,'')+'/rest/v1/'+path,{method,cache:'no-store',signal,headers:{apikey:CFG.sbKey,...(CFG.sbKey.startsWith('eyJ')?{Authorization:'Bearer '+CFG.sbKey}:{}),'Content-Type':'application/json','x-clan-key':key},body:body?JSON.stringify(body):undefined});
  if(!response.ok)throw new Error('Datenbankoperation nicht möglich. Bitte Liste neu laden oder Datenbank-Erweiterung prüfen.');
  const raw=await response.text();return raw.trim()?JSON.parse(raw):null;
}
async function syncList(){
  if(!SHARED){persist();return}
  if(!$('ckey').value.trim()){listLoaded=false;workflowReady=false;listMsg('Bitte unter „Einstellungen“ das Clan-Passwort eintragen.');return}
  try{const base=CFG.sbUrl.replace(/\/$/,'');const k=await fetch(base+'/rest/v1/rpc/solx_key_ok',{method:'POST',headers:{apikey:CFG.sbKey,'Content-Type':'application/json','x-clan-key':$('ckey').value.trim()},body:'{}'}).then(r=>r.json()).catch(()=>null);
    if(k===false){listLoaded=false;workflowReady=false;listMsg('Clan-Passwort falsch, bitte unter „Einstellungen“ prüfen.');return}
    const rows=await sbAll('?select=*&order=added_at.desc,id.asc');if(!Array.isArray(rows))throw new Error('Datenbank hat keine gültige Kandidatenliste zurückgegeben.');cands=rows.map(fromRow);listLoaded=true;
    if(rows.length)workflowReady=Object.prototype.hasOwnProperty.call(rows[0],'reserved_by');
    else try{await sb('GET','?select=reserved_by&limit=1');workflowReady=true}catch{}
    persist();listMsg('Stand '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr')}
  catch(e){listLoaded=false;workflowReady=false;listMsg(e.message)}
}
async function saveCand(c,fields){
  c.updated_by=me();
  if(!SHARED){persist();return true}
  try{
    if(fields){const row=toRow(c),patch={updated_by:me()||null};for(const field of fields)patch[field]=row[field];
      const saved=await sb('PATCH','?id=eq.'+encodeURIComponent(c.id),patch,'return=representation');
      if(!Array.isArray(saved)||!saved.length)throw new Error('Kandidat wurde inzwischen entfernt.');
      Object.assign(c,fromRow(saved[0]));
    }else await sb('POST','?on_conflict=id',[toRow(c)],'resolution=ignore-duplicates,return=minimal');
    listMsg('Gespeichert.');return true}catch(e){listMsg(e.message);return false}
}
const pendingAdds=new Set();
async function addCand(p,status='Neu'){
  if(!p)return false;
  p=recentView(p);
  {const old=cands.find(c=>c.id===p.id);
   if(old&&isRevisit(old)){const by=me();if(!by){candidateMsg('Bitte zuerst unter „Einstellungen“ deinen WoT-Namen eintragen.',true);return false}
     // The deployed guard preserves prior contacts. A revisit must not silently erase ownership.
     if(old.contacted_by&&!sameNick(old.contacted_by,by)){candidateMsg('Wiedervorlage: Der bisherige Kontakt ist '+old.contacted_by+' zugeordnet. Dieser Rekrutierer kann ihn erneut öffnen.',true);return false}
     const assign=status==='Angeschrieben',now=new Date().toISOString(),prevStatus=old.status;
     const patch={status,updated_by:by,contacted_by:old.contacted_by||(assign?by:null),contacted_at:assign?now:old.contacted_at,note:((old.note||'')+(old.note?'\n':'')+'Wiedervorlage: vorher „'+prevStatus+'“').slice(0,2000)};
     try{
       let saved={...old,...patch,updated_at:now,reserved_by:null,reserved_at:null};
       if(SHARED){if(!old.updated_at)throw new Error('Bitte Kandidatenliste neu laden.');
         const rows=await sb('PATCH','?id=eq.'+encodeURIComponent(old.id)+'&status=eq.'+encodeURIComponent(prevStatus)+'&updated_at=eq.'+encodeURIComponent(old.updated_at),patch,'return=representation');
         if(!Array.isArray(rows)||!rows.length){await syncList();throw new Error('Wiedervorlage wurde inzwischen geändert. Bitte neu prüfen.')}saved=fromRow(rows[0]);}
       upsertCandidateState(saved);candidateMsg(p.name+' ist wieder auf der Liste (vorher „'+prevStatus+'“).');return {candidate:saved,inserted:false};
     }catch(e){candidateMsg(e.message,true);return false}
   }
   if(old){candidateMsg(`${p.name} ist bereits auf der Kandidatenliste.`);return false}}
  if(pendingAdds.has(p.id))return false;
  const by=me(),assign=status==='Angeschrieben';
  if(!by){candidateMsg('Bitte zuerst unter „Einstellungen“ deinen WoT-Namen eintragen.',true);return false}
  const c={...p,clanAct:clanOf(p),status,note:'',added:Date.now(),added_by:by,updated_at:new Date().toISOString(),
    contacted_by:assign?by:null,contacted_at:assign?new Date().toISOString():null};
  pendingAdds.add(p.id);
  try{
    let saved=c,inserted=true;
    if(SHARED){
      // The first officer to add a player owns the existing entry. A parallel
      // addition must not overwrite contact/status/notes from another officer.
      const rows=await sb('POST','?on_conflict=id',[toRow(c)],'resolution=ignore-duplicates,return=representation');
      let row=Array.isArray(rows)?rows[0]:null;
      if(!row){
        const existing=await sb('GET','?id=eq.'+encodeURIComponent(p.id)+'&select=*');
        row=Array.isArray(existing)?existing[0]:null;
        if(!row)throw new Error('Speicherung nicht bestätigt. Bitte erneut versuchen.');
        inserted=false;
      }
      saved=fromRow(row);
    }
    const i=cands.findIndex(x=>x.id===p.id);
    if(i<0)cands.push(saved);else cands[i]=saved;
    persist();
    candidateMsg(!inserted?`${p.name} war bereits auf der Liste. Die vorhandene Zuordnung bleibt erhalten.`:assign?`${p.name} wurde als angeschrieben von ${by} gespeichert.`:status==='Aussortiert'?`${p.name} wurde aussortiert.`:`${p.name} wurde zur Liste hinzugefügt.`);
    return {candidate:saved,inserted};
  }catch(e){candidateMsg(e.message,true);return false}
  finally{pendingAdds.delete(p.id)}
}
function persist(){if(!SHARED)save('cands',cands);$('cnt').textContent=cands.length?fmt(cands.length):''}
$('flt').innerHTML+=`<option value="${FOLLOWUP_FILTER}">Nachfassen fällig</option>`+ACTIVE_STATUS.map(s=>`<option>${s}</option>`).join('');
$('flt').onchange=renderList;
$('owner-filter').onchange=renderList;
$('joined-only').onchange=renderList;
$('candidate-query').oninput=renderList;
const dt=s=>s?new Date(s).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}):'';
function contactTxt(p){
  if(p.contacted_by)return '<span class="recruiter-name">'+esc(p.contacted_by)+'</span><div class="small note">'+dt(p.contacted_at)+'</div>';
  if(p.status==='Aussortiert')return '–';
  const claim='<button class="btn alt" data-me="'+p.id+'">Angeschrieben</button>';
  if(p.reserved_by)return '<span class="reservation-label">Reserviert</span><span class="recruiter-name">'+esc(p.reserved_by)+'</span><div class="small note">'+dt(p.reserved_at)+'</div>'+(sameNick(p.reserved_by,me())?'<div class="recruiter-actions">'+claim+'<button class="btn alt" data-release="'+p.id+'">Freigeben</button></div>':'');
  if(['Abgelehnt','Kein Interesse','Aufgenommen'].includes(p.status))return '–';
  return '<div class="recruiter-actions">'+(workflowReady&&p.status==='Neu'?'<button class="btn alt" data-reserve="'+p.id+'">Reservieren</button>':'')+claim+'</div>';
}
function populateRecruiters(){
  const select=$('owner-filter'),selected=select.value,people=new Map();
  for(const p of cands)for(const nick of [p.reserved_by,p.contacted_by])if(nick)people.set(String(nick).toLowerCase(),String(nick));
  const options=[...people.entries()].sort((a,b)=>a[1].localeCompare(b[1],'de')).map(([key,nick])=>'<option value="nick:'+esc(key)+'">'+esc(nick)+'</option>').join('');
  $('recruiter-options').innerHTML=options;select.value=[...select.options].some(o=>o.value===selected)?selected:'';
}
function ownerMatches(c,owner){
  return !owner||owner==='reserved'&&sameNick(c.reserved_by,me())||owner==='mine'&&sameNick(c.contacted_by,me())||owner==='free'&&!c.reserved_by&&!c.contacted_by||owner.startsWith('nick:')&&(sameNick(c.reserved_by,owner.slice(5))||sameNick(c.contacted_by,owner.slice(5)));
}
function matchesCandidate(c,f,q){return (f===FOLLOWUP_FILTER?needsFollowup(c):f?c.status===f:c.status!=='Aussortiert')&&(!q||String(c.name||'').toLowerCase().includes(q))&&ownerMatches(c,$('owner-filter').value)&&(!$('joined-only').checked||isSolxMember(c))}
function renderList(){
  populateRecruiters();renderRosterStatus();
  if(cands.some(c=>c.status==='Probezeit')&&!Array.from($('flt').options).some(o=>o.value==='Probezeit'))$('flt').add(new Option('Probezeit (Altbestand)','Probezeit'));
  const f=$('flt').value,q=$('candidate-query').value.trim().toLowerCase(),ps=sortRows(cands.filter(c=>matchesCandidate(c,f,q)).map(recentView),sortC);markSort('ctable',sortC);
  $('candidate-match-count').textContent=fmt(ps.length)+(ps.length===1?' Kandidat':' Kandidaten')+(q||f||$('owner-filter').value||$('joined-only').checked?' · gefiltert':'');
  $('empty').style.display=ps.length?'none':'';
  $('empty').textContent=cands.length?'Keine Kandidaten passend zur Suche oder zum Statusfilter.':'Noch keine Kandidaten. Prüfe Spieler und füge sie mit „Zur Liste“ hinzu.';
  $('ctable').querySelector('tbody').innerHTML=ps.map(p=>`<tr>
   <td class="player-cell">${detailButton(p,"list")}${p.wn8!=null?' '+wnTag(p.wn8,'WN8','WN8 gesamt (alle Panzer)'):''}${cpBtns(p)} ${draftBtn(p,"list")}${inviteBtn(p,"list")} ${vb(p)}<div class="small note">${dt(p.added)}${p.added_by?' von <span class="recruiter-name">'+esc(p.added_by)+'</span>':''} · <a href="${tomato(p)}" target="_blank" rel="noopener">tomato.gg</a></div></td>
   <td class="status-cell"><select class="candidate-status status-${Math.max(0,STATUS.indexOf(p.status))}" data-st="${p.id}" aria-label="Status für ${esc(p.name)}"${isSolxMember(p)&&p.status==='Aufgenommen'?' disabled title="Automatisch durch SOLX-Mitgliedschaft gesetzt"':''}>${(p.status==='Probezeit'?STATUS:ACTIVE_STATUS).map(s=>`<option value="${s}"${s===p.status?' selected':''}>${s==='Probezeit'?'Probezeit (Altbestand)':s}</option>`).join('')}</select>${followupTag(p)}${inviteBadge(p)}</td>
   <td class="recruiter-cell">${contactTxt(p)}</td>
   <td><input type="checkbox" data-de="${p.id}" aria-label="Spricht Deutsch" style="width:24px;height:24px"${p.de?' checked':''}></td>
   <td class="n recent-dpg">${recentCell(p,true)}${p.rwn8!=null?'<div>'+wnTag(p.rwn8,'WN8',tomatoWnTitle(p,'30 Tage'))+'</div>':''}</td><td class="n">${kCell(p,true)}${p.kwn8!=null?'<div>'+wnTag(p.kwn8,'WN8','WN8 letzte 1000 Gefechte (alle Stufen, tomato.gg)')+'</div>':''}</td><td class="n">${fmt(p.mdpg)}${p.stats_scope!==T10_SCOPE?'<div class="small note">Alte Meta-Auswahl</div>':''}${p.t10wn8!=null?'<div>'+wnTag(p.t10wn8,'T10-WN8','WN8 gesamt nur auf T10')+'</div>':''}</td><td class="n">${fmt(p.wr,1)} %</td><td>${lastTxt(p)}</td><td>${isSolxMember(p)?`<b class="solx-member-badge">[SOLX] Mitglied</b>${p.status!=='Aufgenommen'?'<div class="small note">Beitritt erkannt</div>':''}`:(rosterFresh()&&String(p.clan?.tag).toUpperCase()==='SOLX'?'<span class="note">Nicht mehr bei SOLX</span>':clanTxt(p))}${p.role&&!isSolxMember(p)?`<div class="small note">${p.clan?'':'zuletzt '}${roleTxt(p.role)}</div>`:''}</td>
   <td class="candidate-note"><input data-nt="${p.id}" value="${esc(p.note)}" aria-label="Notiz" placeholder="Notiz"></td>
   <td>${p.status==='Aussortiert'?'':`<button class="btn alt" data-del="${p.id}" aria-label="Entfernen" title="Aus der Liste nehmen. Der Spieler bleibt als „Aussortiert“ gespeichert und taucht nicht wieder in den Vorschlägen auf.">Entfernen</button>`}${workflowReady&&SHARED?`<button class="btn alt" data-history="${p.id}">Verlauf</button>`:""}</td></tr>`).join('');
  applyColumns('ctable','list');
  const tb=$('ctable'),get=id=>cands.find(c=>c.id==id);
  // Claim the unassigned contact atomically; another recruiter may have claimed it since loading.
  const claim=async (c,forceContactStatus=false)=>{
    const by=me();if(!c||!by){listMsg('Trag zuerst unter „Einstellungen“ deinen Namen ein.');return false}if(c.reserved_by&&!sameNick(c.reserved_by,by)){listMsg('Dieser Kandidat ist bereits für '+c.reserved_by+' reserviert.');return false}
    const patch={status:forceContactStatus||c.status==='Neu'?'Angeschrieben':c.status,contacted_by:by,contacted_at:new Date().toISOString(),updated_by:by};
    try{
      if(SHARED){
        const rows=workflowReady?await workflowRequest('rpc/solx_claim_candidate','POST',{p_id:c.id,p_actor:by,p_status:c.status,p_force_status:forceContactStatus}):await sb('PATCH','?id=eq.'+encodeURIComponent(c.id)+'&contacted_by=is.null&status=eq.'+encodeURIComponent(c.status),patch,'return=representation');
        let row=Array.isArray(rows)?rows[0]:null;
        if(!row){
          const existing=await sb('GET','?id=eq.'+encodeURIComponent(c.id)+'&select=*');
          row=Array.isArray(existing)?existing[0]:null;
          if(row){Object.assign(c,fromRow(row));persist();}
          listMsg('Der Kandidat wurde inzwischen geändert. Bitte erneut prüfen.');return false;
        }
        Object.assign(c,fromRow(row));
      }else Object.assign(c,patch,{reserved_by:null,reserved_at:null});
      persist();listMsg('Angeschrieben von '+by+' gespeichert.');return true;
    }catch(e){listMsg(e.message);return false}
  };
  const reserve=async(c,release)=>{
    if(!c||!me()){listMsg('Bitte zuerst deinen WoT-Namen hinterlegen.');return}
    try{
      if(SHARED){
        const rows=await workflowRequest('rpc/solx_reserve_candidate','POST',{p_id:c.id,p_actor:me(),p_release:release});
        if(!Array.isArray(rows)||!rows.length){await syncList();listMsg('Kandidat wurde inzwischen geändert.');return}
        Object.assign(c,fromRow(rows[0]));
      }else if(release?sameNick(c.reserved_by,me()):!c.reserved_by&&!c.contacted_by&&c.status==='Neu'){
        Object.assign(c,{reserved_by:release?null:me(),reserved_at:release?null:new Date().toISOString()});
      }else return;
      persist();listMsg(release?'Reservierung freigegeben.':'Für '+me()+' reserviert.');
    }catch(e){listMsg(e.message)}
  };
  tb.querySelectorAll('[data-reserve],[data-release]').forEach(b=>b.onclick=async()=>{b.disabled=true;await reserve(get(b.dataset.reserve||b.dataset.release),b.hasAttribute('data-release'));renderList()});
  tb.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{historyFilter={id:Number(b.dataset.history),name:get(b.dataset.history)?.name};tab('overview')});
  tb.querySelectorAll('[data-st]').forEach(s=>s.onchange=async()=>{const c=get(s.dataset.st);if(s.value==='Angeschrieben'&&!c.contacted_by){if(c.status==='Aussortiert'){s.value=c.status;listMsg('Bitte Kandidaten zuerst wieder auf Neu setzen.');return} await claim(c,true);renderList();return}const old=c.status;if(c.reserved_by&&!sameNick(c.reserved_by,me())){s.value=old;listMsg('Dieser Kandidat ist für '+c.reserved_by+' reserviert.');return}c.status=s.value;if(!await saveCand(c,['status']))c.status=old;renderList()});
  tb.querySelectorAll('[data-me]').forEach(b=>b.onclick=async()=>{b.disabled=true;const c=get(b.dataset.me);await claim(c);renderList()});
  tb.querySelectorAll('[data-de]').forEach(x=>x.onchange=()=>{const c=get(x.dataset.de);c.de=x.checked;saveCand(c,['stats']);renderList()});
  tb.querySelectorAll('[data-nt]').forEach(s=>{s.oninput=()=>{get(s.dataset.nt).note=s.value;if(!SHARED)persist()};s.onchange=()=>{const c=get(s.dataset.nt);if(!c)return;c.note=s.value;saveCand(c,['note'])}});
  tb.querySelectorAll('[data-del]').forEach(b=>{let armed=false;b.onclick=async()=>{if(!armed){armed=true;b.textContent='Sicher?';setTimeout(()=>{armed=false;b.textContent='Entfernen'},3000);return}
    const id=+b.dataset.del,c=get(id);if(c?.reserved_by&&!sameNick(c.reserved_by,me())){listMsg('Dieser Kandidat ist für '+c.reserved_by+' reserviert.');return}
    // Nicht löschen, sondern aussortieren: Gelöschte Spieler tauchten sonst beim nächsten Scout wieder in den Vorschlägen auf.
    try{if(!c)return;if(!me())throw new Error('Bitte zuerst deinen WoT-Namen hinterlegen.');
      if(SHARED){if(!c.updated_at)throw new Error('Bitte Kandidatenliste neu laden.');
        const rows=await sb('PATCH','?id=eq.'+encodeURIComponent(id)+'&updated_at=eq.'+encodeURIComponent(c.updated_at),{status:'Aussortiert',updated_by:me()},'return=representation');
        if(!Array.isArray(rows)||!rows.length){await syncList();renderList();throw new Error('Kandidat wurde inzwischen geändert. Bitte erneut prüfen.')}
        upsertCandidateState(fromRow(rows[0]));
      }else upsertCandidateState({...c,status:'Aussortiert',reserved_by:null,reserved_at:null,updated_by:me(),updated_at:new Date().toISOString()});
      renderList();listMsg(c.name+' wurde aussortiert und taucht nicht mehr in den Vorschlägen auf. Über den Statusfilter „Aussortiert“ findest du ihn wieder.');
    }catch(e){listMsg(e.message)}}});
}

function renderOverview(){
  $('overview-profile').textContent=me()?'Deine Aufgaben und der Fortschritt des Teams · '+me():'Trage deinen Namen unter Einstellungen ein, um deine Aufgaben zu sehen.';
  const warning=$('workflow-warning');warning.hidden=!SHARED||workflowReady;
  warning.textContent=!listLoaded?'Gemeinsame Kandidatenliste noch nicht geladen. Prüfe bei Bedarf das Clan-Passwort.':'Reservierungen und Verlauf werden nach Aktivierung der Supabase-Erweiterung verfügbar.';
  const all=cands.filter(c=>c.status!=='Aussortiert');
  const metrics=[
    ['Meine Reservierungen',all.filter(c=>sameNick(c.reserved_by,me())).length,'reserved',''],
    ['Meine Kontakte',all.filter(c=>sameNick(c.contacted_by,me())).length,'mine',''],
    ['Meine Nachfass-Fälle',all.filter(c=>sameNick(c.contacted_by,me())&&needsFollowup(c)).length,'mine',FOLLOWUP_FILTER],
    ['Meine Gespräche',all.filter(c=>sameNick(c.contacted_by,me())&&c.status==='Im Gespräch').length,'mine','Im Gespräch'],
    ['Meine Aufnahmen',all.filter(c=>sameNick(c.contacted_by,me())&&c.status==='Aufgenommen').length,'mine','Aufgenommen'],
    ['Ohne Zuordnung',all.filter(c=>!c.reserved_by&&!c.contacted_by&&c.status==='Neu').length,'free','Neu']
  ];
  $('personal-metrics').innerHTML=metrics.map(([label,count,owner,status])=>'<button class="metric personal-metric" data-owner="'+owner+'" data-filter-status="'+esc(status)+'"'+((!me()&&owner!=='free')||(!workflowReady&&owner==='reserved')?' disabled':'')+'><span class="metric-label">'+esc(label)+'</span><strong class="metric-value">'+(listLoaded?fmt(count):'–')+'</strong></button>').join('');
  $('personal-metrics').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    $('owner-filter').value=b.dataset.owner;$('flt').value=b.dataset.filterStatus;$('candidate-query').value='';$('joined-only').checked=false;tab('list')
  });
  const grouped=new Map();
  for(const c of cands){if(!c.contacted_by)continue;const key=c.contacted_by.toLowerCase(),a=grouped.get(key)||{name:c.contacted_by,total:0,open:0,joined:0};a.total++;if(['Angeschrieben','Im Gespräch','Probezeit'].includes(c.status))a.open++;if(c.status==='Aufgenommen')a.joined++;grouped.set(key,a)}
  const recruiters=[...grouped.values()].sort((a,b)=>b.joined-a.joined||b.total-a.total||a.name.localeCompare(b.name));
  const team=recruiters.reduce((a,b)=>({name:'Team gesamt',total:a.total+b.total,open:a.open+b.open,joined:a.joined+b.joined}),{name:'Team gesamt',total:0,open:0,joined:0});
  let overviewRows=[team,...recruiters];try{if(ops)overviewRows=ops.groupInvitations(cands,wgInviteCache,isSolxMember)}catch{}
  $('recruiter-stats').innerHTML=listLoaded?overviewRows.map(a=>'<tr><td class="recruiter-name">'+esc(a.name)+'</td><td>'+fmt(a.total)+'</td><td>'+fmt(a.open)+'</td><td>'+fmt(a.joined)+'</td><td>'+ (a.total?fmt(a.joined/a.total*100,1)+' %':'–')+'</td>'+['invites','pending','accepted','expired','declined','unknown'].map(k=>'<td>'+fmt(a[k])+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="11" class="note">Liste nicht geladen.</td></tr>';
  try{renderWgSyncControls()}catch{}
}
let historyRequest=0;
function historyChange(e){
  if(e.operation==='INSERT')return 'Zur Liste · '+(e.new_status||'Neu')+(e.new_contacted_by?' · angeschrieben von '+e.new_contacted_by:'');
  if(e.operation==='DELETE')return 'Entfernt';
  const parts=[];
  if(e.old_status!==e.new_status)parts.push((e.old_status||'–')+' → '+(e.new_status||'–'));
  if(e.old_contacted_by!==e.new_contacted_by)parts.push(e.new_contacted_by?'Angeschrieben von '+e.new_contacted_by:'Kontaktzuordnung entfernt');
  if(e.old_reserved_by!==e.new_reserved_by)parts.push(e.new_reserved_by?'Reserviert für '+e.new_reserved_by:'Reservierung freigegeben');
  return parts.join(' · ')||'Geändert';
}
async function loadHistory(){
  const req=++historyRequest;$('history-all').hidden=!historyFilter;
  if(!SHARED||!workflowReady){$('history-rows').innerHTML='';$('history-status').textContent='Gemeinsamer Verlauf noch nicht verfügbar.';return}
  $('history-status').textContent='Verlauf wird geladen …';$('history-rows').innerHTML='';
  try{
    const rows=await workflowRequest('candidate_history?select=*&order=event_id.desc&limit=100'+(historyFilter?'&candidate_id=eq.'+encodeURIComponent(historyFilter.id):''));
    if(req!==historyRequest)return;
    if(!Array.isArray(rows))throw new Error('Verlauf nicht verfügbar.');
    $('history-status').textContent=(historyFilter?historyFilter.name+' · ':'')+(rows.length?'Letzte '+rows.length+' Ereignisse':'Noch keine Ereignisse seit Aktivierung der Erweiterung.');
    $('history-rows').innerHTML=rows.map(e=>'<tr><td>'+esc(new Date(e.changed_at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}))+'</td><td class="recruiter-name">'+esc(e.candidate_name)+'</td><td class="recruiter-name">'+esc(e.actor||'–')+'</td><td>'+esc(historyChange(e))+'</td></tr>').join('');
  }catch(e){if(req===historyRequest)$('history-status').textContent=e.message}
}
$('history-all').onclick=()=>{historyFilter=null;loadHistory()};
$('overview-reload').onclick=async()=>{await syncList();renderOverview();loadHistory()};

$('reload').onclick=async()=>{await syncList();renderList()};
const editingList=()=>!!document.activeElement?.matches('#ctable input, #ctable select');
setInterval(()=>{if(!SHARED||document.hidden)return;if($('list').classList.contains('on')&&!editingList())syncList().then(()=>{if(!editingList())renderList()});else if($('overview').classList.contains('on'))syncList().then(()=>{renderOverview();loadHistory()})},30000);
$('refresh').onclick=async()=>{
  // Abgeschlossene Kandidaten auslassen: Speichern würde ihre 60-Tage-Wiedervorlage neu starten.
  const ids=cands.filter(c=>c.status!=='Aussortiert'&&!REVISIT_STATUS.includes(c.status)).map(c=>c.id);
  if(!ids.length)return;const b=$('refresh');b.disabled=true;b.textContent='Lädt …';
  try{const fresh=await fetchByIds(ids,listMsg),updated=[];
    const keep=['status','note','contacted_by','contacted_at','added_by','added','de'];
    for(const p of fresh){const c=cands.find(x=>x.id===p.id);if(!c)continue;const k={};keep.forEach(x=>k[x]=c[x]);Object.assign(c,recentView({...allTier10View(c),...p}),{clanAct:clanOf(p)},k);updated.push(c)}
    persist();
    if(SHARED){for(let i=0;i<updated.length;i+=6)await Promise.all(updated.slice(i,i+6).map(c=>sb('PATCH','?id=eq.'+encodeURIComponent(c.id),{stats:toRow(c).stats,updated_by:me()||null},'return=minimal')));await syncList();}
    listMsg('Stats aktualisiert.');renderList()}
  catch(e){listMsg(e.message)}
  b.disabled=false;b.textContent='Stats aktualisieren';
};
async function copy(t,el){try{await navigator.clipboard.writeText(t);el.textContent='Kopiert.'}catch{el.textContent='Kopieren nicht erlaubt, bitte markieren und Strg+C.'}}
$('exp').onclick=()=>{const t=JSON.stringify(cands);$('io').value=t;copy(t,$('iost'))};
$('imp').onclick=async()=>{try{const arr=JSON.parse($('io').value);if(!Array.isArray(arr))throw 0;let n=0;for(const p of arr){if(p&&p.id&&p.name&&!cands.some(c=>c.id===p.id)){cands.push(p);n++;if(SHARED)await saveCand(p)}}persist();renderList();$('iost').textContent=`${n} Kandidaten übernommen.`}catch{$('iost').textContent='Der Text ist keine gültige Kandidatenliste.'}};


/* Nachricht: exactly three editable templates; no game interaction or automatic sending. */
let texts=load('texts',{});
if(texts['Im Clan']==null&&texts['Spieler in anderem Clan']!=null)texts['Im Clan']=texts['Spieler in anderem Clan'];
if(texts['Nachhacken']==null&&texts['Nachfassen']!=null)texts['Nachhacken']=texts['Nachfassen'];
// Migrate the old SOLX invite only; preserve custom wording and other invite links.
for(const key of Object.keys(texts))if(typeof texts[key]==='string')texts[key]=texts[key].replace(/https:\/\/discord\.gg\/BCSJ73JzH(?![A-Za-z0-9_-])/g,'https://discord.gg/NCczEGVYXy');
// Upgrade unchanged legacy templates after the invite migration; custom texts remain untouched.
const normalizeTemplate=t=>String(t).replace(/\s+/g,' ').trim();
for(const key of Object.keys(LEGACY_RECRUITMENT_DEFAULTS))if(typeof texts[key]==='string'&&LEGACY_RECRUITMENT_DEFAULTS[key].some(t=>normalizeTemplate(t)===normalizeTemplate(texts[key])))delete texts[key];
save('texts',texts);
const templateFor=p=>p?.clan?'Im Clan':'Clanlos';
const templateText=k=>texts[k]??(k==='Clanlos'?DRAFT_CLANLESS:TPL[k])??'';
const textFor=(p,k)=>String(templateText(k)).replaceAll('{name}',p?.name||'Spieler').replaceAll('{dpg}',p?.mdpg!=null?fmt(p.mdpg):'deinem');
async function readRecruitmentCompatibility(){
  const el=$('recruitment-compatibility-status');if(!el)return;
  try {
    const response=await fetch('https://raw.githubusercontent.com/Anno2003-TM/Mods-WOT-Anno/recruitment-status/recruitment-status.json',{cache:'no-store'});
    if(!response.ok)throw new Error('status');
    const d=await response.json(),version=/^\d+(?:\.\d+){3}$/.test(d.wot_version||'')?d.wot_version:'unbekannt';
    const build=/^\d+$/.test(d.client_build||'')?' · Build '+d.client_build:'';
    if(d.state==='compatible')el.textContent='GitHub-Kompatibilitätscheck: WoT '+version+build+' – Chat-Schnittstellen unverändert.';
    else if(d.state==='needs-review')el.textContent='WoT '+version+build+' – Chat-Schnittstellen geändert; ein geprüftes Mod-Update ist erforderlich.';
    else el.textContent='WoT '+version+' – GitHub wartet auf die Chat-Schnittstellenprüfung vom PC.';
  }catch{el.textContent='GitHub-Kompatibilitätsstatus derzeit nicht verfügbar. Das Setup prüft weiterhin die lokale WoT-Version.';}
}
const inviteChannel='solx-clan-invite-v1';
const ops=globalThis.SOLXOps;
const opsCache=key=>{const v=load(key,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
let wgInviteCache=opsCache('wg-invite-status-v1'),wgInviteAttempts=opsCache('wg-invite-checked-v1');
let inviteExtensionVersion=null,wgSyncBusy=false,wgSyncLast=0,wgSyncReply=null;
let wgAuto=load('wg-invite-auto-v1',false)===true;
const inviteBadge=c=>{
  try{const v=ops?.inviteView(c,wgInviteCache,isSolxMember(c));if(!v?.known)return '';
    const r=v.receipt,detail=r?'WG · '+r.inviter+' · '+r.invitedAt.replace('T',' ')+(r.expiry?' · Frist '+r.expiry.replace('T',' '):'')+' · Geprüft '+new Date(r.checkedAt).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'Bestätigter Versand in der Kandidatenliste; WG-Abgleich noch offen.';
    return '<span class="invite-state invite-state-'+esc(v.state)+'" title="'+esc(detail)+'">'+esc(v.label)+'</span>';
  }catch{return '';}
};
function renderWgSyncControls(){
  const b=$('wg-invite-sync'),auto=$('wg-invite-auto');if(!b||!auto)return;
  const capable=inviteExtensionReady&&inviteVersionOlder(inviteExtensionVersion,'0.1.4')===false;
  b.disabled=!capable||!listLoaded||wgSyncBusy;auto.disabled=!capable;auto.checked=wgAuto;
  if(!capable)$('wg-invite-sync-status').textContent='Für den lesenden WG-Abgleich wird Browser-Erweiterung v0.1.4 oder neuer benötigt.';
}
async function syncWgInvitations(manual=false){
  if(!ops||!inviteExtensionReady||inviteVersionOlder(inviteExtensionVersion,'0.1.4')!==false||!listLoaded||wgSyncBusy||document.hidden||!$('overview').classList.contains('on'))return;
  if(!manual&&(!wgAuto||Date.now()-wgSyncLast<5*60000))return;
  if(Date.now()-wgSyncLast<30000||draftPending.size)return;
  const snapshot=new Map(cands.filter(c=>/^[A-Za-z0-9_-]{2,24}$/.test(c.name||'')&&Number.isSafeInteger(Number(c.id))&&Number(c.id)>0).map(c=>[String(c.id),{id:c.id,name:c.name}]));
  const tasks=[...snapshot.values()].filter(c=>Date.now()-Number(wgInviteAttempts[String(c.id)]||0)>45*60000).slice(0,400).map(c=>({account:String(c.id),name:c.name}));
  if(!tasks.length){$('wg-invite-sync-status').textContent='Kandidaten wurden kürzlich geprüft.';return;}
  wgSyncBusy=true;wgSyncLast=Date.now();renderWgSyncControls();$('wg-invite-sync-status').textContent='WG-Einladungen werden im Hintergrund gelesen …';
  try{
    const requestId=crypto.randomUUID();
    const result=await new Promise(resolve=>{const timer=setTimeout(()=>{wgSyncReply=null;resolve({state:'blocked',message:'Zeitlimit beim WG-Abgleich.'})},70000);
      wgSyncReply={id:requestId,done:r=>{clearTimeout(timer);wgSyncReply=null;resolve(r)}};
      window.postMessage({channel:inviteChannel,type:'status-query',requestId,tasks},location.origin);
    });
    if(result?.state!=='ok')throw new Error(result?.message||'WG-Status nicht bestätigt.');
    let verified=0;
    for(const raw of Array.isArray(result.records)?result.records:[]){
      const current=cands.find(c=>String(c.id)===String(raw?.account)),original=snapshot.get(String(raw?.account));
      if(!original||!current||!sameNick(current.name,original.name))continue;
      const r=ops.normalizeReceipt(raw,current);if(!r)continue;
      wgInviteCache[r.account]=ops.mergeReceipt(wgInviteCache[r.account],r);verified++;
    }
    for(const id of Array.isArray(result.attempted)?result.attempted:[])if(snapshot.has(String(id)))wgInviteAttempts[String(id)]=Date.now();
    // Keep only existing candidates; no mutation or database write of candidate status.
    for(const id of Object.keys(wgInviteCache))if(!snapshot.has(id))delete wgInviteCache[id];
    for(const id of Object.keys(wgInviteAttempts))if(!snapshot.has(id))delete wgInviteAttempts[id];
    save('wg-invite-status-v1',wgInviteCache);save('wg-invite-checked-v1',wgInviteAttempts);
    $('wg-invite-sync-status').textContent=verified+' Einladungen verifiziert · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'+(result.partial?' · Teilabgleich; weitere Einträge folgen.':' · Nur belegte WG-Zustände übernommen.');
  }catch(e){$('wg-invite-sync-status').textContent='WG-Statusabgleich: '+e.message+' Letzter bestätigter Stand bleibt erhalten.';}
  finally{wgSyncBusy=false;renderWgSyncControls();if($('overview').classList.contains('on'))renderOverview();else if($('list').classList.contains('on')&&!document.activeElement?.matches('#ctable input,#ctable select'))renderList();}
}
if($('wg-invite-sync'))$('wg-invite-sync').onclick=()=>{wgAuto=true;save('wg-invite-auto-v1',true);syncWgInvitations(true).catch(()=>{})};
if($('wg-invite-auto'))$('wg-invite-auto').onchange=e=>{wgAuto=e.target.checked;save('wg-invite-auto-v1',wgAuto);if(wgAuto)syncWgInvitations(true).catch(()=>{})};
setInterval(()=>{try{syncWgInvitations().catch(()=>{})}catch{}},60000);

let inviteExtensionReady=false;
// The page declares the current ZIP version; the installed content script only
// reports its own manifest version. No remote code, permissions or updater process.
function parseInviteVersion(value){
  if(typeof value!=='string'||!/^\d{1,5}(?:\.\d{1,5}){0,3}$/.test(value))return null;
  const parts=value.split('.').map(Number);
  if(parts.some(n=>n>65535))return null;
  return [...parts,0,0,0,0].slice(0,4);
}
function inviteVersionOlder(installed,latest){
  const a=parseInviteVersion(installed),b=parseInviteVersion(latest);
  if(!a||!b)return null;
  for(let i=0;i<4;i++){if(a[i]!==b[i])return a[i]<b[i];}
  return false;
}
function updateInviteDownload(installed){
  const link=document.getElementById('invite-download'),status=document.getElementById('invite-version-status');
  if(!link||!status)return;
  const latest=link.dataset.latestVersion,older=inviteVersionOlder(installed,latest);
  if(!parseInviteVersion(latest))return;
  const known=older!==null,update=older===true||!known;
  link.dataset.update=update?'true':'false';
  link.textContent=update?'Erweiterung aktualisieren':'Browser-Erweiterung';
  const detail=known?(older?'Installiert: v'+installed+' · Update v'+latest+' verfügbar':'Installiert: v'+installed+' · Aktuell'):'Erweiterung erkannt · Version unbekannt; bitte einmal auf v'+latest+' aktualisieren';
  status.textContent=detail;
  link.title=detail+' · ZIP herunterladen';
  link.setAttribute('aria-label',detail+' · ZIP herunterladen');
}
const invitePendingReplies=new Map();
const inviteAttemptKey='clan-invite-attempts-v1';
const inviteMarker='WG-Claneinladung bestätigt';
function inviteAttempts(){return load(inviteAttemptKey,{})||{}}
function rememberInvite(id,state){const a=inviteAttempts();if(state)a[id]={state,at:Date.now()};else delete a[id];save(inviteAttemptKey,a)}
function inviteAlready(p){const entry=cands.find(c=>String(c.id)===String(p.id));return String(entry?.note||p.note||'').includes(inviteMarker)||!!inviteAttempts()[String(p.id)];}
function inviteBtn(p,source){
  if(p?.clan!==null||isSolxMember(p))return '';
  const entry=cands.find(c=>String(c.id)===String(p.id));
  if(recruitment.blocked(entry||p,me())||isRevisit(entry))return '';
  if(inviteAlready(p)){
    const attempt=inviteAttempts()[String(p.id)]?.state;
    if(String(entry?.note||p.note||'').includes(inviteMarker)||attempt==='sent')return '<button class="btn alt clan-invite" disabled> Eingeladen</button>';
    if(attempt==='pending'&&draftPending.has(String(p.id)))return '<button class="btn alt clan-invite" disabled>Wird gesendet …</button>';
    const link='https://eu.wargaming.net/clans/wot/search/?language=de#wgsearch&type=accounts&search='+encodeURIComponent(p.name)+'&account_id='+encodeURIComponent(p.id)+'&limit=10';
    return `<a class="btn alt clan-invite" href="${esc(link)}" target="_blank" rel="noopener" title="Unklarer Versandstatus. Direkt im Portal prüfen, ohne automatisch erneut zu senden.">Einladung prüfen</a>`;
  }
  return `<button class="btn alt clan-invite" data-clan-invite="${esc(p.id)}" data-wot-source="${esc(source)}" title="Eine einzelne Einladung mit der Clanlos-Vorlage über die WG-Webseite senden">Zum Clan einladen</button>`;
}
window.addEventListener('message',e=>{
  const m=e.data;if(e.source!==window||e.origin!==location.origin||m?.channel!==inviteChannel)return;
  if(m.type==='ready'){inviteExtensionReady=true;inviteExtensionVersion=m.version;updateInviteDownload(m.version);try{renderWgSyncControls()}catch{}return;}
  if(m.type==='status-result'&&wgSyncReply?.id===m.requestId){wgSyncReply.done(m.result);return;}
  if(m.type==='result')invitePendingReplies.get(m.requestId)?.(m.result);
});
window.postMessage({channel:inviteChannel,type:'ping'},location.origin);
function requestClanInvite(p,text){
  return new Promise(resolve=>{
    const requestId=crypto.randomUUID();
    const done=r=>{clearTimeout(timer);invitePendingReplies.delete(requestId);resolve(r&&['sent','blocked','unknown'].includes(r.state)?r:{state:'unknown',message:'Versandstatus unbekannt. Bitte im WG-Portal prüfen.'})};
    const timer=setTimeout(()=>done({state:'unknown',message:'Keine Rückmeldung vom WG-Portal. Bitte dort prüfen; nicht erneut senden.'}),65000);
    invitePendingReplies.set(requestId,done);
    window.postMessage({channel:inviteChannel,type:'send',requestId,account:String(p.id),name:p.name,text},location.origin);
  });
}
async function recordClanInvite(p,actor){
  const id=String(p.id);let c=cands.find(x=>String(x.id)===id);
  if(!sameNick(me(),actor))throw new Error('Einladung bestätigt, Rekrutierungsprofil wurde geändert. Bitte Liste prüfen.');
  if(SHARED){await syncList();c=cands.find(x=>String(x.id)===id);}
  if(recruitment.ownsReservation(c,actor))await finishDraftReservation(id,false);
  if(SHARED)await syncList();
  c=cands.find(x=>String(x.id)===id);
  if(!c||!sameNick(c.contacted_by,actor)||c.status==='Neu')throw new Error('Einladung bestätigt, aber „Angeschrieben“ konnte nicht gespeichert werden. Bitte Liste prüfen.');
  if(!String(c.note||'').includes(inviteMarker)){
    const msg=inviteMarker+' ('+new Date().toLocaleString('de-DE')+' · '+actor+')';
    const note=String(c.note||'')+(c.note?'\n':'')+msg;
    if(note.length>2000)throw new Error('Einladung bestätigt, aber die Notiz ist voll. Bestehende Notiz wurde nicht verändert.');
    if(SHARED){
      if(!c.updated_at)throw new Error('Einladung bestätigt, Kandidatenliste bitte neu laden.');
      const rows=await sb('PATCH','?id=eq.'+encodeURIComponent(id)+'&updated_at=eq.'+encodeURIComponent(c.updated_at),{note,updated_by:actor},'return=representation');
      if(!Array.isArray(rows)||!rows.length)throw new Error('Einladung bestätigt, aber Notiz wurde gleichzeitig geändert. Bitte Liste prüfen.');
      upsertCandidateState(fromRow(rows[0]));
    }else{c.note=note;persist();}
  }
}
function draftBtn(p,source){
  const entry=cands.find(c=>String(c.id)===String(p.id));if(isRevisit(entry))return '<button class="btn alt" disabled title="Wiedervorlage: Kandidatenstatus zuerst in der Liste wieder öffnen">In WoT öffnen</button>';if(recruitment.blocked(entry||p,me())||isSolxMember(p))return '';
  return `<button class="btn alt" data-wot-draft="${esc(p.id)}" data-wot-source="${esc(source)}" title="Spieler für dich reservieren und ungesendeten Chatentwurf in WoT öffnen">In WoT öffnen</button>`;
}
function draftUri(p,text){
  if(!p||!Number.isInteger(Number(p.id))||Number(p.id)<=0||Number(p.id)>2147483647||!(/^[A-Za-z0-9_-]{2,24}$/).test(String(p.name)))throw new Error('Bitte einen eindeutig bekannten WoT-Spieler auswählen.');
  const draft=String(text??'').replace(/\s+/g,' ').trim();
  if(!draft||draft.length>512||/[\x00-\x1f\x7f-\x9f]/.test(draft))throw new Error('Der Text muss 1 bis 512 Zeichen lang sein. Bitte unter Nachricht die Vorlage kürzen.');
  return 'solx-draft://open?account='+encodeURIComponent(p.id)+'&name='+encodeURIComponent(p.name)+'&text='+encodeURIComponent(draft);
}

const draftPending=new Set();
function draftNotice(text,error=false){candidateMsg(text,error);$('mst').textContent=text;$('mst').classList.toggle('bad',error)}
function refreshDraftViews(){
  if($('scout').classList.contains('on'))renderScout();
  else if($('list').classList.contains('on'))renderList();
  else if($('check').classList.contains('on'))renderResults();
}
function reservationCandidate(p,actor){
  const n=recentView(p),stamp=new Date().toISOString();
  return {...n,clanAct:clanOf(n),status:'Neu',note:'',added:Date.now(),added_by:actor,updated_by:actor,updated_at:stamp,contacted_by:null,contacted_at:null,reserved_by:actor,reserved_at:stamp};
}
async function openReservedDraft(p,text,kind="chat"){
  const inviting=kind==="invite";
  const id=String(p?.id),actor=me(),origin=document.querySelector('section.on')?.id;
  if(draftPending.has(id))return;
  let uri;
  try{
    uri=draftUri(p,text); // validate text and recipient before reserving
    if(inviting){
      if(!inviteExtensionReady)throw new Error('Bitte die Browser-Erweiterung SOLX Clan-Einladungen oben im Menü herunterladen, installieren und diese Seite neu laden.');
      if(p.clan!==null||inviteAlready(p))throw new Error('Einladung nicht möglich oder bereits ausgelöst. Bitte den WG-Status prüfen.');
      text=String(text).trim();if(!text||text.length>500)throw new Error('Die Clanlos-Vorlage darf für eine WG-Einladung maximal 500 Zeichen haben.');
    }
    if(isSolxMember(p))throw new Error('Dieser Spieler ist bereits bei SOLX.');
    if(!/^[A-Za-z0-9_-]{2,24}$/.test(actor))throw new Error('Bitte zuerst einen gültigen WoT-Namen hinterlegen.');
    if(SHARED&&!$('ckey').value.trim())throw new Error('Bitte zuerst das Clan-Passwort hinterlegen.');
  }catch(e){draftNotice(e.message,true);return;}
  draftPending.add(id);
  const local=()=>cands.find(c=>String(c.id)===id),known=!!local(),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4500);
  const ensureActor=()=>{if(!sameNick(me(),actor))throw new Error('Dein Rekrutierungsprofil wurde geändert. Bitte erneut versuchen.')};
  const normalize=(rows,allowEmpty=false)=>{if(rows===null&&allowEmpty)return null;if(!Array.isArray(rows))throw new Error('Reservierungsstatus nicht bestätigt. Bitte erneut versuchen.');return rows[0]?fromRow(rows[0]):null};
  const read=async()=>{ensureActor();return SHARED?normalize(await sb('GET','?id=eq.'+encodeURIComponent(id)+'&select=*',null,undefined,controller.signal)):local()||null};
  const insert=async()=>{
    ensureActor();
    const c=reservationCandidate(p,actor);
    if(!SHARED){if(local())return null;return c;}
    const row={...toRow(c),reserved_by:actor,reserved_at:c.reserved_at};
    // Insert and reserve atomically. Ignore duplicate IDs; never overwrite another contact.
    return normalize(await sb('POST','?on_conflict=id',[row],'resolution=ignore-duplicates,return=representation',controller.signal),true);
  };
  const reserve=async()=>{
    ensureActor();
    if(SHARED)return normalize(await workflowRequest('rpc/solx_reserve_candidate','POST',{p_id:Number(id),p_actor:actor,p_release:false},controller.signal),true);
    const c=local();return c&&c.status==='Neu'&&!c.reserved_by&&!c.contacted_by?{...c,reserved_by:actor,reserved_at:new Date().toISOString(),updated_by:actor}:null;
  };
  try{
    if(inviting){
      const live=(await accInfo([id],'nickname,clan_id'))[id];
      if(!live||!sameNick(live.nickname,p.name)||!Object.prototype.hasOwnProperty.call(live,'clan_id')||!(live.clan_id===null||live.clan_id===0))throw new Error('Die WG-API bestätigt den Spieler nicht eindeutig als clanlos. Keine Einladung gesendet.');
    }
    const result=await recruitment.reserveForDraft({actor,known,read,insert,reserve,onObserved:upsertCandidateState});
    ensureActor();
    if(inviting){
      clearTimeout(timeout);
      if(document.querySelector('section.on')?.id!==origin){draftNotice('Reserviert – Einladung nicht ausgelöst, da die Ansicht gewechselt wurde.');refreshDraftViews();return;}
      if(String(result.entry?.note||'').includes(inviteMarker))throw new Error('Einladung bereits gespeichert.');
      // Remember before sending; unknown outcomes never get retried automatically.
      rememberInvite(id,'pending');draftNotice('Einladung wird über das WG-Portal gesendet …');refreshDraftViews();
      const response=await requestClanInvite(p,text);
      if(response.state==='blocked'){rememberInvite(id,null);draftNotice(response.message,true);return;}
      if(response.state==='sent'){
        rememberInvite(id,'sent');await recordClanInvite(p,actor);draftNotice(p.name+' wurde eingeladen und automatisch als angeschrieben gespeichert.');
      }else{rememberInvite(id,'unknown');draftNotice(response.message,true);}
      return;
    }
    const msg=result.status==='reserved'?'Für dich reserviert. WoT-Chat wird geöffnet. Empfänger und Text prüfen, selbst Enter drücken und danach als angeschrieben markieren.':'Bereits dein Kontakt. Entwurf prüfen und selbst Enter drücken.';
    if(document.querySelector('section.on')?.id!==origin){draftNotice(result.status==='reserved'?'Für dich reserviert – in der Kandidatenliste kannst du den Entwurf erneut öffnen.':'Kontakt bestätigt. Öffne den Entwurf erneut.');refreshDraftViews();return;}
    draftNotice(msg);
    // Browser protocol handoff only after the explicit click AND confirmed ownership, never send.
    window.location.href=uri;
    refreshDraftViews();
  }catch(e){
    draftNotice(controller.signal.aborted?'Reservierung nicht rechtzeitig bestätigt. Bitte erneut klicken; eine bereits gespeicherte Reservierung bleibt bei dir.':e.message,true);
    refreshDraftViews();
    if(SHARED)syncScoutWorkflow(true);
  }finally{clearTimeout(timeout);draftPending.delete(id);if(inviting)refreshDraftViews();}
}
function reservedActions(p){
  const entry=cands.find(c=>String(c.id)===String(p.id));
  if(!recruitment.ownsReservation(entry,me()))return '';
  return '<button class="btn alt scout-contact" data-reserved-action="claim" data-reserved-id="'+esc(p.id)+'" title="Erst nach dem manuellen Senden">Angeschrieben</button><button class="btn alt" data-reserved-action="release" data-reserved-id="'+esc(p.id)+'">Freigeben</button>';
}
const reservationActionsPending=new Set();
async function finishDraftReservation(id,release){
  if(reservationActionsPending.has(id))return;
  reservationActionsPending.add(id);
  const actor=me(),entry=cands.find(c=>String(c.id)===id);
  try{
    if(!recruitment.ownsReservation(entry,actor))throw new Error('Diese Reservierung gehört nicht mehr dir.');
    let c;
    if(SHARED){
      const rows=release?await workflowRequest('rpc/solx_reserve_candidate','POST',{p_id:Number(id),p_actor:actor,p_release:true}):await workflowRequest('rpc/solx_claim_candidate','POST',{p_id:Number(id),p_actor:actor,p_status:'Neu',p_force_status:true});
      if(!Array.isArray(rows)||!rows.length){await syncList();throw new Error('Der Kandidat wurde inzwischen geändert. Bitte neu prüfen.')}
      c=fromRow(rows[0]);
    }else c={...entry,status:release?'Neu':'Angeschrieben',reserved_by:null,reserved_at:null,contacted_by:release?null:actor,contacted_at:release?null:new Date().toISOString(),updated_by:actor,updated_at:new Date().toISOString()};
    upsertCandidateState(c);
    candidateMsg(release?'Reservierung freigegeben. Der Spieler bleibt unzugeordnet in der Kandidatenliste.':c.name+' wurde als angeschrieben von '+actor+' gespeichert.');
  }catch(e){candidateMsg(e.message,true)}
  finally{reservationActionsPending.delete(id);refreshDraftViews();}
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-reserved-action]');if(action&&e.isTrusted){if(action.disabled)return;action.disabled=true;finishDraftReservation(action.dataset.reservedId,action.dataset.reservedAction==='release').finally(()=>{action.disabled=false});return;}
  const b=e.target.closest('[data-wot-draft],[data-clan-invite]');if(!b||!e.isTrusted||b.disabled)return;
  const inviting=b.hasAttribute('data-clan-invite');
  const source=b.dataset.wotSource==='results'?last:b.dataset.wotSource==='list'?cands:(scout?.candidates||[]);
  const p=source.find(x=>String(x.id)===(inviting?b.dataset.clanInvite:b.dataset.wotDraft));
  if(!p||!Object.prototype.hasOwnProperty.call(p,'clan')){candidateMsg('Clanzugehörigkeit nicht bekannt. Bitte Spieler neu prüfen.',true);return;}
  b.disabled=true;openReservedDraft(p,textFor(p,inviting?"Clanlos":templateFor(p)),inviting?"invite":"chat").finally(()=>{b.disabled=false;});
});
function knownPlayers(){return [...last,...(scout?.candidates||[]),...cands]}
function knownPlayer(n){return knownPlayers().find(p=>String(p.name).toLowerCase()===String(n).trim().toLowerCase())}
function cpBtns(p){return `<button class="cp" data-cpn="${esc(p.name)}" title="Namen kopieren">Name kopieren</button>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-cpn],[data-cpt]');if(!b)return;
  const t=b.dataset.cpt?(texts[b.dataset.cpt]??TPL[b.dataset.cpt]).replaceAll('{name}',b.dataset.cpn2||'').replaceAll('{dpg}',''):b.dataset.cpn;
  const old=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='✓ kopiert'}catch{b.textContent='geht nicht'}setTimeout(()=>b.textContent=old,1500)});

$('mtpl').innerHTML=Object.keys(TPL).map(k=>`<option>${esc(k)}</option>`).join('');
const curTpl=()=>$('mtpl').value;
let lastMessageTarget='';
function renderMsg(){
  const names=[...new Set(knownPlayers().map(c=>c.name))];
  $('mlist').innerHTML=names.map(n=>`<option value="${esc(n)}">`).join('');
  if(!$('mtext').dataset.k||$('mtext').dataset.k!==curTpl()){$('mtext').value=templateText(curTpl());$('mtext').dataset.k=curTpl()}
  prev();
}
function prev(){
  const n=$('mname').value.trim(),p=knownPlayer(n);
  $('mprev').textContent=$('mtext').value.replaceAll('{name}',n||'Spieler').replaceAll('{dpg}',p?.mdpg!=null?fmt(p.mdpg):'deinem');
}
function selectMessageTarget(){
  const p=knownPlayer($('mname').value);
  if(p&&String(p.id)!==lastMessageTarget){lastMessageTarget=String(p.id);$('mtpl').value=templateFor(p);renderMsg();}
  else{if(!p)lastMessageTarget='';prev();}
}
$('mtpl').onchange=renderMsg;$('mname').oninput=selectMessageTarget;
$('mtext').oninput=()=>{texts[curTpl()]=$('mtext').value;save('texts',texts);prev()};
$('mreset').onclick=()=>{delete texts[curTpl()];save('texts',texts);$('mtext').dataset.k='';renderMsg()};
$('mcopy').onclick=()=>copy($('mprev').textContent,$('mst'));
$('mopen-wot').onclick=e=>{
  if(!e.isTrusted)return;
  const p=knownPlayer($('mname').value);
  if(!p){$('mst').textContent='Bitte einen bekannten Spieler auswählen oder zuerst den Spieler prüfen.';return;}
  if($('mopen-wot').disabled)return;$('mopen-wot').disabled=true;
  openReservedDraft(p,$('mprev').textContent).finally(()=>{$('mopen-wot').disabled=false});
};


/* Tier-X-Katalog: keine individuelle Auswahl, damit Scout und Spielerprüfung vergleichbar bleiben. */
async function renderMeta(force=false){
  const b=$('mload');b.disabled=true;$('metast').textContent='Lade …';
  try{const t10=await t10Ids(force===true);const ids=Object.keys(t10).sort((x,y)=>t10[x].localeCompare(t10[y]));
    $('metagrid').innerHTML=ids.map(id=>'<span class="note">'+esc(t10[id])+'</span>').join('');
    $('metast').textContent=ids.length+' Tier-X-Panzer werden berücksichtigt.';
  }catch(e){$('metast').textContent=e.message}
  b.disabled=false;
}
$('mload').onclick=()=>renderMeta(true);

/* Clans durchsuchen */
let clanRes=[];
$('cgo').onclick=async()=>{
  const tags=[...new Set($('ctags').value.toUpperCase().split(/[\s,;\[\]]+/).filter(Boolean))].slice(0,20);
  const st=t=>$('cstatus').textContent=t;
  if(!tags.length){st('Bitte mindestens einen Clan-Tag eingeben.');return}
  $('cgo').disabled=true;
  try{
    const ids=[];
    for(const t of tags){st(`Suche [${t}] …`);const j=await api('clans/list/',{search:t,fields:'clan_id,tag',limit:20});const m=(j.data||[]).find(c=>c.tag.toUpperCase()===t);if(m)ids.push(m.clan_id)}
    st('Prüfe Aktivität der Mitglieder …');
    clanRes=await clanActivity(ids);
    const found=new Set(clanRes.map(c=>c.tag.toUpperCase()));const miss=tags.filter(t=>!found.has(t));
    st(`${clanRes.length} Clan(s) geprüft`+(miss.length?`, nicht gefunden: ${miss.join(', ')}`:''));
    renderClans();
  }catch(e){st(e.message)}
  $('cgo').disabled=false;
};
function renderClans(){
  $('cres').innerHTML=[...clanRes].sort((a,b)=>a.pct-b.pct).map(c=>{
    const dead=c.pct<crit.inact;
    return`<div class="card"><div class="row" style="margin-top:0;justify-content:space-between">
     <div><h3 style="font-size:26px">[${esc(c.tag)}] <span class="v ${dead?'ok':'bad'}">${dead?'inaktiv':'aktiv'}</span></h3>${clanNameLine(c)}
     <div class="note">${fmt(c.active)} von ${fmt(c.count)} Mitgliedern haben in den letzten ${fmt(crit.days)} Tagen gespielt · <a href="https://eu.wargaming.net/clans/wot/${c.id}/" target="_blank" rel="noopener">Clanseite</a></div>
     <div class="bar" style="max-width:420px"><i style="width:${c.pct}%"></i></div></div>
     <button class="btn${dead?'':' alt'}" data-cm="${c.id}">Mitglieder prüfen</button></div></div>`}).join('');
  $('cres').querySelectorAll('[data-cm]').forEach(b=>b.onclick=async()=>{
    const c=clanCache.get(+b.dataset.cm);b.disabled=true;
    try{tab('check');status(`Prüfe ${c.count} Mitglieder von [${c.tag}] …`);last=await fetchByIds(c.members);status(`${last.length} Mitglieder von [${c.tag}] geprüft.`);renderResults()}
    catch(e){status(e.message)}
    b.disabled=false;
  });
}

/* Scout-Vorschläge */
let scout=null, scoutEventCursor=null, scoutSyncBusy=false, scoutLastFull=0;
const scoutFingerprint=rows=>JSON.stringify(rows.map(c=>[String(c.id),c.status,c.reserved_by||null,c.contacted_by||null]).sort((a,b)=>a[0].localeCompare(b[0])));
async function syncScoutWorkflow(force=false){
  if(!SHARED||!$('ckey').value.trim()||document.hidden||!$('scout').classList.contains('on')||scoutSyncBusy)return;
  scoutSyncBusy=true;
  const warning=$('scout-sync-note');
  try{
    if(!listLoaded||!workflowReady){
      // Keep old-schema or invalid-key clients from issuing a failing request every three seconds.
      if(!force&&Date.now()-scoutLastFull<30000)return;
      scoutLastFull=Date.now();await syncList();if(!listLoaded||!workflowReady)throw new Error('Live-Abgleich nicht verfügbar.');renderScout();refreshSolxRoster(true);
    }
    const events=await workflowRequest('candidate_history?select=event_id&order=event_id.desc&limit=1');
    if(!Array.isArray(events))throw new Error('Live-Abgleich nicht verfügbar.');
    const marker=String(events[0]?.event_id??'0');
    let changed=marker!==scoutEventCursor;
    // Periodic lightweight reconciliation also catches out-of-order commits and manual DB changes.
    if(force||Date.now()-scoutLastFull>=30000){
      const states=await sbAll('?select=id,status,reserved_by,contacted_by&order=id.asc');
      if(!Array.isArray(states))throw new Error('Kandidatenstatus nicht verfügbar.');
      changed=changed||scoutFingerprint(states)!==scoutFingerprint(cands);scoutLastFull=Date.now();
    }
    if(changed){
      const before=scoutFingerprint(cands);await syncList();if(!listLoaded||!workflowReady)throw new Error('Live-Abgleich nicht verfügbar.');
      if($('scout').classList.contains('on')&&before!==scoutFingerprint(cands))renderScout();
    }
    scoutEventCursor=marker;warning.hidden=true;
  }catch(e){warning.textContent='Live-Abgleich derzeit nicht erreichbar. Vor dem Chatöffnen wird die Reservierung in der Datenbank bestätigt.';warning.hidden=false}
  finally{scoutSyncBusy=false}
}
setInterval(()=>syncScoutWorkflow(),3000);
window.addEventListener('focus',()=>syncScoutWorkflow(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncScoutWorkflow(true)});
async function loadScout(){try{const r=await fetch('scout.json?'+Date.now());if(!r.ok)throw 0;scout=await r.json()}catch{scout={candidates:[],missing:true}}scout.candidates=(scout.candidates||[]).map(p=>({...p,stats_scope:p.stats_scope||scout.stats_scope||LEGACY_SCOPE,recent_scope:p.recent_scope||scout.stats_scope||LEGACY_SCOPE,recent_at:p.recent_at||(hasRecent(p)?scout.observed_at||scout.generated_at:null),recent_at_estimated:!!p.recent_at_estimated||!p.recent_at&&hasRecent(p)}));recentScoutIndex=new Map(scout.candidates.filter(hasRecent).map(p=>[String(p.id),p]));scoutIndex=new Map(scout.candidates.map(p=>[String(p.id),p]));renderScout();loadTomatoCoverage();loadScoutQuality();if($('list').classList.contains('on')&&!document.activeElement?.matches('#ctable input, #ctable select'))renderList();try{globalThis.SOLXOps?.scheduleAudit(scout)}catch{}}
async function loadTomatoCoverage(){
  const el=$('tomato-coverage');try{const r=await fetch('data/tomato-status.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const x=await r.json();const local=x.local??0;if(!Number.isInteger(x.total)||!Number.isInteger(x.ok)||!Number.isInteger(x.pending)||!Number.isInteger(x.unavailable)||!Number.isInteger(local)||x.total!==x.ok+x.pending+x.unavailable+local)return;
  const reason={'missing-key':'API-Schlüssel fehlt','authorization':'API-Zugriff verweigert','deadline':'Zeitgrenze des GitHub-Runners','retry-scheduled':'Wartezeit der API','request-rejected':'API-Anfrage abgelehnt'}[x.status];
  el.textContent='Tomato.gg: '+fmt(x.ok)+' / '+fmt(x.total)+' Antworten'+(local?' · '+fmt(local)+' mit eigenen Recent-Werten / gespeicherten Tomato-Daten':'')+(x.unavailable?' · '+fmt(x.unavailable)+' nicht verfügbar':'')+(x.pending?' · '+fmt(x.pending)+' offen – wird automatisch nachgeholt':' · Abfragen abgeschlossen')+(reason?' · '+reason:'')+(x.wg_missing?' · '+fmt(x.wg_missing)+' Wargaming-Statistiken fehlten':'');el.hidden=false;
  }catch{/* Leave the last confirmed coverage unchanged. */}
}
async function loadScoutQuality(){
  const el=$('scout-quality');if(!el)return;
  try{
    const r=await fetch('data/scout-quality.json?'+Date.now(),{cache:'no-store'});if(!r.ok){if(r.status===404){el.textContent='Scout-Qualitätsprüfung: erster geprüfter Datenstand folgt mit dem nächsten vollständigen Lauf.';el.hidden=false;}return;}
    const q=await r.json();if(!['verified','blocked','pending'].includes(q.status))return;
    const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):null;
    const verified=q.status==='verified'&&q.last_confirmed_at===scout.generated_at;
    const published=date(q.last_published_at),warnings=Array.isArray(q.warnings)?q.warnings:[];
    el.classList.toggle('bad',q.status==='blocked');el.classList.toggle('good',verified);
    el.textContent=verified?'Scout-Qualitätsprüfung bestanden · '+fmt(q.published_candidates)+' Kandidaten'+(date(q.last_confirmed_at)?' · '+date(q.last_confirmed_at):''):
      q.status==='blocked'?'Scout-Qualitätsprüfung: Neuer Stand zurückgehalten – letzter veröffentlichter Stand bleibt erhalten. Automatischer neuer Versuch.':
      q.status==='pending'?'Scout-Qualitätsprüfung: Noch nicht vollständig – letzter Stand bleibt erhalten. Offene Abfragen werden automatisch nachgeholt.':'Scout-Qualitätsprüfung: Stand wird abgeglichen.';
    if(!verified&&published)el.textContent+=' · Datenstand '+published;
    if(Array.isArray(q.issues)&&q.issues.length)el.textContent+=' · '+q.issues.join(' · ');
    if(warnings.length)el.textContent+=' · '+warnings.join(' · ');
    el.hidden=false;
    showScoutAlert(q);
  }catch{}
}
// Deutlicher Hinweis oben auf jeder Seite, wenn der letzte Scout-Lauf nicht veröffentlicht wurde oder die Daten alt sind
const SCOUT_RUN_HOURS_UTC=[2,6,10,14,18,22]; // Hauptlauf 2:07 UTC, sonst Nachhol-Läufe (siehe scout.yml)
function nextScoutRun(now=new Date()){for(let d=0;d<2;d++)for(const h of SCOUT_RUN_HOURS_UTC){const t=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+d,h,7));if(t>now)return t}return null}
function plainIssue(s){s=String(s||'');
  if(/vor Abschluss fehlgeschlagen/i.test(s))return 'Der Lauf wurde vorzeitig beendet (abgebrochen oder Programmfehler).';
  if(/Tomato/i.test(s))return 'tomato.gg hat nicht alle Recent-Werte geliefert.';
  if(/Messzähler|Spielerdaten/i.test(s))return 'Ein Teil der Spielerdaten war unstimmig.';
  if(/Clan/i.test(s))return 'Wargaming hat zu viele Clan-Daten nicht geliefert.';
  if(/WG-API|Abfragen/i.test(s))return 'Zu viele Wargaming-Abfragen sind fehlgeschlagen.';
  if(/Rückgang/i.test(s))return 'Ungewöhnlich wenige Treffer im Vergleich zum letzten Lauf (Schutz vor Fehldaten).';
  return s;}
function showScoutAlert(q){
  const el=$('scout-alert');if(!el||!scout||scout.missing)return;
  const fmtT=v=>new Date(v).toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const ageH=(Date.now()-Date.parse(scout.generated_at))/36e5,failed=q?.status==='blocked'&&Date.parse(q.attempt_at)>Date.parse(scout.generated_at);
  const stale=ageH>30;
  if(!failed&&!stale){el.hidden=true;return}
  const reasons=[...new Set((q?.issues||[]).map(plainIssue))],next=nextScoutRun();
  el.classList.toggle('bad',stale);el.classList.toggle('warn',!stale);
  el.innerHTML='<b>'+(stale?'⚠ Vorschläge sind veraltet':'⚠ Letzter Scout-Lauf nicht veröffentlicht')+'</b> · '+
    (failed&&q.attempt_at?'Versuch vom '+esc(fmtT(q.attempt_at))+(reasons.length?': '+esc(reasons.join(' ')):'')+' · ':'')+
    'Angezeigt wird der Stand vom '+esc(fmtT(scout.generated_at))+(stale?' (über '+Math.floor(ageH)+' Std. alt)':'')+'.'+
    (next?' Nächster automatischer Versuch: '+esc(fmtT(next))+'.':'')+
    ' <a href="https://github.com/Anno2003-TM/Solis-rekrutierung/actions" target="_blank" rel="noopener">Läufe ansehen</a>';
  el.hidden=false;
}
const scoutUndoStack=[];
const undoWindowMs=30000;
function showScoutUndo(){
  const now=Date.now();while(scoutUndoStack.length&&scoutUndoStack[0].expires<=now)scoutUndoStack.shift();
  const entry=scoutUndoStack.at(-1),box=$('scout-undo');box.hidden=!entry;
  if(entry)$('scout-undo-label').textContent=entry.name+' wurde aussortiert.'+(scoutUndoStack.length>1?' · '+scoutUndoStack.length+' Änderungen rückgängig machbar':'');
}
function rememberScoutDismiss(saved,previous){
  if(SHARED&&!saved.updated_at)return;
  scoutUndoStack.push({id:saved.id,name:saved.name,version:saved.updated_at,actor:me(),previous,expires:Date.now()+undoWindowMs});
  showScoutUndo();setTimeout(showScoutUndo,undoWindowMs+30);
}
function upsertCandidateState(row){const i=cands.findIndex(c=>String(c.id)===String(row.id));if(i<0)cands.push(row);else cands[i]=row;persist()}
const sameCandidateVersion=(c,entry)=>c&&c.status==='Aussortiert'&&c.updated_at===entry.version;
async function dismissScout(p){
  if(!p||!me())throw new Error('Bitte zuerst deinen WoT-Namen hinterlegen.');
  if(isSolxMember(p))throw new Error('Dieser Spieler ist bereits bei SOLX.');
  const c=cands.find(x=>x.id===p.id);
  if(!c){const result=await addCand(p,'Aussortiert');if(result?.inserted)rememberScoutDismiss(result.candidate,null);return}
  if(blockedInScout(c,me()))throw new Error('Dieser Kandidat ist bereits einem anderen Rekrutierer zugeordnet.');
  const previous={status:c.status,reserved_by:c.reserved_by||null,reserved_at:c.reserved_at||null};
  let saved;
  if(SHARED){
    if(!c.updated_at)throw new Error('Bitte Kandidatenliste neu laden.');
    const rows=await sb('PATCH','?id=eq.'+encodeURIComponent(c.id)+'&status=eq.'+encodeURIComponent(c.status)+'&updated_at=eq.'+encodeURIComponent(c.updated_at),{status:'Aussortiert',updated_by:me()},'return=representation');
    if(!Array.isArray(rows)||!rows.length){await syncList();throw new Error('Der Kandidat wurde inzwischen geändert. Bitte erneut prüfen.')}
    saved=fromRow(rows[0]);
  }else saved={...c,status:'Aussortiert',reserved_by:null,reserved_at:null,updated_by:me(),updated_at:new Date().toISOString()};
  upsertCandidateState(saved);rememberScoutDismiss(saved,previous);candidateMsg(p.name+' wurde aussortiert.');
}
$('scout-undo-button').onclick=async()=>{
  showScoutUndo();const entry=scoutUndoStack.at(-1);if(!entry)return;
  if(!sameNick(entry.actor,me())){candidateMsg('Nur der ursprüngliche Rekrutierer kann diese Aktion rückgängig machen.',true);return}
  const b=$('scout-undo-button');b.disabled=true;
  try{
    if(SHARED){
      const q='?id=eq.'+encodeURIComponent(entry.id)+'&status=eq.Aussortiert&updated_at=eq.'+encodeURIComponent(entry.version);
      if(entry.previous){
        const patch={status:entry.previous.status,updated_by:me(),...(workflowReady?{reserved_by:entry.previous.reserved_by,reserved_at:entry.previous.reserved_at}:{})};
        const rows=await sb('PATCH',q,patch,'return=representation');
        if(!Array.isArray(rows)||!rows.length){await syncList();throw new Error('Der Kandidat wurde inzwischen verändert. Rückgängig aus Sicherheitsgründen nicht möglich.')}
        upsertCandidateState(fromRow(rows[0]));
      }else{
        // Only remove the exclusion marker we just inserted; never delete a real contact or reservation.
        const rows=await sb('DELETE',q+'&contacted_by=is.null'+(workflowReady?'&reserved_by=is.null':''),null,'return=representation');
        if(!Array.isArray(rows)||!rows.length){await syncList();throw new Error('Der Kandidat wurde inzwischen verändert. Rückgängig aus Sicherheitsgründen nicht möglich.')}
        cands=cands.filter(c=>String(c.id)!==String(entry.id));persist();
      }
    }else{
      const c=cands.find(x=>x.id===entry.id);
      if(!sameCandidateVersion(c,entry))throw new Error('Der Kandidat wurde inzwischen verändert.');
      if(entry.previous)upsertCandidateState({...c,...entry.previous,updated_at:new Date().toISOString()});else{cands=cands.filter(x=>x.id!==entry.id);persist()}
    }
    const i=scoutUndoStack.indexOf(entry);if(i>=0)scoutUndoStack.splice(i,1);
    candidateMsg(entry.name+' wurde wiederhergestellt.');
  }catch(e){candidateMsg(e.message,true)}
  finally{b.disabled=false;showScoutUndo();renderScout()}
};
function renderScout(){
  if(!scout)return;
  const newScope=scout.stats_scope===T10_SCOPE;
  $('stable').querySelector('th[data-s="rdpg"]').textContent=newScope?'T10-DPG recent':'Meta-DPG recent (alt)';
  $('stable').querySelector('th[data-s="mdpg"]').textContent=newScope?'T10-DPG gesamt':'Meta-DPG gesamt (alt)';
  const revisitBy=new Map(cands.filter(isRevisit).map(c=>[String(c.id),c]));
  const known=new Set(cands.filter(c=>!revisitBy.has(String(c.id))).map(c=>String(c.id))),out=new Set(cands.filter(c=>!revisitBy.has(String(c.id))&&recruitment.blocked(c,me())).map(c=>String(c.id))),ownReserved=new Set(cands.filter(c=>recruitment.ownsReservation(c,me())).map(c=>String(c.id))),hide=$('shide').checked;
  const listedVisible=p=>!isSolxMember(p)&&!out.has(String(p.id))&&(!hide||!known.has(String(p.id))||ownReserved.has(String(p.id)));
  const mode=scoutMode==='poach'?'poach':'scout',poach=mode==='poach',sc=scoutCriteria();
  $('scout-title').textContent=poach?'Abwerben':'Scout-Vorschläge';
  $('scout-sub').textContent=poach?'Starke, aktive Spieler aus aktiven deutschen Clans. Nur für gezieltes Abwerben.':'Aktive Spieler finden, die zu euren Rekrutierungsanforderungen passen.';
  $('stype-wrap').hidden=poach;if(poach)$('stype').value='';
  const q=$('sq').value.trim().toLowerCase(),ty=$('stype').value;
  const comparisonAvailable=Number.isFinite(Date.parse(scout.new_since_previous_at));
  const comparison={available:comparisonAvailable,eligibleAt:Date.parse(scout.eligibility_comparison_at)},checkAt=Date.now();
  const newToggle=$('snew');newToggle.disabled=!comparisonAvailable;if(!comparisonAvailable)newToggle.checked=false;
  const matching=scout.candidates.filter(p=>recruitment.eligible(p,mode,sc,checkAt)&&listedVisible(p)&&(!ty||p.why===ty)&&(!q||p.name.toLowerCase().includes(q)||[p.clan?.tag,p.clan?.name,p.prev?.tag,p.prev?.name].some(v=>String(v||'').toLowerCase().includes(q))));
  const newById=new Map();if(comparisonAvailable)for(const p of matching){const hit=recruitment.newMatch(p,mode,sc,comparison,checkAt);if(hit)newById.set(String(p.id),hit);}
  const newMatching=matching.filter(p=>newById.has(String(p.id)));
  $('snew-label').textContent='Neu seit letztem Lauf'+(comparisonAvailable?' ('+fmt(newMatching.length)+')':'');
  newToggle.title=comparisonAvailable?'Neue Scout-Treffer und Spieler, die erstmals seit dem vorherigen Lauf dieselben Clan-Anforderungen erfüllen.':'Der Vergleich wird ab dem nächsten vollständigen Scout-Lauf verfügbar.';
  const sorted=sortRows(newToggle.checked?newMatching:matching,sortS);
  const freshIds=new Set(poach?[]:sorted.filter(p=>isFreshClanless(p,checkAt)).map(p=>String(p.id))),isFresh=p=>freshIds.has(String(p.id));
  $('sfresh-wrap').hidden=poach;
  $('sfresh-label').textContent='Frisch clanlose zuerst ('+fmt(freshIds.size)+')';
  // Innerhalb beider Gruppen gilt weiter die gewählte Sortierung.
  const ps=$('sfresh').checked?[...sorted.filter(isFresh),...sorted.filter(p=>!isFresh(p))]:sorted;
  markSort('stable',sortS);
  {const nN=scout.candidates.filter(p=>listedVisible(p)&&recruitment.eligible(p,'scout',sc,checkAt)).length,nP=scout.candidates.filter(p=>listedVisible(p)&&recruitment.eligible(p,'poach',sc,checkAt)).length;
   $('scnt').textContent=nN?fmt(nN):'';$('pcnt').textContent=nP?fmt(nP):'';}
  $('metric-matching').textContent=scout.missing?'–':fmt(ps.length);
  $('metric-scanned-label').textContent=scout.full_scan===false?'Clans in Schnellsuche':'Durchsuchte Clans';
  $('metric-scanned').textContent=fmt(scout.scanned_clans);
  $('metric-german').textContent=fmt(scout.german_clans);
  $('metric-target').textContent=fmt(scout.target_clans);
  $('scout-empty').hidden=!!ps.length||!!scout.missing;
  $('sinfo').textContent=scout.missing?'Der Scout ist noch nicht gelaufen. Der erste Lauf dauert etwa 20 bis 40 Minuten.':
    `Stand ${new Date(scout.generated_at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})} Uhr · Filter: mindestens ${fmt(sc.dpg)} DPG${viewDpg?' (eigene Grenze, Clan-Vorgabe '+fmt(crit.dpg)+')':''}${poach?' · nur aktive deutsche Clans':' · Clan unter '+fmt(crit.inact)+' % aktiv'}.${sc.rbmin>0?' · mindestens '+fmt(sc.rbmin)+' Recent-Gefechte':''}${newScope?' · alle '+fmt(scout.tier10_count)+' Tier-X-Panzer':' · bisherige Meta-Auswahl; wird mit dem nächsten neuen Scout-Lauf auf alle T10 erweitert.'}${!comparisonAvailable?' · Neu-Vergleich ab dem nächsten vollständigen Lauf.':!Number.isFinite(comparison.eligibleAt)?' · Neu-passend-Vergleich ab dem nächsten aktualisierten Scout-Lauf.':''}`;
  const bounds=$('scout-requirements-note');
  // DPG separat prüfen: die Sammelgrenze liegt unter der Clan-Vorgabe, damit eigene Grenzen funktionieren.
  const dataDpg=Number(poach?scout.criteria?.poachT10Dpg:scout.criteria?.minMetaDpg),lowDpg=newScope&&Number.isFinite(dataDpg)&&dataDpg>sc.dpg;
  const pendingBounds=newScope&&!requirements.covers({...scout.criteria,minMetaDpg:0,poachT10Dpg:0},crit);
  bounds.hidden=!pendingBounds&&!lowDpg;
  if(lowDpg)bounds.textContent='Die aktuelle Scout-Datei enthält erst Spieler ab '+fmt(dataDpg)+' DPG. Spieler ab '+fmt(sc.dpg)+' DPG kommen mit dem nächsten nächtlichen Scout-Lauf dazu.';
  else if(pendingBounds)bounds.textContent='Gelockerte Clan-Vorgaben: Die aktuelle Scout-Datei enthält noch nicht den gesamten erweiterten Suchbereich. Der nächste vollständige Lauf ergänzt ihn automatisch.';
  $('stable').querySelector('tbody').innerHTML=ps.map(p=>`<tr${isFresh(p)?' class="fresh-clanless"':''}>
   <td class="player-cell">${detailButton(p,"scout")}${isFresh(p)?' <span class="fresh-badge" title="Hat vor höchstens '+FRESH_DAYS+' Tagen den Clan verlassen und spielt noch aktiv. Datum auf etwa einen Tag genau.">Frisch clanlos</span> ':''}${p.wn8!=null?' '+wnTag(p.wn8,'WN8','WN8 gesamt (alle Panzer)'):''}${newById.has(String(p.id))&&!(isFresh(p)&&newById.get(String(p.id)).label==='Jetzt clanlos')?'<span class="scout-new-badge '+esc(newById.get(String(p.id)).kind)+'" title="'+esc(newById.get(String(p.id)).title)+'">'+esc(newById.get(String(p.id)).label)+'</span> ':''}${cpBtns(p)}${ownReserved.has(String(p.id))?' <span class="scout-reserved-badge">Für dich reserviert</span>':known.has(String(p.id))?' <span class="v warn">auf der Liste</span>':''}${revisitBy.has(String(p.id))?' <span class="v warn" title="Wiedervorlage nach '+REVISIT_DAYS+' Tagen">früher: '+esc(revisitBy.get(String(p.id)).status)+'</span>':''}<div class="small note"><a href="${tomato(p)}" target="_blank" rel="noopener">tomato.gg</a> · ${esc((p.top||[]).map(t=>t.n).slice(0,3).join(', '))}</div></td>
   <td class="n recent-dpg">${recentCell(p)}${p.rwn8!=null?'<div>'+wnTag(p.rwn8,'WN8',tomatoWnTitle(p,'30 Tage'))+'</div>':''}</td><td class="n">${kCell(p)}${p.kwn8!=null?'<div>'+wnTag(p.kwn8,'WN8','WN8 letzte 1000 Gefechte (alle Stufen, tomato.gg)')+'</div>':''}</td><td class="n">${fmt(p.mdpg)}<div class="small note">${fmt(p.mb)} Gef.</div>${p.t10wn8!=null?wnTag(p.t10wn8,'T10-WN8','WN8 gesamt nur auf T10'):''}</td><td class="n">${fmt(p.wr,1)} %</td><td>${lastTxt(p)}<div class="small note">${p.b30!=null?fmt(p.b30)+' Gef. in 30 Tagen'+(p.b30src?.includes('hochgerechnet')?' (hochgerechnet)':''):'30 Tage: noch keine Daten'}</div></td>
   <td>${p.clan?`<b>[${esc(p.clan.tag)}]</b>${p.role?' · <b>'+roleTxt(p.role)+'</b>':''}${clanNameLine(p.clan)}<div class="small note">${esc(p.why)} · ${fmt(p.clanAct?.active)}/${fmt(p.clanAct?.count)} aktiv</div>`:`<span class="ok">clanlos</span>${leftDate(p)?' seit ca. '+leftDate(p):''}${p.prev?.tag?`<div class="small note">vorher [${esc(p.prev.tag)}]${p.role?' als '+roleTxt(p.role):''}</div>${clanNameLine(p.prev)}`:''}`}</td>
   <td class="scout-action-cell"><div class="candidate-actions scout-actions">${draftBtn(p,"scout")}${inviteBtn(p,"scout")}${ownReserved.has(String(p.id))?reservedActions(p):known.has(String(p.id))?'':`<button class="btn alt scout-contact" data-sadd="${p.id}" data-add-status="Angeschrieben" title="Nach dem Senden als angeschrieben speichern">Angeschrieben</button><button class="btn alt scout-add" data-sadd="${p.id}" data-add-status="Neu" title="Ohne Kontaktzuordnung zur Liste hinzufügen">Zur Liste</button>`}<button class="btn alt scout-dismiss" data-sout="${p.id}" title="Aus den Vorschlägen entfernen (für alle)">Entfernen</button></div></td></tr>`).join('');
  drawColumnPicker('stable',scoutMode==='poach'?'poach':'scout');applyColumns('stable',scoutMode==='poach'?'poach':'scout');
  $('stable').querySelectorAll('[data-sadd]').forEach(b=>b.onclick=async()=>{const p=scout.candidates.find(x=>x.id==b.dataset.sadd);b.disabled=true;
    if(p.clanAct&&!clanCache.has(p.clanAct.id))clanCache.set(p.clanAct.id,{...p.clanAct,members:[]});await addCand(p,b.dataset.addStatus);renderScout()});
  $('stable').querySelectorAll('[data-sout]').forEach(b=>b.onclick=async()=>{const p=scout.candidates.find(x=>x.id==b.dataset.sout);b.disabled=true;try{await dismissScout(p)}catch(e){candidateMsg(e.message,true)}finally{renderScout()}});
}
$('sfresh').checked=load('scout-fresh-first',true)!==false;$('sfresh').onchange=()=>{save('scout-fresh-first',$('sfresh').checked);renderScout()};
$('snew').onchange=renderScout;$('shide').onchange=renderScout;$('sq').oninput=renderScout;$('stype').onchange=renderScout;
function fillRecentSample(){$('sminrb').value=viewRecentMin;$('sminrb').title='Persönlicher, zusätzlicher Mindestwert. Clan-Vorgabe: '+crit.rbmin+' Recent-Gefechte. 0 = nur Clan-Vorgabe.'}
function fillViewDpg(){const el=$('sdpg');if(!el)return;el.value=viewDpg||'';el.placeholder=fmt(crit.dpg);el.title='Eigene T10-DPG-Grenze nur für deine Ansicht, ab '+fmt(requirements.PERSONAL_MIN_DPG)+'. Leer = Clan-Vorgabe ('+fmt(crit.dpg)+').'}
fillViewDpg();
// Beim Tippen sofort speichern (ohne das Feld umzuschreiben), beim Verlassen auf gültigen Wert setzen.
$('sdpg').oninput=()=>{viewDpg=requirements.personalDpg($('sdpg').value);save('scout-view-dpg',viewDpg)};
$('sdpg').onchange=()=>{viewDpg=requirements.personalDpg($('sdpg').value);save('scout-view-dpg',viewDpg);fillViewDpg();renderScout()};
fillRecentSample();$('sminrb').oninput=()=>{viewRecentMin=Math.max(0,Math.min(10000,Math.floor(Number($('sminrb').value)||0)));save('scout-view-rbmin',viewRecentMin);renderScout()};
$('ssort').onchange=()=>{const v=$('ssort').value;sortS={k:v,dir:['name','clan'].includes(v)?1:-1};renderScout()};
$('stable').querySelector('thead').onclick=e=>{const k=e.target.closest('th')?.dataset.s;if(!k)return;sortS=sortS.k===k?{k,dir:-sortS.dir}:{k,dir:['name','clan'].includes(k)?1:-1};$('ssort').value=k;renderScout()};
$('ctable').querySelector('thead').onclick=e=>{const k=e.target.closest('th')?.dataset.s;if(!k)return;sortC=sortC.k===k?{k,dir:-sortC.dir}:{k,dir:['name','clan','status','contacted_by'].includes(k)?1:-1};renderList()};

/* Personal column visibility: independent for suggestions, poaching and candidates.
   Name, workflow/status and action controls are always available. */
const COLUMN_SCHEMA={
 stable:[null,['rdpg','Recent-DPG'],['kdpg','DPG 1.000 Gef.'],['mdpg','Gesamt-DPG'],['wr','Siegrate'],['last','Aktivität'],['clan','Clan'],null],
 ctable:[null,null,null,['de','Deutsch'],['rdpg','Recent-DPG'],['kdpg','DPG 1.000 Gef.'],['mdpg','Gesamt-DPG'],['wr','Siegrate'],['last','Aktivität'],['clan','Clan'],['note','Notiz'],null]
};
function columnPrefs(key){const v=load('columns.'+key,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
function applyColumns(table,key){
  const prefs=columnPrefs(key),schema=COLUMN_SCHEMA[table],el=$(table);
  for(const row of el.rows)for(const [i,cell] of Array.from(row.cells).entries()){
    const item=schema[i];cell.toggleAttribute('data-col-hidden',!!item&&prefs[item[0]]===false);
  }
}
function drawColumnPicker(table,key){
  const el=$(table==='stable'?'scout-columns':'candidate-columns'),options=el.querySelector('.column-options');
  // Do not replace active controls when a live Scout refresh redraws the table.
  if(options.dataset.key===key)return;
  options.dataset.key=key;
  const prefs=columnPrefs(key);
  options.innerHTML=COLUMN_SCHEMA[table].filter(Boolean).map(([id,label])=>'<label class="checkline"><input type="checkbox" data-col="'+id+'" '+(prefs[id]!==false?'checked':'')+'> '+esc(label)+'</label>').join('')+'<button class="btn alt" type="button" data-reset-cols>Alle anzeigen</button>';
  options.onchange=e=>{const id=e.target.dataset.col;if(!id)return;const next=columnPrefs(key);next[id]=e.target.checked;save('columns.'+key,next);applyColumns(table,key)};
  options.querySelector('[data-reset-cols]').onclick=()=>{save('columns.'+key,{});options.querySelectorAll('input').forEach(el=>el.checked=true);applyColumns(table,key)};
}
function detailButton(p,source){return '<button type="button" class="player-name player-detail-link" data-player-detail="'+esc(p.id)+'" data-player-source="'+esc(source)+'" title="Spielerdetails öffnen">'+esc(p.name)+'</button>'}
function tomatoWnTitle(p,period){return 'WN8 letzte '+period+' (alle Stufen, tomato.gg)'+(Number.isFinite(Date.parse(p.tomato_at))?' · Stand '+new Date(p.tomato_at).toLocaleDateString('de-DE'):'')}
function detailDate(value){return Number.isFinite(Date.parse(value))?new Date(value).toLocaleDateString('de-DE'):'–'}
function detailMeasure(m){
  if(!m)return '<td colspan="5" class="note">Noch keine ausreichende Messdauer</td>';
  return '<td>'+fmt(m.days)+' Tage</td><td>'+fmt(m.all)+'</td><td>'+fmt(m.battles)+'</td><td>'+(m.battles>=15&&Number.isFinite(m.dp)?fmt(m.dp):'–')+'</td><td>'+esc(detailDate(m.at))+'</td>';
}
function detailTrend(data){
  const series=(Array.isArray(data)?data:[]).filter(e=>Array.isArray(e)&&e.length>=4&&e.every(Number.isFinite)&&e[0]>=0&&e[0]<100000&&e[1]>=0&&e[2]>=15&&e[3]>=6&&e[3]<=8).slice(-14);
  if(!series.length)return '<p class="note">Der Verlauf wird sichtbar, sobald mindestens eine vergleichbare 7-Tage-Messung mit 15 T10-Gefechten vorliegt.</p>';
  const max=Math.max(1,...series.map(p=>p[1]));
  return '<div class="detail-chart" role="list" aria-label="Eigener gleitender 7-Tage-DPG">'+series.map(([day,dpg,battles,span])=>{
    const date=new Date(day*86400000).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'}),info=date+': '+fmt(dpg)+' DPG, '+fmt(battles)+' T10-Gefechte in '+span+' Tagen';
    return '<div class="detail-bar-col" role="listitem" title="'+esc(info)+'" aria-label="'+esc(info)+'"><span>'+fmt(dpg)+'</span><div class="detail-bar-track"><i style="height:'+Math.max(1,100*dpg/max)+'%"></i></div><small>'+esc(date)+'</small></div>';
  }).join('')+'</div><p class="note">Je Messpunkt: die tatsächliche T10-DPG über ungefähr 7 Tage, keine Hochrechnung einzelner Gefechte.</p>';
}
function openPlayerDetail(id,source){
  const shared=cands.find(c=>String(c.id)===id),sx=scoutIndex.get(id),check=last.find(c=>String(c.id)===id);
  const base=(source==='list'?shared:source==='results'?check:sx)||shared||sx||check;if(!base)return;
  const p=recentView(base),own=sx?.own_recent||p.own_recent||{},wins=own.windows||{},top=Array.isArray(sx?.top)?sx.top:Array.isArray(p.top)?p.top:[],clan=sx?sx.clan:p.clan;
  const dlg=$('player-detail');
  $('player-detail-title').textContent=p.name;
  $('player-detail-subtitle').textContent=(clan?'['+clan.tag+'] '+(clan.name||''):'Clanlos')+' · '+(p.role?(ROLES[p.role]||p.role)+' · ':'')+lastPlain(p)+(shared?' · '+shared.status:'');
  const metric=(label,value,extra='')=>'<div class="detail-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong>'+extra+'</div>';
  const links='<a href="'+esc(tomato(p))+'" target="_blank" rel="noopener">Profil auf tomato.gg ↗</a>';
  const recent=metric('T10-DPG Recent',hasRecent(p)?fmt(p.rdpg):'–','<small>'+esc([p.rsrc,p.rb!=null?fmt(p.rb)+' T10-Gef.':null,p.rdays?fmt(p.rdays)+' Tage':null,p.recent_at?'Stand '+detailDate(p.recent_at):null].filter(Boolean).join(' · '))+'</small>');
  const thousand=metric('T10-DPG ~1.000 Gefechte',fmt(p.kdpg),'<small>'+esc(p.kdpg!=null?(p.ksrc||'tomato.gg')+' · '+fmt(p.ktotal??1000)+' Gef. gesamt'+(p.ksrc==='eigene Messung'&&p.ktotal!==1000?' (Näherung)':'')+(p.kat?' · Stand '+detailDate(p.kat):''):'Noch keine Daten')+'</small>');
  $('player-detail-content').innerHTML='<div class="detail-metrics">'+recent+thousand+metric('T10-DPG gesamt',fmt(p.mdpg),'<small>'+fmt(p.mb)+' T10-Gefechte</small>')+metric('WN8 gesamt',fmt(p.wn8))+metric('Siegrate',p.wr!=null?fmt(p.wr,1)+' %':'–')+metric('Gefechte / 30 Tage',fmt(sx?.b30??p.b30),'<small>'+esc(sx?.b30src||p.b30src||'')+'</small>')+'</div>'+
  '<div class="detail-section"><h3>Eigene Messungen</h3><div class="detail-table-scroll"><table class="detail-table"><thead><tr><th>Fenster</th><th>Zeitraum</th><th>Gef. gesamt</th><th>T10-Gef.</th><th>T10-DPG</th><th>Stand</th></tr></thead><tbody>'+[7,14,30].map(n=>'<tr><th>'+n+' Tage</th>'+detailMeasure(wins[n])+'</tr>').join('')+'<tr><th>~100 Gef.</th>'+detailMeasure(own.hundred)+'</tr><tr><th>~1.000 Gef.</th>'+detailMeasure(own.thousand)+'</tr></tbody></table></div><p class="note">Eigene Werte verwenden ausschließlich gemessene Differenzen. Bei ungefähr 100 bzw. 1.000 Gefechten ist die tatsächliche Gesamtstichprobe angegeben. Mindeststichprobe: 15 T10-Gefechte.</p></div>'+
  '<div class="detail-section"><h3>DPG-Verlauf · 7-Tage-Messung</h3>'+detailTrend(own.trend)+'</div>'+
  '<div class="detail-section"><h3>Meistgespielte Tier-X-Panzer (gesamt)</h3>'+(top.length?'<div class="detail-table-scroll"><table class="detail-table"><thead><tr><th>Panzer</th><th>Gefechte</th><th>DPG</th></tr></thead><tbody>'+top.map(t=>'<tr><td>'+esc(t.n)+'</td><td>'+fmt(t.b)+'</td><td>'+fmt(t.dpg)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">Keine Panzerstatistik verfügbar.</p>')+'</div><div class="detail-footer">'+links+'</div>';
  if(!dlg.open)dlg.showModal();
}
function lastPlain(p){return p.last?'Letztes Gefecht '+new Date(p.last*1000).toLocaleDateString('de-DE'):'Letztes Gefecht unbekannt'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-player-detail]');if(b)openPlayerDetail(b.dataset.playerDetail,b.dataset.playerSource);});
drawColumnPicker('ctable','list');drawColumnPicker('stable','scout');

loadScout();

/* Live-Status: GitHub confirms the run, the scout publishes aggregate work counts separately. */
const GH='https://api.github.com/repos/Anno2003-TM/Solis-rekrutierung/actions/workflows/scout.yml/runs?per_page=10';
const PROGRESS='https://raw.githubusercontent.com/Anno2003-TM/Solis-rekrutierung/scout-progress/progress.json';
let runWasActive=false,runInfo=load('runInfo',null),ghNext=0,progressNext=0,live=null,runBusy=false;
const minLabel=ms=>fmt(Math.max(0,Math.floor(ms/60000)))+' Min.';
const validDuration=r=>Math.max(0,Date.parse(r.updated_at)-Date.parse(r.run_started_at));
function matchingProgress(act,p,now=Date.now()){
  const age=now-Date.parse(p?.updatedAt||'');
  return !!(act&&p&&String(act.id)===String(p.runId)&&String(act.attempt||1)===String(p.attempt||1)&&Number.isFinite(age)&&age>=-60000&&age<360000&&p.status!=='idle');
}
function estimateText(seconds,age){
  if(seconds==null||!Number.isFinite(seconds)||seconds<0)return null;
  const left=seconds-Math.max(0,age/1000);
  return left<=0?'Schätzung überschritten': 'ca. '+fmt(Math.max(1,Math.ceil(left/60)))+' Min.';
}
function drawRun(){
  const box=$('srun'),act=runInfo&&runInfo.act,last=runInfo?.last;
  if(!act&&!last){box.style.display='none';return}
  box.style.display='';
  const link=(url,txt)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${txt}</a>`;
  let body='';
  if(!act){
    const labels={success:'Letzter Scout-Lauf abgeschlossen',failure:'Letzter Scout-Lauf fehlgeschlagen',cancelled:'Letzter Scout-Lauf abgebrochen',timed_out:'Letzter Scout-Lauf: Zeitlimit erreicht'};
    body=`<b>${labels[last.conclusion]||'Letzter Scout-Lauf beendet'}</b>${last.duration?' · Dauer '+minLabel(last.duration):''} · ${link(last.url,'Lauf ansehen')}`;
  }else if(act.status!=='in_progress'){
    body=`<b>Scout wartet auf den Start</b> · ${link(act.url,'Status ansehen')}`;
  }else{
    const now=Date.now(),elapsed=Math.max(0,now-Date.parse(act.start||act.created)),p=matchingProgress(act,live,now)?live:null;
    body=`<b>Scout läuft gerade</b> · seit ${Number.isFinite(elapsed)?minLabel(elapsed):'kurzem'}`;
    if(p?.status==='finalizing')body+='<div class="scout-live-detail">Suche beendet, Ergebnisse werden veröffentlicht …</div>';
    else if(p?.status==='failed')body+='<div class="scout-live-detail">Suche meldet einen Fehler · GitHub-Status steht noch aus</div>';
    else if(p){
      const age=Math.max(0,now-Date.parse(p.updatedAt)),stepEta=estimateText(p.phaseEtaSeconds,age),eta=estimateText(p.etaSeconds,age);
      const measured=Number.isFinite(p.done)&&Number.isFinite(p.total)&&p.total>0,pct=measured?Math.min(100,Math.max(0,Math.round(p.done/p.total*100))):null;
      body+=`<div class="scout-live-detail">Schritt ${fmt(p.step)} / ${fmt(p.steps)} · ${esc(p.phase)}${measured?' · '+fmt(p.done)+' / '+fmt(p.total)+' ('+fmt(pct)+' %)':''}</div>`;
      if(pct!=null)body+=`<div class="bar" role="progressbar" aria-label="Fortschritt im aktuellen Schritt" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;
      else body+='<div class="bar scout-pending" aria-label="Fortschritt wird gemessen"><i></i></div>';
      const range=runInfo.range||[],lo=range[0],hi=range[1],rangeText=hi>elapsed&&lo>0?('ca. '+fmt(Math.max(1,Math.ceil((lo-elapsed)/60000)))+'–'+fmt(Math.max(1,Math.ceil((hi-elapsed)/60000)))+' Min. (frühere Läufe)'):null;
      const totalText=eta?'Gesamtrestzeit: '+eta:p.step===p.steps&&stepEta?'Gesamtrestzeit: '+stepEta:rangeText?'Gesamtrestzeit: '+rangeText:'Gesamtrestzeit noch nicht verlässlich schätzbar';
      body+=`<div class="scout-live-detail">${totalText}${stepEta&&p.step!==p.steps?' · aktueller Schritt: '+stepEta:''} <span class="note">· Stand vor ${minLabel(age)}</span></div>`;
    }else{
      const history=runInfo.range||[],lo=history[0],hi=history[1];
      body+='<div class="bar scout-pending" aria-label="Live-Fortschritt noch nicht verfügbar"><i></i></div>';
      if(lo>0&&hi>=lo&&Number.isFinite(elapsed)&&elapsed<hi){
        const a=Math.max(1,Math.ceil((lo-elapsed)/60000)),b=Math.max(a,Math.ceil((hi-elapsed)/60000));
        body+=`<div class="scout-live-detail">Restzeit: ca. ${fmt(a)}${a!==b?'–'+fmt(b):''} Min. · Schätzung aus früheren Läufen</div>`;
      }else body+='<div class="scout-live-detail">Restzeit aktuell unbekannt · Warte auf Live-Fortschritt</div>';
    }
    body+=link(act.url,'Live-Log mit allen Schritten ansehen');
  }
  if(runInfo?.note)body+=`<div class="note" style="margin-top:4px">${esc(runInfo.note)}</div>`;
  box.innerHTML=body;
}
async function runStatus(){
  if(document.visibilityState==='hidden'){return}
  if(runBusy){return}
  runBusy=true;
  try{
    if(Date.now()>=ghNext){
      try{
        const r=await fetch(GH,{cache:'no-store'});
        if(!r.ok){
          const reset=+r.headers.get('x-ratelimit-reset')||0;
          ghNext=reset*1000>Date.now()?reset*1000+5000:Date.now()+300000;
          runInfo={...(runInfo||{}),note:'GitHub-Status vorübergehend nicht abrufbar. Die Anzeige kann verzögert sein.'};
        }else{
          const j=await r.json(),runs=Array.isArray(j.workflow_runs)?j.workflow_runs:[];
          const a=runs.find(r=>r.status==='in_progress')||runs.find(r=>['queued','waiting','requested','pending'].includes(r.status));
          const durations=runs.filter(r=>r.conclusion==='success').map(validDuration).filter(d=>Number.isFinite(d)&&d>60000).slice(0,5).sort((a,b)=>a-b);
          const range=durations.length?[durations[0],durations[durations.length-1]]:null;
          const last=runs.find(r=>r.status==='completed');
          const wasActive=runWasActive||!!runInfo?.act;
          if(String(runInfo?.act?.id)!==String(a?.id)||String(runInfo?.act?.attempt)!==String(a?.run_attempt)){live=null;progressNext=0;}
          runInfo={range,act:a?{id:a.id,attempt:a.run_attempt,status:a.status,start:a.run_started_at,created:a.created_at,url:a.html_url}:null,last:last?{conclusion:last.conclusion,duration:validDuration(last),url:last.html_url}:null,note:''};
          save('runInfo',runInfo);
          ghNext=Date.now()+(a?120000:300000);
          runWasActive=!!a;
          if(!a&&wasActive)setTimeout(loadScout,90000);
        }
      }catch{ghNext=Date.now()+180000;runInfo={...(runInfo||{}),note:'GitHub-Status vorübergehend nicht erreichbar.'}}
    }
    if(runInfo?.act?.status==='in_progress'&&Date.now()>=progressNext){
      progressNext=Date.now()+90000;
      try{
        const r=await fetch(PROGRESS+'?v='+Math.floor(Date.now()/90000),{cache:'no-store'});
        if(r.ok){const p=await r.json();if(matchingProgress(runInfo.act,p))live=p;}
      }catch{/* fall back to history or the unknown ETA; don't invent a percentage. */}
    }
    drawRun();
  }finally{runBusy=false}
}
runStatus();setInterval(runStatus,15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')runStatus()});

/* Einstellungen */
$('appid').value=load('appid','');
$('appid').oninput=()=>save('appid',$('appid').value.trim());
const cf={c_dpg:'dpg',c_t10b:'t10b',c_wr:'wr',c_days:'days',c_b30:'b30',c_noclan:'noclan',c_inact:'inact',c_lang:'lang',c_rbmin:'rbmin'};
let rulesReady=!SHARED,rulesDirty=false,rulesBusy=false,rulesSaving=false,editRevision=centralRow?.revision??null;
function fillCrit(values=crit){for(const[i,k]of Object.entries(cf))$(i).value=values[k];}
function readCrit(){
  return requirements.validate(Object.fromEntries(Object.entries(cf).map(([i,k])=>[k,k==='noclan'||k==='lang'?$(i).value:$(i).value.trim()===''?NaN:Number($(i).value)])));
}
function requirementsMessage(message,error=false){
  const el=$('setst');el.textContent=message;el.classList.toggle('bad',error);
}
function refreshRulesUI(){
  const blocked=SHARED&&!rulesReady,conflict=SHARED&&rulesDirty&&editRevision!==centralRow?.revision;
  for(const i of Object.keys(cf))$(i).disabled=blocked||rulesSaving;
  $('cdef').disabled=blocked||rulesSaving;
  $('creload').disabled=rulesSaving||rulesBusy;
  $('csave').disabled=blocked||rulesSaving||!rulesDirty||conflict;
  $('clan-rule-meta').textContent=SHARED?(centralRow?'Gemeinsamer Stand · Version '+centralRow.revision+' · '+new Date(centralRow.updated_at).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})+(centralRow.updated_by?' · geändert von '+centralRow.updated_by:'')+(rulesReady?'':' · zuletzt bestätigter Stand'):'Gemeinsame Vorgaben noch nicht bestätigt · Standardwerte als Vorschau'):'Lokale Vorgaben (keine gemeinsame Datenbank)';
  const banner=$('scout-rule-status');banner.hidden=!SHARED||rulesReady;
  if(!banner.hidden)banner.textContent=centralRow?'Clan-Anforderungen konnten nicht synchronisiert werden – letzter bestätigter Stand wird angezeigt.':'Clan-Anforderungen noch nicht synchronisiert – Vorschau mit Standardwerten.';
}
function applyRules(row){
  // Never apply an older response after a newer confirmed server version.
  if(centralRow&&row.revision<centralRow.revision)return;
  const changed=!requirements.same(crit,row.values);
  if(crit.days!==row.values.days)clanCache.clear(); // Aktivität wurde mit der alten Tagesgrenze berechnet
  centralRow=row;crit={...row.values};save('clan-requirements',row);rulesReady=true;
  if(!rulesDirty){editRevision=row.revision;fillCrit();}
  else if(editRevision!==row.revision)requirementsMessage('Ein anderer Rekrutierer hat die Vorgaben geändert. Bitte neu laden, bevor du erneut bearbeitest.',true);
  refreshRulesUI();fillRecentSample();fillViewDpg();if(changed){if(last.length)renderResults();renderScout();}
}
async function loadClanRequirements({discard=false}={}){
  if(!SHARED){if(discard){rulesDirty=false;fillCrit();refreshRulesUI();}return;}
  if(rulesBusy||rulesSaving)return;
  if(!$('ckey').value.trim()){rulesReady=false;refreshRulesUI();requirementsMessage('Zum Bearbeiten zuerst Clan-Passwort hinterlegen.');return;}
  rulesBusy=true;refreshRulesUI();const key=$('ckey').value.trim();
  try{
    const raw=await workflowRequest('rpc/solx_get_requirements','POST',{});
    if(key!==$('ckey').value.trim())return;
    const row=requirements.parseRow(raw);if(!row)throw new Error('Ungültige Clan-Vorgaben');
    if(discard){rulesDirty=false;editRevision=row.revision;}
    applyRules(row);
    if(!rulesDirty)requirementsMessage('Synchronisiert.');
  }catch{
    if(key!==$('ckey').value.trim())return;
    rulesReady=false;requirementsMessage('Gemeinsame Vorgaben nicht erreichbar. Kein lokales Überschreiben; bitte Clan-Passwort und Datenbankzugriff prüfen.',true);
  }finally{rulesBusy=false;refreshRulesUI();}
}
async function saveClanRequirements(){
  const draft=readCrit();
  if(!draft){requirementsMessage('Bitte gültige Werte innerhalb der erlaubten Grenzen eingeben.',true);return;}
  if(!SHARED){crit=draft;save('crit',crit);rulesDirty=false;fillCrit();refreshRulesUI();fillRecentSample();fillViewDpg();if(last.length)renderResults();renderScout();requirementsMessage('Lokal gespeichert.');return;}
  if(!rulesReady||rulesSaving||!rulesDirty||editRevision!==centralRow?.revision)return;
  const actor=me();if(!/^[A-Za-z0-9_-]{2,24}$/.test(actor)){requirementsMessage('Bitte zuerst einen gültigen WoT-Namen hinterlegen.',true);return;}
  rulesSaving=true;refreshRulesUI();requirementsMessage('Gemeinsame Vorgaben werden gespeichert …');
  const key=$('ckey').value.trim();
  try{
    const row=requirements.parseRow(await workflowRequest('rpc/solx_save_requirements','POST',{p_values:draft,p_revision:editRevision,p_actor:actor}));
    if(key!==$('ckey').value.trim())return;
    if(!row){requirementsMessage('Vorgaben wurden inzwischen geändert. Bitte neu laden.',true);}
    else{rulesDirty=false;editRevision=row.revision;applyRules(row);requirementsMessage('Für alle Rekrutierer gespeichert.');}
  }catch{requirementsMessage('Speichern fehlgeschlagen. Der zuletzt bestätigte Stand bleibt gültig.',true);}
  finally{rulesSaving=false;refreshRulesUI();}
  if(rulesDirty)await loadClanRequirements();
}
fillCrit();refreshRulesUI();
for(const[i,k]of Object.entries(cf)){
  const limits=requirements.LIMITS[k];if(limits){$(i).min=limits[0];$(i).max=limits[1];}
  $(i).oninput=$(i).onchange=()=>{
    if(!rulesDirty)editRevision=centralRow?.revision??null;
    rulesDirty=true;refreshRulesUI();requirementsMessage(editRevision!==centralRow?.revision&&SHARED?'Vorgaben wurden inzwischen geändert. Bitte neu laden.':'Ungespeicherte Änderung.',SHARED&&editRevision!==centralRow?.revision);
  };
}
$('cdef').onclick=()=>{if(!rulesDirty)editRevision=centralRow?.revision??null;fillCrit(DEF);rulesDirty=true;refreshRulesUI();requirementsMessage('Standardwerte vorbereitet. Zum Übernehmen speichern.');};
$('csave').onclick=saveClanRequirements;
$('creload').onclick=()=>loadClanRequirements({discard:true});
setInterval(()=>{if(!document.hidden)loadClanRequirements()},30000);
window.addEventListener('focus',()=>loadClanRequirements());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadClanRequirements()});
$('me').value=load('me','');$('me').oninput=()=>save('me',$('me').value.trim());
$('ckey').value=load('ckey','');$('ckey').oninput=()=>{save('ckey',$('ckey').value.trim());if(SHARED){listLoaded=false;workflowReady=false;scoutEventCursor=null;rulesReady=false;refreshRulesUI();requirementsMessage('Clan-Passwort geändert – Profil speichern, um neu zu synchronisieren.')}};
if(!SHARED){$('ckeybox').style.display='none'}else{$('iocard').style.display='none'}
if(CFG.appId)$('apicard').querySelector('.note').textContent='Die Application-ID ist schon eingebaut. Nur ausfüllen, wenn du eine eigene nutzen willst.';
$('saveall').onclick=async()=>{
  save('me',me());save('ckey',$('ckey').value.trim());save('appid',$('appid').value.trim());
  const st=$('savest');
  if(!me()){st.textContent='Bitte deinen Namen eintragen.';return}
  if(SHARED){st.textContent='Prüfe Clan-Passwort …';await syncList();await loadClanRequirements();
    if(!listLoaded){st.textContent=$('lst').textContent;return}}
  st.textContent='Gespeichert ✓';setTimeout(()=>tab('check'),800);
};

persist();
loadClanRequirements();
if(SHARED&&$('ckey').value)syncList().then(()=>{renderScout();if(rosterTabActive())refreshSolxRoster(true)});
else if($('scout').classList.contains('on'))refreshSolxRoster();
if((!$('appid').value&&!CFG.appId)||!me()||(SHARED&&!$('ckey').value))tab('set');
}

