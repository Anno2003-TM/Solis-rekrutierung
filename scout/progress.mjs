
/* Publish only aggregate scout progress to an isolated branch; no player data or keys. */
const BRANCH='scout-progress';
const STEPS=['Meta-Panzer','Clanliste','Clan-Infos','Mitglieder','Clanverlauf','Spieler-Stats','Tomato.gg-Recent'];
export function createProgress({token=process.env.SCOUT_PROGRESS_TOKEN,repo=process.env.GITHUB_REPOSITORY,runId=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT,fetcher=fetch,clock=Date.now}={}){
  const enabled=!!(token&&repo&&runId), started=clock();
  const url=enabled?'https://api.github.com/repos/'+repo+'/contents/progress.json':'';
  const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
  let sha,profiles={},mode=null,current='',since=started,done=null,total=null,baseline=null,durations={},status='running',active=null,interval;
  const seconds=ms=>Math.max(0,Math.round(ms/1000));
  const read=async()=>{const r=await fetcher(url+'?ref='+BRANCH,{headers,signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();sha=j.sha;try{const old=JSON.parse(Buffer.from(j.content,'base64').toString('utf8'));profiles=old.profiles||{}}catch{}};
  function snapshot(){
    const now=clock(),step=STEPS.indexOf(current)+1,phaseSeconds=seconds(now-since),elapsedSeconds=seconds(now-started);
    const fraction=Number.isFinite(done)&&total>0?Math.min(1,Math.max(0,done/total)):null;
    const advanced=done===null||baseline===null?0:Math.max(0,done-baseline);
    const phaseEta=fraction===1?0:advanced>=5&&phaseSeconds>=20?Math.ceil(phaseSeconds*(total-done)/advanced):null;
    const profile=profiles[mode],upcoming=STEPS.slice(step);
    const hasFuture=step>0&&upcoming.every(k=>Number.isFinite(profile?.[k]));
    const later=hasFuture?upcoming.reduce((a,k)=>a+profile[k],0):null;
    const eta=phaseEta!=null&&later!=null?phaseEta+later:null;
    return {version:1,runId:String(runId),attempt:String(attempt||1),status,updatedAt:new Date(now).toISOString(),mode,phase:current,step,steps:STEPS.length,done,total,phaseSeconds,elapsedSeconds,phaseEtaSeconds:phaseEta,etaSeconds:eta,profiles};
  }
  async function publish(){
    if(!enabled)return;
    try{
      if(!sha)await read();
      const p=snapshot();
      if(status==='finalizing'&&mode)p.profiles={...profiles,[mode]:{...(profiles[mode]||{}),...durations}};
      const r=await fetcher(url,{method:'PUT',headers,signal:AbortSignal.timeout(10000),body:JSON.stringify({message:'Scout: Fortschritt aktualisieren',branch:BRANCH,sha,content:Buffer.from(JSON.stringify(p)+'\n').toString('base64')})});
      if(!r.ok){sha=null;throw Error('HTTP '+r.status);}
      const j=await r.json();sha=j.content.sha;profiles=p.profiles;
    }catch(e){sha=null;console.warn('Scout-Fortschritt konnte nicht veröffentlicht werden:',e.message);}
  }
  function tick(){if(!enabled||active)return active;active=publish().finally(()=>{active=null});return active;}
  function phase(name){if(current)durations[current]=seconds(clock()-since);current=name;since=clock();done=null;total=null;baseline=null;if(!interval&&enabled){tick();interval=setInterval(tick,120000);interval.unref?.();}}
  function progress(d,t){done=Math.max(0,Math.min(d,t));total=t;if(baseline===null)baseline=done;}
  async function finish(ok){if(interval)clearInterval(interval);if(current)durations[current]=seconds(clock()-since);status=ok?'finalizing':'failed';if(active)await active;await tick();}
  return{phase,progress,mode:v=>{mode=v?'full':'quick'},finish,snapshot};
}
