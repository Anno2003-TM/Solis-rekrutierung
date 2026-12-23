// SOLX Scout: durchsucht alle EU-Clans nach deutschsprachigen, inaktiven Clans
// (oder Mini-Clans) und filtert deren aktive Mitglieder nach unseren Anforderungen.
// Ergebnis: scout.json im Repo-Hauptordner, das die Webseite im Tab "Vorschläge" zeigt.
import { writeFileSync, readFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { collectTomato, summary as tomatoSummary, TOMATO_STATE_VERSION } from './tomato.mjs';
import { createProgress } from './progress.mjs';
import { createHash } from 'node:crypto';
import recruitment from './recruitment.js';
import requirements from './requirements.js';
import { isGermanClan, portalQueue, parseLanguages } from './german.mjs';
import { HISTORY_DAYS, record, ownMeasurements, useOwnRecent, useOwnThousand, reuseTomato } from './recent.mjs';
import { QUALITY_VERSION, createAudit, auditBatch, batchProblems, discoveryIssues, skippedOk, finalIssues, validAccount, validClan, validTanks, id, whole } from './quality.mjs';
const STATS_SCOPE='all-tier10-v1';
const liveProgress = createProgress();

const APP = process.env.WG_APP_ID;
if (!APP) { console.error('WG_APP_ID fehlt'); process.exit(1); }
const API = 'https://api.worldoftanks.eu/wot/';
const C = {
  minMetaDpg: 2000,      // Sammel-Grenze für DPG auf allen T10 (Webseite filtert danach)
  minTankBattles: 1,     // alle Gefechte zählen; Mindeststichprobe gilt pro Spieler
  minMetaBattles: 30,    // Sammel-Grenze Gefechte auf T10
  minWr: 45,             // Vorfilter Siegrate gesamt (%)
  minBattles: 3000,      // Vorfilter Gefechte gesamt
  minDpgAll: 1500,       // Vorfilter DPG gesamt
  candidateActiveDays: 14, // Kandidaten-Vorfilter, unabhängig vom Aktivitätsmaß der Clans
  activeDays: 14,        // aktiv = letztes Gefecht vor höchstens X Tagen
  inactivePct: 70,       // Sammel-Grenze: Clans unter X % Aktivität (die Webseite filtert genauer)
  leaverDays: 60,        // Clan-Verlasser so viele Tage weiter beobachten
  histClansPerRun: 2500, // so viele deutsche Clans pro Lauf im Clanverlauf auf Austritte prüfen (rotierend)
  histGapMs: 600,        // Pause zwischen Clanverlauf-Abfragen
  langClansPerRun: 3000, // so viele Clans pro Lauf im Clanportal nach ihrer Sprache fragen (rotierend, Ergebnis bleibt gespeichert)
  langGapMs: 300,
  miniClan: 3,           // Clans mit höchstens X Mitgliedern gelten als Mini-Clan
  ownClan: 500163536,
  recentDays: 30,        // Zeitraum für Recent-DPG
  recentMinSpan: 5,      // frühestens nach X Tagen Verlauf wird Recent berechnet
  recentMinBattles: 15,  // mindestens X T10-Gefechte im Zeitraum
  // Abwerben: Spieler aus aktiven deutschen Clans (strengerer Vorfilter, damit der Lauf nicht explodiert)
  poachMinBattles: 5000, poachMinWr: 0, poachSkipRoles: ['commander','executive_officer','personnel_officer'], poachMinDpgAll: 2000, poachActiveDays: 7, poachMax: 6000, poachT10Dpg: 2000, poachT10Battles: 50,
};

// WN8 (Standardformel) aus Wargaming-Panzerstatistik und Erwartungswerten
function wn8(rows, EXP) {
  let b = 0, dmg = 0, spot = 0, frag = 0, def = 0, win = 0, eD = 0, eS = 0, eF = 0, eDef = 0, eW = 0;
  for (const x of rows) { const e = EXP.get(String(x.id)); if (!e || !x.b) continue;
    b += x.b; dmg += x.dmg; spot += x.spot; frag += x.frag; def += x.def; win += x.win;
    eD += e.expDamage * x.b; eS += e.expSpot * x.b; eF += e.expFrag * x.b; eDef += e.expDef * x.b; eW += e.expWinRate / 100 * x.b; }
  if (!b || !eD || !eW) return null;
  const rD = dmg / eD, rS = spot / eS, rF = frag / eF, rDef = def / eDef, rW = win / eW;
  const cW = Math.max(0, (rW - 0.71) / (1 - 0.71)), cD = Math.max(0, (rD - 0.22) / (1 - 0.22));
  const cF = Math.max(0, Math.min(cD + 0.2, (rF - 0.12) / (1 - 0.12))), cS = Math.max(0, Math.min(cD + 0.1, (rS - 0.38) / (1 - 0.38))), cDef = Math.max(0, Math.min(cD + 0.1, (rDef - 0.10) / (1 - 0.10)));
  return Math.round(980 * cD + 210 * cD * cF + 155 * cF * cS + 75 * cDef * cF + 145 * Math.min(1.8, cW));
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
let calls = 0, lastStart = 0;
const GAP = 125; // ms zwischen Anfragen (~7-8/s)
async function api(path, params) {
  for (let a = 0; a < 6; a++) {
    const wait = lastStart + GAP - Date.now(); lastStart = Math.max(Date.now(), lastStart + GAP);
    if (wait > 0) await sleep(wait);
    calls++;
    try {
      const r = await fetch(API + path + '?' + new URLSearchParams({ application_id: APP, ...params }), {signal:AbortSignal.timeout(30000)});
      const j = await r.json();
      if (r.ok && j.status === 'ok' && j.data && typeof j.data === 'object') return j;
      if (/REQUEST_LIMIT|SOURCE_NOT_AVAILABLE/.test(j.error?.message || '')) { limited++; await sleep(1500 * (a + 1)); continue; }
      throw new Error(path + ': ' + JSON.stringify(j.error));
    } catch (e) { if (a === 5) { skipped++; console.warn('Übersprungen:', path); return { data: {}, meta: {} }; } await sleep(1500 * (a + 1)); }
  }
  skipped++; console.warn('Übersprungen (Limit):', path); return { data: {}, meta: {} };
}
let limited = 0, skipped = 0;
// Fortschritt im Log: höchstens alle 20 s eine Zeile je Schritt
const STEPS = ['Meta-Panzer', 'Clanliste', 'Clan-Infos', 'Mitglieder', 'Clanverlauf', 'Spieler-Stats', 'Tomato.gg-Recent'];
let progT = 0, phaseStart = Date.now(), curPhase = '', progBase=null;
function phase(name) { liveProgress.phase(name); curPhase = name; phaseStart = Date.now(); progT = 0; progBase=null; console.log(`\n▶ Schritt ${STEPS.indexOf(name) + 1}/${STEPS.length}: ${name}`); }
function prog(done, total, force) {
  liveProgress.progress(done, total);if(progBase===null)progBase=done;
  if (!force && Date.now() - progT < 20000) return; progT = Date.now();
  const pct = total ? done / total : 1, el = (Date.now() - phaseStart) / 1000, advanced=done-progBase, left = done===total?0:advanced>=5?el*(total-done)/advanced:null;
  console.log(`  ${curPhase}: ${done.toLocaleString('de-DE')}/${total.toLocaleString('de-DE')} (${Math.round(pct * 100)} %)` + (left != null ? ` · noch ca. ${Math.max(1, Math.round(left / 60))} Min.` : ''));
}
async function pool(items, n, fn) { const out = []; let i = 0, done = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); prog(++done, items.length); } })); prog(done, items.length, true); return out; }
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

// Workflow-local checkpoint (Actions cache), never included in the repository commit.
const STATE_DIR=new URL('../.scout-state/',import.meta.url), STATE=new URL('tomato-state.json',STATE_DIR), TEMP=new URL('tomato-state.tmp',STATE_DIR);
const STATUS_FILE=new URL('../data/tomato-status.json',import.meta.url);
const QUALITY_FILE=new URL('../data/scout-quality.json',import.meta.url), OUT_FILE=new URL('../scout.json',import.meta.url), STAGE=new URL('quality-stage.json',STATE_DIR);
const readJson=(file,fallback=null)=>{try{return JSON.parse(readFileSync(file,'utf8'))}catch{return fallback}};
const prior=readJson(OUT_FILE), priorQuality=readJson(QUALITY_FILE);
const attemptAt=new Date().toISOString();
let qualityWritten=false;
const audit=createAudit(),staged={};
const allowedStage=new Set(['wn8exp.json','german-clans.json','clan-langs.json','histcursor.json','members.json','leavers.json','history.json']);
const atomic=(file,value)=>{const tmp=new URL(file.href+'.tmp');writeFileSync(tmp,JSON.stringify(value));renameSync(tmp,file)};
function report(status,issues=[],metrics={},warnings=[]){
  mkdirSync(new URL('../data/',import.meta.url),{recursive:true});
  const confirmed=status==='verified'?metrics.generated_at:priorQuality?.last_confirmed_at||null;
  atomic(QUALITY_FILE,{version:QUALITY_VERSION,status,attempt_at:attemptAt,last_confirmed_at:confirmed,last_published_at:status==='verified'?metrics.generated_at:prior?.generated_at||null,published_candidates:status==='verified'?metrics.candidate_count:prior?.candidates?.length??null,issues,warnings,metrics});
  qualityWritten=true;
  console.log('Scout-Qualitätsprüfung:',status,issues.join('; '),warnings.join('; '));
}
function block(issues,metrics={},warnings=[]){report('blocked',issues,metrics,warnings);throw new Error('Scout-Qualitätsprüfung nicht bestanden – letzter Datenstand bleibt bestehen.');}
async function checkedBatch(group,keys,path,params,keyField,validate,unavailable=x=>x===null){
  let data={},remaining=keys;
  for(let attempt=0;attempt<3&&remaining.length;attempt++){
    if(attempt)await sleep(1000*attempt);
    const j=await api(path,{...params,[keyField]:remaining.join(',')});
    for(const k of remaining)if(Object.hasOwn(j.data||{},k))data[k]=j.data[k];
    remaining=remaining.filter(k=>!Object.hasOwn(data,k)||(!unavailable(data[k])&&!validate(data[k],k)));
  }
  return auditBatch(audit,group,keys,data,validate,unavailable);
}
function checkBatches(){const issues=batchProblems(audit);if(skipped){const msg='WG-API: '+skipped+' Abfragen fehlgeschlagen';if(skippedOk(skipped,calls)){if(!audit.warnings.includes(msg+' (toleriert)'))audit.warnings.push(msg+' (toleriert)')}else issues.push(msg)}if(issues.length)block(issues,{groups:audit.groups},audit.warnings)}
function stageFiles(){mkdirSync(STATE_DIR,{recursive:true});atomic(STAGE,staged);return createHash('sha256').update(readFileSync(STAGE)).digest('hex')}
function loadStage(state){try{const bytes=readFileSync(STAGE);if(state.quality_version!==QUALITY_VERSION||state.stage_hash!==createHash('sha256').update(bytes).digest('hex'))return null;const files=JSON.parse(bytes);if(!files||!['members.json','leavers.json','history.json','histcursor.json'].every(k=>Object.hasOwn(files,k))||!Object.keys(files).every(k=>allowedStage.has(k)))return null;return files}catch{return null}}
const DEADLINE=Date.now()+320*60000; // leave time for Actions cache save and publishing
function checkpoint(state){mkdirSync(STATE_DIR,{recursive:true});writeFileSync(TEMP,JSON.stringify(state));renameSync(TEMP,STATE);}
function readCheckpoint(){
  try{
    if(!existsSync(STATE))return null;
    const state=JSON.parse(readFileSync(STATE,'utf8'));
    if(state.version===TOMATO_STATE_VERSION&&state.scope===STATS_SCOPE&&(state.status==='pending'||state.status==='rejected'||state.status==='complete'&&state.completed_at&&(!existsSync(new URL('../scout.json',import.meta.url))||JSON.parse(readFileSync(new URL('../scout.json',import.meta.url),'utf8')).generated_at!==state.completed_at))&&Array.isArray(state.players)&&Array.isArray(state.tankIds)&&state.tankIds.length&&state.info&&state.info.discovery_quality?.version===QUALITY_VERSION&&loadStage(state)&&Date.now()-Date.parse(state.created_at)<48*3600000)return state;
  }catch(e){console.warn('Tomato-Zwischenstand konnte nicht geladen werden:',e.message)}
  return null;
}
// Sprache aus dem Clanportal nachladen. Fällt das Portal aus, zählt für diese Clans weiter nur der Text.
async function loadLanguages(queue,cache,day){
  const batch=queue.slice(0,C.langClansPerRun);let i=0,ok=0,fails=0,next=0;
  console.log('Sprache im Clanportal:',batch.length,'von',queue.length,'offenen Clans');
  await Promise.all(Array.from({length:3},async()=>{
    while(i<batch.length&&fails<10){
      const cid=batch[i++],wait=next-Date.now();next=Math.max(Date.now(),next)+C.langGapMs;
      if(wait>0)await sleep(wait);
      try{
        const r=await fetch(`https://eu.wargaming.net/clans/wot/${cid}/api/claninfo/`,{headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json'},signal:AbortSignal.timeout(20000)});
        const langs=r.ok?parseLanguages(await r.json()):null;
        if(langs===null){fails++;if(r.status===429)await sleep(15000);}else{cache[cid]=[day,langs];ok++;fails=0;}
      }catch{fails++;}
      prog(ok,batch.length);
    }
  }));
  if(ok<batch.length)audit.warnings.push('Clansprache: '+ok+'/'+batch.length+' geprüft; Rest folgt im nächsten Lauf');
}

const now = Date.now() / 1000;
const days = ts => ts ? (now - ts) / 86400 : 1e9;

// Read only the non-sensitive collection bounds. GitHub never receives a clan password.
async function updateCollectionBounds(){
  let values=null;
  try{
    const url=process.env.SCOUT_REQUIREMENTS_URL,key=process.env.SCOUT_REQUIREMENTS_PUBLIC_KEY;
    if(url&&key){
      const res=await fetch(url,{headers:{apikey:key},signal:AbortSignal.timeout(15000)});
      if(res.ok)values=await res.json();
    }
  }catch{}
  const bounds=requirements.collectionBounds(values);
  if(bounds){Object.assign(C,bounds);return values;}
  // Keep the broader previously collected bounds during an outage / pre-migration.
  const old=prior?.criteria;
  if(old){
    for(const k of ['minMetaDpg','minMetaBattles','poachT10Dpg','poachT10Battles'])if(Number.isFinite(old[k])&&old[k]>=0)C[k]=Math.min(C[k],old[k]);
    for(const k of ['inactivePct','poachActiveDays','candidateActiveDays'])if(Number.isFinite(old[k]))C[k]=Math.max(C[k],old[k]);
  }
  console.warn('Zentrale Scout-Vorgaben nicht erreichbar; bewährte Suchgrenzen bleiben erhalten.');
  audit.warnings.push('Zentrale Anforderungen nicht abrufbar; bisherige Scout-Suchgrenzen gelten.');
  return null;
}
async function main() {
  const t0 = Date.now();
  const pending=readCheckpoint();
  if(pending){console.log('Tomato.gg wird fortgesetzt:',tomatoSummary(pending));liveProgress.mode(pending.info.full_scan);await completeTomato(pending);return;}
  const centralBounds=await updateCollectionBounds();
  if(process.env.SCOUT_RETRY_ONLY==='true'){
    // A scheduled retry may replace an older queued push in GitHub's concurrency group.
    // If no queue was restored but there is unfinished coverage, an old-format result,
    // or a missed daily scan, start a new discovery instead of silently doing nothing.
    let prior=null,coverage=null;
    try{prior=JSON.parse(readFileSync(new URL('../scout.json',import.meta.url),'utf8'));}catch{}
    try{coverage=JSON.parse(readFileSync(STATUS_FILE,'utf8'));}catch{}
    const fresh=prior?.stats_scope===STATS_SCOPE&&prior?.tomato?.status==='complete'&&Date.now()-Date.parse(prior.generated_at)<24*3600000;
    if(fresh&&priorQuality?.status==='verified'&&priorQuality.last_confirmed_at===prior.generated_at&&!(Number(coverage?.pending)>0)&&(!centralBounds||requirements.covers(prior.criteria,centralBounds))){console.log('Keine offene Tomato-Warteschlange.');return 'skipped';}
    console.log('Kein aktueller kompletter Stand oder Zwischenstand vorhanden – Scout startet automatisch neu.');
  }
  if(process.env.MAX_PAGES)block(['Testlauf mit begrenzter Seitenzahl wird nicht veröffentlicht']);
  // 1. Meta-Panzer
  phase('Meta-Panzer');
  const t10 = {};
  let catalogPages=null;
  for (let p = 1, tot = 1; p <= tot; p++) {
    const j = await api('encyclopedia/vehicles/', { tier: 10, fields: 'short_name,name,tier', page_no: p, limit: 100 });
    const pages = Number(j.meta?.page_total);
    const entries=Object.entries(j.data||{});
    if(!Number.isInteger(pages)||pages<p||(catalogPages!==null&&catalogPages!==pages)||!entries.length||(p<pages&&entries.length!==100)||entries.some(([k,v])=>!id(k)||Number(v?.tier)!==10||!(v.short_name||v.name)||Object.hasOwn(t10,k)))block(['Unvollständiger T10-Fahrzeugkatalog']);
    catalogPages=pages;
    for(const [k,v] of entries)t10[k]=v.short_name||v.name;
    tot = pages;
  }
  const meta = new Set(Object.keys(t10));
  if (!meta.size) throw new Error('Keine T10-Fahrzeuge im Katalog');
  // Do not mix historical cumulative totals across different selections or tier changes.
  const tankCatalog = createHash('sha256').update([...meta].sort().join(',')).digest('hex').slice(0,16);
  const historyScope = STATS_SCOPE+':'+tankCatalog;
  console.log('Alle Tier-X-Panzer:', meta.size);
  // WN8-Erwartungswerte (modxvm), bei Ausfall letzte gespeicherte Kopie
  const WN8F = new URL('../data/wn8exp.json', import.meta.url); let expJ = null;
  try { const r = await fetch('https://static.modxvm.com/wn8-data-exp/json/wn8exp.json', { signal: AbortSignal.timeout(30000) }); if (r.ok) { const j = await r.json(); if (Array.isArray(j?.data) && j.data.length > 100) { expJ = j; mkdirSync(new URL('../data/', import.meta.url), { recursive: true }); staged['wn8exp.json']=j; } } } catch (e) { console.warn('WN8-Erwartungswerte nicht abrufbar:', String(e).slice(0, 120)); }
  if (!expJ && existsSync(WN8F)) try { expJ = JSON.parse(readFileSync(WN8F, 'utf8')); } catch {}
  const EXP = new Map((expJ?.data || []).map(e => [String(e.IDNum), e]));
  console.log('WN8-Erwartungswerte:', EXP.size, 'Panzer');

  // 2. Alle Clans auflisten
  // Liste der deutschen Clans wird zwischengespeichert; alle Clans durchsuchen nur einmal pro Woche
  const GC = new URL('../data/german-clans.json', import.meta.url);
  const today0 = Math.floor(Date.now() / 864e5);
  const gcache = existsSync(GC) ? JSON.parse(readFileSync(GC, 'utf8')) : null;
  const full = !gcache || gcache.v !== 2 || !Array.isArray(gcache.ids) || !gcache.ids.length || today0 - gcache.at >= 7 || !!process.env.FULL_SCAN || priorQuality?.status==='blocked';
  liveProgress.mode(full);
  let clanIds;
  phase('Clanliste');
  if (full) {
    const first = await api('clans/list/', { limit: 100, page_no: 1, fields: 'clan_id,members_count' });
    if (!first.meta?.total) throw new Error('Clanliste nicht abrufbar');
    const pages = Math.ceil(first.meta.total / 100);
    const maxPages = +process.env.MAX_PAGES || pages;
    console.log('Vollsuche · Clans gesamt:', first.meta.total, 'Seiten:', pages, 'scanne:', Math.min(pages, maxPages));
    const lists = await pool(Array.from({ length: Math.min(pages, maxPages) }, (_, i) => i + 1), 4, async p => p === 1 ? first.data : (await api('clans/list/', { limit: 100, page_no: p, fields: 'clan_id,members_count' })).data);
    // Einzelne fehlende Seiten (z. B. Clans lösen sich während der Suche auf) tolerieren, nur echte Ausfälle blockieren
    const badPages=lists.filter((rows,i)=>!Array.isArray(rows)||!rows.every(c=>id(c?.clan_id)&&whole(c.members_count))||(i<pages-1?rows.length<98:Math.abs(rows.length-(first.meta.total-100*i))>5)).length;
    if(badPages>Math.max(3,Math.floor(lists.length*.01)))block(['Clanliste: '+badPages+' unvollständige oder ungültige Seiten']);
    else if(badPages)audit.warnings.push('Clanliste: '+badPages+' unvollständige Seiten (toleriert)');
    for(let i=0;i<lists.length;i++)if(!Array.isArray(lists[i]))lists[i]=[];else lists[i]=lists[i].filter(c=>id(c?.clan_id)&&whole(c.members_count));
    const all=lists.flat();if(new Set(all.map(c=>String(c.clan_id))).size<all.length*.995)block(['Clanliste: auffällige Duplikate zwischen Seiten']);
    clanIds = [...new Set(all.filter(c=>c.members_count>0&&c.clan_id!==C.ownClan).map(c=>c.clan_id))];
  } else {
    clanIds = [...new Set([...gcache.ids, ...(gcache.open || [])])];
    console.log(`Schnellsuche: ${gcache.ids.length} bekannte deutsche und ${clanIds.length - gcache.ids.length} ungeklärte Clans (Vollsuche wieder in ${7 - (today0 - gcache.at)} Tagen)`);
  }
  if(!Array.isArray(clanIds)||!clanIds.length||!clanIds.every(id))block(['Clanliste fehlt oder ist ungültig']);
  console.log('Clans zu prüfen:', clanIds.length, 'Calls:', calls);

  // 3. Clan-Infos, deutsche Clans finden
  phase('Clan-Infos');
  const infos = (await pool(chunks(clanIds, 100), 4, async ids => checkedBatch('Clan-Infos',ids,'clans/info/',{fields:'clan_id,tag,name,motto,description,members_count,members.account_id,members.role'},'clan_id',validClan,c=>c===null||c?.members_count===0))).flat().filter(Boolean);
  checkBatches();
  const LANGS = new URL('../data/clan-langs.json', import.meta.url);
  const langs = readJson(LANGS, {}), known = new Set(gcache?.ids || []);
  phase('Clan-Infos');
  await loadLanguages(portalQueue(infos, langs, today0, known), langs, today0);
  const german = infos.filter(c => isGermanClan(c, langs[c.clan_id]?.[1], known.has(c.clan_id)));
  const germanIds = new Set(german.map(c => c.clan_id)), seen = new Set(infos.map(c => c.clan_id));
  console.log('Deutsche Clans:', german.length, 'davon neu:', german.filter(c => !known.has(c.clan_id)).length, 'entfernt:', infos.filter(c => known.has(c.clan_id) && !germanIds.has(c.clan_id)).length, 'Calls:', calls);
  if (!process.env.MAX_PAGES) {
    // Bekannte Clans ohne brauchbare Antwort bleiben in der Liste, solange es sie noch gibt
    const listed = new Set(clanIds), ids = [...germanIds, ...(gcache?.ids || []).filter(x => listed.has(x) && !seen.has(x))];
    const open = portalQueue(infos, langs, today0, known).filter(x => !germanIds.has(x));
    staged['german-clans.json'] = { v: 2, at: full ? today0 : gcache.at, ids, open };
    staged['clan-langs.json'] = langs;
  }

  // 4. Mitglieder: Aktivität + Grundstats
  phase('Mitglieder');
  const memberOf = {}, roleOf = {}; german.forEach(c => (c.members || []).forEach(m => { memberOf[m.account_id] = c.clan_id; if (m.role) roleOf[m.account_id] = m.role; }));
  const acc = {};
  const accountFields='account_id,nickname,last_battle_time,statistics.all.battles,statistics.all.wins,statistics.all.damage_dealt';
  await pool(chunks(Object.keys(memberOf),100),4,async ids=>{
    const rows=await checkedBatch('Mitglieder',ids,'account/info/',{fields:accountFields},'account_id',validAccount,x=>x===null||x?.statistics?.all===null);
    for(const a of rows)acc[a.account_id]=a;
  });
  checkBatches();
  const clans = {};
  for (const c of german) {
    const ms = (c.members || []).map(m => acc[m.account_id]).filter(Boolean);
    const active = ms.filter(a => days(a.last_battle_time) <= C.activeDays).length;
    const pct = ms.length ? active / ms.length * 100 : 0;
    clans[c.clan_id] = { clan_id: c.clan_id, tag: c.tag, name: c.name, count: ms.length, active, pct, mini: ms.length <= C.miniClan, inactive: pct < C.inactivePct };
  }
  const targets = Object.values(clans).filter(c => c.inactive || c.mini);
  console.log('Inaktive deutsche Clans:', targets.filter(c => c.inactive).length, 'Mini-Clans:', targets.filter(c => c.mini && !c.inactive).length);

  // 4b. Clan-Verlasser: wer gestern in einem deutschen Clan war und heute nicht mehr
  const dayNo = Math.floor(Date.now() / 864e5);
  const MEM = new URL('../data/members.json', import.meta.url), LEAV = new URL('../data/leavers.json', import.meta.url);
  const prevMem = existsSync(MEM) ? JSON.parse(readFileSync(MEM, 'utf8')) : null;
  const leavers = existsSync(LEAV) ? JSON.parse(readFileSync(LEAV, 'utf8')) : {};
  const curMem = {}; german.forEach(c => curMem[c.clan_id] = (c.members || []).map(m => m.account_id));
  const scannedAll = !process.env.MAX_PAGES;
  if (prevMem && scannedAll) {
    const prevInfo = prevMem._info || {};
    for (const [cid, ids] of Object.entries(prevMem)) { if (cid === '_info' || cid === '_roles') continue;
      for (const id of ids) if (!memberOf[id] && !leavers[id]) leavers[id] = { from: prevInfo[cid] || { clan_id: +cid }, day: dayNo, role: (prevMem._roles || {})[id] || null }; }
  }
  // Clanverlauf der deutschen Clans (Wargaming-Clanportal) nach Austritten der letzten Wochen durchsuchen
  mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
  const CUR = new URL('../data/histcursor.json', import.meta.url);
  let cursor = existsSync(CUR) ? JSON.parse(readFileSync(CUR, 'utf8')).next || 0 : 0;
  const order = german.map(c => c.clan_id).sort((a, b) => a - b);
  if (cursor >= order.length) cursor = 0;
  const batch = order.slice(cursor, cursor + C.histClansPerRun);
  const info = Object.fromEntries(german.map(c => [c.clan_id, { clan_id: c.clan_id, tag: c.tag, name: c.name }]));
  let fails = 0, histOk = 0, histNew = 0, hi = 0, contiguous=0;
  phase('Clanverlauf');
  for (const cid of batch) {
    prog(hi++, batch.length);
    if (fails >= 5) { console.log('Clanverlauf: zu viele Fehler, breche ab'); break; }
    await sleep(C.histGapMs);
    try {
      const r = await fetch(`https://eu.wargaming.net/clans/wot/${cid}/newsfeed/api/events/?date_until=${encodeURIComponent(new Date().toISOString().replace(/\.\d+Z$/, '+00:00'))}&offset=3600`, { headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' },signal:AbortSignal.timeout(20000) });
      if (!r.ok) { fails++; continue; }
      const j = await r.json(); if(!Array.isArray(j?.items)){fails++;continue;} fails=0;histOk++;if(contiguous===hi-1)contiguous++;
      for (const ev of j.items || []) {
        if (ev.type !== 'leave_clan') continue;
        const d = Math.floor(Date.parse(ev.created_at + 'Z') / 864e5); if (!(dayNo - d <= C.leaverDays)) continue;
        for (const id of ev.accounts_ids || []) if (!memberOf[id] && !leavers[id]) { leavers[id] = { from: info[cid], day: d, role: ev.additional_info?.[id]?.[0]?.last_role_name || null }; histNew++; }
      }
    } catch { fails++; }
  }
  if(histOk<batch.length)audit.warnings.push('Clanverlauf: '+histOk+'/'+batch.length+' geprüft; fehlende Clans werden erneut geprüft');
  staged['histcursor.json']={next:cursor+contiguous>=order.length?0:cursor+contiguous};
  console.log('Clanverlauf geprüft:', histOk, 'von', batch.length, 'Clans, neue Verlasser:', histNew);
  for (const id of Object.keys(leavers)) if (memberOf[id] || dayNo - leavers[id].day > C.leaverDays) delete leavers[id];
  const lids = Object.keys(leavers); const clanless = [];
  for(const ids of chunks(lids,100)){
    const rows=await checkedBatch('Clan-Verlasser',ids,'account/info/',{fields:accountFields+',clan_id'},'account_id',(a,k)=>validAccount(a,k)&&Object.hasOwn(a,'clan_id')&&(a.clan_id===null||whole(a.clan_id)),a=>a===null||a?.statistics?.all===null);
    for(const a of rows){if(a.clan_id)delete leavers[a.account_id];else{clanless.push(a.account_id);acc[a.account_id]=a;}}
  }
  checkBatches();
  const clanlessSet = new Set(clanless.map(String));
  console.log('Verlasser beobachtet:', Object.keys(leavers).length, 'davon clanlos:', clanless.length);
  if (scannedAll) {
    curMem._roles = roleOf;
    curMem._info = Object.fromEntries(german.map(c => [c.clan_id, { clan_id: c.clan_id, tag: c.tag, name: c.name }]));
    mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
    staged['members.json']=curMem;staged['leavers.json']=leavers;
  }

  // 5. Vorfilter Spieler
  const pre = Object.values(acc).filter(a => {
    if (!a) return false;
    const isLeaver = clanlessSet.has(String(a.account_id));
    const cl = clans[memberOf[a.account_id]]; if (!isLeaver && !cl) return false;
    const s = a.statistics?.all; if (!s || s.battles < C.minBattles) return false;
    if (!isLeaver && !(cl.inactive || cl.mini)) // aktiver Clan -> nur fürs Abwerben, strenger
      return !C.poachSkipRoles.includes(roleOf[a.account_id]) && s.battles >= C.poachMinBattles && days(a.last_battle_time) <= C.poachActiveDays && s.wins / s.battles * 100 >= C.poachMinWr && s.damage_dealt / s.battles >= C.poachMinDpgAll;
    return days(a.last_battle_time) <= C.candidateActiveDays && s.wins / s.battles * 100 >= C.minWr && s.damage_dealt / s.battles >= C.minDpgAll;
  });
  {
    const isPoach = a => !clanlessSet.has(String(a.account_id)) && (c => c && !(c.inactive || c.mini))(clans[memberOf[a.account_id]]);
    const poach = pre.filter(isPoach).sort((x, y) => y.statistics.all.damage_dealt / y.statistics.all.battles - x.statistics.all.damage_dealt / x.statistics.all.battles);
    const drop = new Set(poach.slice(C.poachMax).map(a => a.account_id));
    if (drop.size) for (let i = pre.length - 1; i >= 0; i--) if (drop.has(pre[i].account_id)) pre.splice(i, 1);
    console.log('Abwerben (aktive Clans) im Vorfilter:', Math.min(poach.length, C.poachMax), 'von', poach.length);
  }
  console.log('Vorfilter:', pre.length, 'Calls:', calls);

  phase('Spieler-Stats');
  // 6. Meta-T10-Stats (+ Verlauf für Recent-DPG)
  const HIST = new URL('../data/history.json', import.meta.url);
  const hist = existsSync(HIST) ? JSON.parse(readFileSync(HIST, 'utf8')) : {};
  const today = Math.floor(Date.now() / 864e5);
  let wgMissing=0,inconsistent=0;
  let previousPlayers=new Map();
  try{const prior=JSON.parse(readFileSync(new URL('../scout.json',import.meta.url),'utf8'));if(prior.tank_catalog===tankCatalog)previousPlayers=new Map((prior.candidates||[]).map(p=>[String(p.id),p]));}catch{}
  const eligible = (await pool(pre, 4, async a => {
    const [t]=await checkedBatch('Panzer-Statistiken',[a.account_id],'tanks/stats/',{fields:'tank_id,all.battles,all.damage_dealt,all.wins,all.spotted,all.frags,all.dropped_capture_points'},'account_id',validTanks);
    if(!t){wgMissing++;return null;} // API failure must not write a false zero baseline.
    let b = 0, d = 0, w = 0; const top = [];
    const wrows = t.filter(x => x.all?.battles).map(x => ({ id: x.tank_id, b: x.all.battles, dmg: x.all.damage_dealt, spot: x.all.spotted || 0, frag: x.all.frags || 0, def: x.all.dropped_capture_points || 0, win: x.all.wins }));
    const wnAll = EXP.size ? wn8(wrows, EXP) : null, wnT10 = EXP.size ? wn8(wrows.filter(x => meta.has(String(x.id))), EXP) : null;
    for (const x of t) { const id = String(x.tank_id); if (!meta.has(id) || !x.all?.battles) continue;
      b += x.all.battles; d += x.all.damage_dealt; w += x.all.wins; top.push({ n: t10[id], b: x.all.battles, dpg: Math.round(x.all.damage_dealt / x.all.battles) }); }
    const observedAt=new Date().toISOString(), observedDay=Math.floor(Date.parse(observedAt)/864e5);
    // account/info stammt aus einem früheren Schritt; wer inzwischen weitergespielt hat, hat mehr T10- als Gesamtgefechte -> angleichen
    const h=record(hist[a.account_id],[observedDay,b,d,w,Math.max(a.statistics.all.battles,b),historyScope,observedAt]);
    if(!h){wgMissing++;inconsistent++;return null;}
    hist[a.account_id]=h;
    const own=ownMeasurements(h,historyScope,C.recentMinBattles);
    const base = h.find(e => e[0] >= observedDay - C.recentDays - 1 && e[5] === historyScope);
    const allBase = h.find(e => e[0] >= observedDay - C.recentDays - 1 && Number.isFinite(e[4]));
    let rb = 0, rd = 0, rw = 0, rdays = 0;
    if (base && own?.days>=C.recentMinSpan && observedDay-base[0]<=own.days && observedDay - base[0] >= C.recentMinSpan) { rb = b - base[1]; rd = d - base[2]; rw = w - base[3]; rdays = observedDay - base[0]; }
    let src = 'eigene Messung', b30 = null, b30src = null;
    const sAll = a.statistics.all.battles;
    if (allBase && sAll >= allBase[4] && observedDay - allBase[0] >= C.recentMinSpan && observedDay-allBase[0]<=own?.days) { b30 = Math.round((sAll - allBase[4]) * 30 / (observedDay - allBase[0])); b30src = observedDay-allBase[0]===30?'eigene Messung':'eigene Messung (hochgerechnet)'; }
    const hasRecent = rb >= C.recentMinBattles && rd >= 0 && rw >= 0 && rw <= rb;
    if (b < C.minMetaBattles) return null; // No lifetime DPG gate: Recent may be much stronger.
    const clP = clans[memberOf[a.account_id]], poachP = !clanlessSet.has(String(a.account_id)) && clP && !(clP.inactive || clP.mini);
    if (poachP && (b < C.poachT10Battles || d / b < C.poachT10Dpg)) return null;
    top.sort((x, y) => y.b - x.b);
    const s = a.statistics.all, cl = clans[memberOf[a.account_id]], lv = !cl && leavers[a.account_id];
    const player={ id: a.account_id, name: a.nickname, lang: '', battles: Math.max(s.battles, b), wr: +(s.wins / s.battles * 100).toFixed(2), dpg: Math.round(s.damage_dealt / s.battles),
      stats_scope: STATS_SCOPE, recent_scope: STATS_SCOPE, tomato:{status:'pending',tries:0,nextAt:0}, t10b: b, t10dpg: Math.round(d / b), mb: b, mdpg: Math.round(d / b), mwr: +(w / b * 100).toFixed(2),
      wn8: wnAll, t10wn8: wnT10, own_recent:own, b30, b30src, recent_at: hasRecent ? observedAt : null, rsrc: hasRecent ? src : null, rdpg: hasRecent ? Math.round(rd / rb) : null, rb: hasRecent ? rb : 0, rwr: hasRecent ? +(rw / rb * 100).toFixed(2) : null, rdays, top: top.slice(0, 4), last: a.last_battle_time,
      clan: cl ? { tag: cl.tag, name: cl.name, clan_id: cl.clan_id } : null,
      clanAct: cl ? { id: cl.clan_id, tag: cl.tag, name: cl.name, count: cl.count, active: cl.active, pct: +cl.pct.toFixed(1) } : null,
      prev: lv ? lv.from : null, left_day: lv ? lv.day : null, role: cl ? (roleOf[a.account_id] || null) : (lv?.role || null),
      why: !cl ? 'clanlos' : cl.mini ? 'Mini-Clan' : cl.inactive ? 'Clan inaktiv' : 'aktiver Clan' };
    useOwnRecent(player);useOwnThousand(player);reuseTomato(player,previousPlayers.get(String(player.id)),Date.parse(observedAt));
    return player;
  })).filter(Boolean);
  for (const k of Object.keys(hist)) { hist[k] = hist[k].filter(e => e[0] >= today - HISTORY_DAYS); if (!hist[k].length) delete hist[k]; }
  mkdirSync(new URL('../data/',import.meta.url),{recursive:true});
  staged['history.json']=hist; // only promote after final acceptance
  const snapshotInfo={stats_scope:STATS_SCOPE,tank_catalog:tankCatalog,tier10_count:meta.size,full_scan:full,criteria:C,scanned_clans:infos.length,german_clans:german.length,target_clans:targets.length,prefiltered:pre.length,tracked:Object.keys(hist).length,api_calls:calls,wg_missing:wgMissing,discovery_minutes:+((Date.now()-t0)/60000).toFixed(1)};
  if(inconsistent){const msg='Inkonsistente Messzähler bei '+inconsistent+' Spielern';if(inconsistent<=Math.max(5,Math.floor(pre.length*.01)))audit.warnings.push(msg+' (toleriert)');else audit.issues.push(msg);}
  const issues=discoveryIssues(audit,{...snapshotInfo,skipped,partial:!scannedAll},prior);if(issues.length)block([...new Set(issues)],{...snapshotInfo,groups:audit.groups},audit.warnings);
  snapshotInfo.discovery_quality={version:QUALITY_VERSION,groups:audit.groups,warnings:audit.warnings};
  const state={quality_version:QUALITY_VERSION,stage_hash:stageFiles(),version:TOMATO_STATE_VERSION,scope:STATS_SCOPE,status:'pending',created_at:new Date().toISOString(),tankIds:[...meta],players:eligible,info:snapshotInfo,requests:0};
  checkpoint(state);
  await completeTomato(state);
}

async function completeTomato(state){
  // Gesamtgefechte stammen aus einem früheren Schritt; T10-Gefechte können inzwischen höher sein -> angleichen
  for(const p of state.players)if(Number.isSafeInteger(p?.mb)&&Number.isSafeInteger(p?.battles)&&p.mb>p.battles)p.battles=p.mb;
  if(state.status==='rejected'){console.log('Zurückgehaltener Stand wird mit den aktuellen Prüfregeln neu bewertet.');state.status='pending';}
  phase('Tomato.gg-Recent');
  const counts=await collectTomato(state,{key:process.env.TOMATO_API_KEY||'',deadline:DEADLINE,minBattles:state.info.criteria?.recentMinBattles??C.recentMinBattles,save:checkpoint,progress:(done,total)=>prog(done,total)});
  const coverage={updated_at:new Date().toISOString(),started_at:state.created_at,status:counts.pending?state.reason:'complete',...counts,wg_missing:state.info.wg_missing||0};
  mkdirSync(new URL('../data/',import.meta.url),{recursive:true});atomic(STATUS_FILE,coverage);
  console.log('Tomato.gg-Abdeckung:',JSON.stringify(coverage));
  if(process.env.GITHUB_STEP_SUMMARY){const {appendFileSync}=await import('node:fs');appendFileSync(process.env.GITHUB_STEP_SUMMARY,`## Tomato.gg-Abdeckung\n\n- Vollständige Antworten: ${counts.ok} / ${counts.total}\n- Eigene Daten / wiederverwendete Tomato-Werte: ${counts.local||0}\n- Nicht verfügbar: ${counts.unavailable} (404: ${counts.missing}, Zugriff verweigert: ${counts.denied})\n- Offen: ${counts.pending}\n- Status: ${coverage.status}\n- Wargaming-Statistik nicht abrufbar: ${coverage.wg_missing}\n`);}
  if(counts.pending){state.status='pending';checkpoint(state);report('pending',['Tomato.gg: '+counts.pending+' offene Abfragen'],{...counts,groups:state.info.discovery_quality.groups},state.info.discovery_quality.warnings);throw new Error('Tomato.gg noch nicht vollständig: '+state.reason+'; automatisches Nachholen ab dem nächsten Lauf.');}
  const scanCriteria=state.info.criteria||C;
  const found=state.players.filter(p=>p.mb>=scanCriteria.minMetaBattles&&(p.rdpg??p.mdpg)>=scanCriteria.minMetaDpg).map(p=>{const{tomato,...row}=p;return {...row,tomato_status:tomato.status};}).sort((x,y)=>(y.rdpg??y.mdpg)-(x.rdpg??x.mdpg));
  const tankCatalog=state.info.tank_catalog;
  // Compare only like-for-like Recent-DPG observations from the last successful run.
  const OUT = new URL('../scout.json', import.meta.url);
  let previous = null;
  try { if (existsSync(OUT)) previous = JSON.parse(readFileSync(OUT, 'utf8')); }
  catch (e) { console.warn('Vorheriger Scout-Stand nicht lesbar:', e.message); }
  const previousById = new Map((Array.isArray(previous?.candidates)?previous.candidates:[]).map(p => [String(p.id), p]));
  // New means absent from the last published, completed candidate snapshot, not never seen before.
  const comparisonAt=Array.isArray(previous?.candidates)&&Number.isFinite(Date.parse(previous?.generated_at))?previous.generated_at:null;
  if(comparisonAt)for(const p of found)p.new_since_last=!previousById.has(String(p.id));
  const newCount=comparisonAt?found.filter(p=>p.new_since_last).length:null;
  const comparable=!!comparisonAt&&previous?.stats_scope===STATS_SCOPE&&!!tankCatalog&&previous?.tank_catalog===tankCatalog;
  const eligibilityAt=comparable?(Number.isFinite(Date.parse(previous.observed_at))?previous.observed_at:comparisonAt):null;
  if(eligibilityAt)for(const p of found){const old=previousById.get(String(p.id));if(old)p.previous_eligibility=recruitment.previousEligibility(old);}
  if (comparable) {
    for (const p of found) {
      const old = previousById.get(String(p.id));
      if (Number.isFinite(p.rdpg) && Number.isFinite(old?.rdpg) &&
          p.rsrc && p.rsrc === old.rsrc && p.rdays === old.rdays && p.rdays > 0) {
        p.rtrend = p.rdpg - old.rdpg;
        p.rprevious = old.rdpg;
        p.rprevious_at = old.recent_at || previous.generated_at;
      }
    }
  }
  const withRecent=found.filter(x=>x.rdpg!=null).length;
  const out={...state.info,generated_at:new Date().toISOString(),observed_at:state.created_at,new_since_previous_at:comparisonAt,new_since_last_count:newCount,eligibility_comparison_at:eligibilityAt,with_recent:withRecent,tomato:coverage,minutes:+(state.info.discovery_minutes+(Date.now()-Date.parse(state.created_at))/60000).toFixed(1),candidates:found};
  const qIssues=finalIssues(out,counts,previous,state.info.discovery_quality,state.players);
  const files=loadStage(state);
  if(!files)qIssues.push('Zwischengespeicherte Messdaten fehlen oder sind beschädigt');
  const metrics={...counts,groups:state.info.discovery_quality.groups,candidate_count:found.length,generated_at:out.generated_at};
  if(qIssues.length){state.status='rejected';checkpoint(state);block(qIssues,metrics,state.info.discovery_quality.warnings);}
  // GitHub commits the snapshot and all supporting files together, or none of them.
  for(const [name,value] of Object.entries(files))atomic(new URL('../data/'+name,import.meta.url),value);
  out.quality_version=QUALITY_VERSION;
  atomic(OUT,out);
  report('verified',[],metrics,state.info.discovery_quality.warnings);
  // Save a completion marker rather than letting an older cached queue be restored again.
  state.status='complete';state.completed_at=out.generated_at;checkpoint(state);
  console.log('Fertig:',found.length,'Kandidaten,',counts.ok,'Tomato-Antworten,',counts.unavailable,'nicht verfügbar.');

}
main().then(result=>result==='skipped'?undefined:liveProgress.finish(true)).catch(async e => { console.error(e); if(!qualityWritten)report('blocked',['Scout-Lauf vor Abschluss fehlgeschlagen: '+(curPhase||'Initialisierung')],{groups:audit.groups},audit.warnings); await liveProgress.finish(false); process.exit(1); });
