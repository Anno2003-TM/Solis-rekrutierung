/* Shared eligibility and reservation rules. Usable in the browser and in Node tests. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.SOLXRecruitment=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const CLOSED=new Set(['Aussortiert','Aufgenommen','Abgelehnt','Kein Interesse']);
  const same=(a,b)=>!!a&&!!b&&String(a).toLowerCase()===String(b).toLowerCase();
  const ownsReservation=(p,actor)=>!!p&&p.status==='Neu'&&!p.contacted_by&&same(p.reserved_by,actor);
  const closed=p=>CLOSED.has(p?.status);
  const blocked=(p,actor)=>!!p&&(closed(p)||(p.reserved_by&&!same(p.reserved_by,actor))||(p.contacted_by&&!same(p.contacted_by,actor)));
  const real=n=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n));
  const isPoach=p=>p?.why==='aktiver Clan';
  const clanMatches=(p,mode,c)=>mode==='poach'?isPoach(p):!isPoach(p)&&(!p.clan||p.why==='Mini-Clan'||(real(p.clanAct?.pct)&&p.clanAct.pct<c.inact));
  function failures(p,mode,c,asOf=Date.now()){
    const out=[];
    const dpg=p.rdpg??p.mdpg;
    if(!real(dpg)||dpg<c.dpg)out.push('DPG');
    if(!real(p.mb)||p.mb<c.t10b)out.push('T10-Gefechte');
    if(!real(p.wr)||p.wr<c.wr)out.push('Siegrate');
    if(!real(p.last)||p.last<=0||Math.floor((asOf/1000-p.last)/86400)>c.days)out.push('Letztes Gefecht');
    if(p.b30!=null&&(!real(p.b30)||p.b30<(c.b30||0)))out.push('Aktivität');
    if(Number(c.rbmin)>0&&(!real(p.rdpg)||!real(p.rb)||p.rb<c.rbmin))out.push('Recent-Stichprobe');
    if(!clanMatches(p,mode,c))out.push('Clanstatus');
    return out;
  }
  const eligible=(p,mode,c,asOf=Date.now())=>failures(p,mode,c,asOf).length===0;
  // Only metrics needed to re-evaluate the exact same user criteria in both runs.
  function previousEligibility(p){
    if(!p||typeof p!=='object')return null;
    return {rdpg:p.rdpg??null,mdpg:p.mdpg??null,mb:p.mb??null,wr:p.wr??null,last:p.last??null,b30:p.b30??null,rb:p.rb??null,why:p.why??null,clan:!!p.clan,clanAct:real(p.clanAct?.pct)?{pct:Number(p.clanAct.pct)}:null};
  }
  function newMatch(p,mode,c,comparison,now=Date.now()){
    if(!eligible(p,mode,c,now)||!comparison?.available)return null;
    if(p.new_since_last===true)return {label:'Neu im Scout',kind:'discovered',title:'Im vorherigen veröffentlichten Scout-Ergebnis nicht enthalten.'};
    const old=p.previous_eligibility,at=comparison.eligibleAt;
    if(!old||!Number.isFinite(at))return null;
    const failed=failures(old,mode,c,at);if(!failed.length)return null;
    let label='Neu passend';
    if(failed.includes('Clanstatus')&&old.clan&&!p.clan)label='Jetzt clanlos';
    else if(failed.includes('Clanstatus')&&mode!=='poach'&&p.clan)label='Clan jetzt passend';
    return {label,kind:'qualified',title:'Erfüllt jetzt die aktuellen Anforderungen. Vorher nicht passend: '+failed.join(', ')+'.'};
  }
  function ensureAllowed(entry,actor){
    if(!entry)throw new Error('Kandidatenstatus nicht bestätigt. Bitte erneut versuchen.');
    if(closed(entry))throw new Error('Dieser Kandidat ist abgeschlossen oder aussortiert.');
    if(blocked(entry,actor))throw new Error('Dieser Spieler ist bereits einem anderen Rekrutierer zugeordnet.');
    if(same(entry.contacted_by,actor))return 'contacted';
    if(ownsReservation(entry,actor))return 'reserved';
    return 'unassigned';
  }
  // An insert creates a reservation in the same DB operation. An existing row
  // is claimed with the deployed conditional RPC. Never launch on a stale read.
  async function reserveForDraft({actor,known,read,insert,reserve,onObserved=()=>{}}){
    if(!/^[A-Za-z0-9_-]{2,24}$/.test(String(actor||'')))throw new Error('Bitte zuerst einen gültigen WoT-Namen hinterlegen.');
    let entry;
    if(!known){entry=await insert();if(!entry)entry=await read();}
    else entry=await read();
    if(entry)onObserved(entry);
    let status=ensureAllowed(entry,actor);
    if(status==='contacted'||status==='reserved')return {entry,status};
    if(entry.status!=='Neu')throw new Error('Bitte den Kandidaten zuerst in der Liste zuordnen.');
    const saved=await reserve();
    entry=saved||await read();
    if(entry)onObserved(entry);
    status=ensureAllowed(entry,actor);
    if(status==='unassigned')throw new Error('Reservierung konnte nicht bestätigt werden. Bitte erneut versuchen.');
    return {entry,status};
  }
  return {same,ownsReservation,closed,blocked,isPoach,clanMatches,eligible,failures,previousEligibility,newMatch,reserveForDraft};
});
