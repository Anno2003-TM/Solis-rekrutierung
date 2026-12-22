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
  // Mehr als 1.000 Einträge: Supabase liefert pro Abfrage höchstens 1.000 Zeilen.
  for(let i=0;i<1100;i++)rows.push(row(510000000+i,'Smoke_Weg_'+i,'Aussortiert',9));
  rows.push(row(520000000,'Smoke_Wieder','Kein Interesse',70));
  // Bewertung wie im Scout: Recent-DPG zählt vor Gesamt-DPG, Abwerben auch aus aktiven Clans.
  const active={tag:'ABC',name:'Aktiv',clan_id:1},stats={stats_scope:'all-tier10-v1',recent_scope:'all-tier10-v1',mb:500,wr:55,last:Math.floor(now/1000),clan:null};
  rows[0].stats={...stats,mdpg:2000,rdpg:3200,rb:120,rdays:30};
  rows[1].stats={...stats,mdpg:3200,rdpg:2000,rb:120,rdays:30};
  rows[2].stats={...stats,mdpg:3200,why:'aktiver Clan',clan:active,clanAct:{id:1,count:50,active:45,pct:90}};
  const writes=[];
  await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,route=>{
    const u=route.request().url();
    if(!u.includes('.supabase.co/'))return route.abort();
    if(u.includes('solx_key_ok'))return route.fulfill({json:true});
    if(u.includes('/rest/v1/candidates')){
      const q=new URL(u).searchParams;
      if(route.request().method()==='GET'){const from=Number(q.get('offset')||0),max=Math.min(1000,Number(q.get('limit')||1000));return route.fulfill({json:rows.slice(from,from+max)});}
      const body=route.request().postDataJSON(),hit=rows.find(x=>'eq.'+x.id===q.get('id'));
      writes.push({id:q.get('id'),body});if(hit)Object.assign(hit,body,{updated_at:new Date().toISOString()});
      return route.fulfill({json:hit?[hit]:[]});
    }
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
  if(listed!==4)errors.push('Kandidatenliste zeigt '+listed+' statt 4 Testkandidaten');
  for(const [name,want] of [['Smoke_Alt','Passt'],['Smoke_Neu','Passt nicht'],['Smoke_Talk','Passt']]){
    const got=await page.locator('#ctable tbody tr',{hasText:name}).locator('.player-cell .v').first().textContent();
    if(got!==want)errors.push('Bewertung '+name+': '+got+' statt '+want);
  }
  const total=(await page.textContent('#cnt')).replace(/\D/g,'');
  if(total!=='1104')errors.push('Es wurden '+total+' statt 1104 Einträge geladen (1.000er-Grenze)');
  await page.fill('[data-nt="500000002"]','Testnotiz');await page.press('[data-nt="500000002"]','Tab');await page.waitForTimeout(300);
  if(!writes.some(w=>w.id==='eq.500000002'&&w.body.note==='Testnotiz'))errors.push('Notiz wurde nicht gespeichert');
  const followups=await page.$$eval('.followup-tag',e=>e.length);
  if(followups!==1)errors.push('Nachfass-Markierung: '+followups+' statt 1');
  await browser.close();
  if(errors.length){console.error('\nSeiten-Test fehlgeschlagen:\n- '+errors.join('\n- '));process.exit(1)}
  console.log('\nSeiten-Test bestanden: '+tabs.length+' Reiter ohne Fehler.');
})().catch(e=>{console.error(e);process.exit(1)});
