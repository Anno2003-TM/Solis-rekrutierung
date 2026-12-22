// Seiten-Test: lädt die Seite lokal, klickt alle Reiter durch und schlägt bei
// JavaScript-Fehlern fehl. Externe Dienste (WG, Supabase, tomato) werden nicht
// angefragt: Supabase bekommt Testdaten, alles andere wird blockiert.
const {chromium}=require('playwright');
const BASE=process.env.SMOKE_URL||'http://localhost:8765/index.html';
(async()=>{
  const browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1600,height:1000}});
  const errors=[];
  page.on('pageerror',e=>errors.push('Seitenfehler: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR/.test(m.text()))errors.push('Konsole: '+m.text())});
  const now=Date.now(),iso=d=>new Date(now-d*864e5).toISOString();
  const row=(id,name,status,d)=>({id,name,status,note:'',contacted_by:status==='Neu'?null:'Smoke_Test',contacted_at:status==='Neu'?null:iso(d),added_by:'Smoke_Test',added_at:iso(10),updated_by:'Smoke_Test',updated_at:iso(d),reserved_by:null,reserved_at:null,stats:{}});
  const rows=[row(500000001,'Smoke_Alt','Angeschrieben',5),row(500000002,'Smoke_Neu','Neu',0),row(500000003,'Smoke_Talk','Im Gespräch',2)];
  await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,route=>{
    const u=route.request().url();
    if(!u.includes('.supabase.co/'))return route.abort();
    if(u.includes('solx_key_ok'))return route.fulfill({json:true});
    if(u.includes('/rest/v1/candidates')&&route.request().method()==='GET')return route.fulfill({json:rows});
    return route.fulfill({json:[]});
  });
  await page.addInitScript(()=>{localStorage.setItem('solx.ckey',JSON.stringify('smoke'));localStorage.setItem('solx.me',JSON.stringify('Smoke_Test'))});
  await page.goto(BASE,{waitUntil:'load'});
  await page.waitForTimeout(2500);
  const tabs=await page.$$eval('nav [data-t]',b=>b.map(x=>x.dataset.t));
  if(tabs.length<5)errors.push('Zu wenige Reiter gefunden: '+tabs.join(','));
  for(const t of tabs){
    await page.click(`nav [data-t="${t}"]`);
    await page.waitForTimeout(400);
    const visible=await page.$eval('section.on',s=>s.id).catch(()=>null);
    if(!visible)errors.push('Reiter '+t+': kein Bereich sichtbar');
    console.log('Reiter '+t+' → '+visible);
  }
  await page.click('nav [data-t="list"]');await page.waitForTimeout(400);
  const listed=await page.$$eval('#ctable tbody tr',r=>r.length);
  if(listed!==3)errors.push('Kandidatenliste zeigt '+listed+' statt 3 Testkandidaten');
  const followups=await page.$$eval('.followup-tag',e=>e.length);
  if(followups!==1)errors.push('Nachfass-Markierung: '+followups+' statt 1');
  await browser.close();
  if(errors.length){console.error('\nSeiten-Test fehlgeschlagen:\n- '+errors.join('\n- '));process.exit(1)}
  console.log('\nSeiten-Test bestanden: '+tabs.length+' Reiter ohne Fehler.');
})().catch(e=>{console.error(e);process.exit(1)});
