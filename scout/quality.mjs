// Fail-safe checks for a publishable Scout snapshot. No account data is logged.
export const QUALITY_VERSION=1;
export const whole=n=>Number.isSafeInteger(n)&&n>=0;
export const id=n=>whole(Number(n))&&Number(n)>0;
const rate=n=>Number.isFinite(n)&&n>=0&&n<=100;
export const validStats=s=>!!s&&whole(s.battles)&&whole(s.wins)&&s.wins<=s.battles&&whole(s.damage_dealt);
export const validAccount=(a,k)=>!!a&&String(a.account_id)===String(k)&&typeof a.nickname==='string'&&a.nickname.length>0&&whole(a.last_battle_time)&&validStats(a.statistics?.all);
// WG zählt gelöschte Konten in members_count noch mit, listet sie aber nicht mehr: bis zu 3 Differenz ist normal
export const validClan=(c,k)=>!!c&&String(c.clan_id)===String(k)&&typeof c.tag==='string'&&typeof c.name==='string'&&whole(c.members_count)&&Array.isArray(c.members)&&c.members.every(m=>id(m?.account_id))&&new Set(c.members.map(m=>String(m.account_id))).size===c.members.length&&Math.abs(c.members_count-c.members.length)<=Math.max(3,c.members_count*.1);
export const validTanks=t=>Array.isArray(t)&&t.length>0&&t.every(x=>id(x?.tank_id)&&validStats(x.all))&&new Set(t.map(x=>String(x.tank_id))).size===t.length;
export function createAudit(){return {groups:{},warnings:[],issues:[]}}
export function auditBatch(a,group,keys,data,validate,unavailable=x=>x===null){
  const g=a.groups[group]??={expected:0,valid:0,unavailable:0,unknown:0};
  const rows=[];for(const k of keys){g.expected++;if(!data||!Object.hasOwn(data,k)){g.unknown++;continue}const v=data[k];if(unavailable(v)){g.unavailable++;continue}if(!validate(v,k)){g.unknown++;continue}g.valid++;rows.push(v)}return rows;
}
// Kleine Ausfälle (z. B. 415 von 230.000 Clans) sind normal bei der WG-API: Warnung statt Abbruch
export const tolerated=(bad,expected)=>bad<=Math.max(5,Math.floor(expected*.005));
const warn=(a,msg)=>{if(!a.warnings.includes(msg))a.warnings.push(msg)};
// Gelöschte Konten bleiben bis zu 60 Tage in der Verlasser-Liste und sammeln sich dort an; das ist kein API-Ausfall
const GONE_SHARE={'Clan-Verlasser':.10};
export function batchProblems(a){
  const issues=[...a.issues];
  for(const [name,g] of Object.entries(a.groups)){
    if(g.unknown){const msg=name+': '+g.unknown+' fehlende oder ungültige Antworten';if(tolerated(g.unknown,g.expected))warn(a,msg+' (toleriert)');else issues.push(msg);}
    if(g.expected&&(!g.valid||g.unavailable>Math.max(2,Math.floor(g.expected*(GONE_SHARE[name]??.02)))))issues.push(name+': auffällig viele nicht verfügbare Datensätze ('+g.unavailable+'/'+g.expected+')');
  }return issues;
}
export const skippedOk=(skipped,calls)=>skipped<=Math.max(10,Math.floor((Number(calls)||0)*.002));
export function discoveryIssues(a,metrics,prior){
  const issues=batchProblems(a);
  if(metrics.skipped){const msg='WG-API: '+metrics.skipped+' Abfragen nach Wiederholungen fehlgeschlagen';if(skippedOk(metrics.skipped,metrics.api_calls))warn(a,msg+' (toleriert)');else issues.push(msg);}
  if(metrics.partial)issues.push('Unvollständiger Testlauf');
  if(!metrics.tier10_count||!metrics.german_clans||!metrics.prefiltered)issues.push('Unplausibel leere Datenbasis');
  if(prior?.stats_scope===metrics.stats_scope){
    for(const [k,ratio,label] of [['tier10_count',.90,'Tier-X-Katalog'],['german_clans',.70,'Deutsche Clans'],['prefiltered',.65,'Spieler-Vorfilter']]){
      if(prior[k]>=20&&metrics[k]<prior[k]*ratio)issues.push(label+': ungewöhnlicher Rückgang ('+prior[k]+' → '+metrics[k]+')');
    }
  }return issues;
}
export function validCandidate(p){
  return id(p?.id)&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=24&&whole(p.battles)&&whole(p.mb)&&p.mb<=p.battles&&whole(p.mdpg)&&whole(p.dpg)&&rate(p.wr)&&rate(p.mwr)&&whole(p.rb)&&
    (p.rdpg==null||(whole(p.rdpg)&&p.rb>0))&&(p.rwr==null||rate(p.rwr))&&
    (p.kb==null||whole(p.kb))&&(p.kdpg==null||whole(p.kdpg))&&(p.kwr==null||rate(p.kwr))&&
    (p.b30==null||whole(p.b30))&&(p.wn8==null||Number.isFinite(p.wn8))&&(p.t10wn8==null||Number.isFinite(p.t10wn8));
}
export function finalIssues(out,counts,prior,a,players){
  const issues=[];
  if(!['total','ok','local','unavailable','pending','missing','denied'].every(k=>whole(counts[k]))||counts.total!==counts.ok+counts.local+counts.unavailable+counts.pending||counts.unavailable!==counts.missing+counts.denied||counts.total!==players.length)issues.push('Tomato.gg: inkonsistente Abdeckung');
  if(counts.pending)issues.push('Tomato.gg: offene Abfragen');
  if(counts.unavailable>Math.max(2,Math.floor(counts.total*.05)))issues.push('Tomato.gg: ungewöhnlich viele nicht verfügbare Profile');
  // Einzelne kaputte Datensätze aussortieren statt den ganzen Lauf zu verwerfen
  const few=(n,total)=>n<=Math.max(3,Math.floor(total*.01));
  const badPlayers=players.filter(p=>!validCandidate(p)).length,badOut=out.candidates.filter(p=>!validCandidate(p)).length;
  if(new Set(players.map(p=>String(p.id))).size!==players.length||new Set(out.candidates.map(p=>String(p.id))).size!==out.candidates.length)issues.push('Doppelte Spielerdaten');
  if(!few(badPlayers,players.length)||!few(badOut,out.candidates.length))issues.push('Ungültige Spielerdaten ('+badPlayers+' Spieler, '+badOut+' Kandidaten)');
  else if(badOut){out.candidates=out.candidates.filter(validCandidate);if(Array.isArray(a?.warnings))a.warnings.push(badOut+' ungültige Kandidaten aussortiert (toleriert)');}
  if(!out.candidates.length)issues.push('Leere Kandidatenliste');
  const comparable=prior?.stats_scope===out.stats_scope&&prior?.tank_catalog===out.tank_catalog&&JSON.stringify(prior?.criteria)===JSON.stringify(out.criteria);
  if(comparable&&prior?.candidates?.length>=20&&out.candidates.length<prior.candidates.length*.65)issues.push('Kandidatenzahl: ungewöhnlicher Rückgang ('+prior.candidates.length+' → '+out.candidates.length+')');
  return issues;
}
