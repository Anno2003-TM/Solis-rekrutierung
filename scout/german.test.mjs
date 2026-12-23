import test from 'node:test';
import assert from 'node:assert/strict';
import {isGermanClan,portalQueue,portalPriority,parseLanguages,textSignals,LANG_REFRESH_DAYS} from './german.mjs';
const clan=(name,motto='',description='',members_count=30,clan_id=1)=>({clan_id,name,motto,description,members_count});
const short=clan('Allein-gegen-Alle');
const german=clan('Team','','Wir sind ein aktiver Clan und suchen neue Spieler für Bollwerk');
const cyrillic=clan('Panzer Elite Deutschland','Stahl. Macht. Sieg.','Ми шукаємо гравців для нашого клану, приєднуйтесь до нас');
const multi=clan('Reserves only','','Clan only for reserves. Klan pouze pro rezervy. Clan nur für Reserven und wir sind nicht streng');

test('kurze deutsche Texte werden ohne Portal erkannt',()=>{
  assert.equal(textSignals(short).old,false);
  assert.equal(isGermanClan(short),true);
  assert.equal(isGermanClan(clan('Blackwing Unit','','Wer sagt "Ich habe gedacht" hat gelogen.')),true);
  assert.equal(isGermanClan(clan('Iron Wolves','Never give up','We are looking for active players')),false);
  assert.equal(isGermanClan(clan('Girls und Panzer Fan Club')),false);
});
test('ohne Portal-Angabe geht kein bisher erkannter Clan verloren',()=>{
  for(const c of [german,cyrillic,multi]){assert.equal(isGermanClan(c),true);assert.equal(isGermanClan(c,''),true);}
  assert.equal(isGermanClan(clan('Skill Island'),undefined,true),true);
});
test('Portal nennt Deutsch: Clan bleibt oder kommt dazu, auch ohne deutschen Text',()=>{
  assert.equal(isGermanClan(clan('Skill Island'),'de'),true);
  assert.equal(isGermanClan(clan('Skill Island'),'de,en'),true);
  assert.equal(isGermanClan(multi,'cs,de,en'),true);
  assert.equal(isGermanClan(clan('Glorious Team','Вы пробовали здесь'),'de,ru,uk'),false);
});
test('Portal nennt kein Deutsch: fremde Clans fallen raus, klar deutsche bleiben',()=>{
  assert.equal(isGermanClan(cyrillic,'uk',true),false);
  assert.equal(isGermanClan(clan('Not German','','We are not german, english only'),'en',true),false);
  assert.equal(isGermanClan(german,'en',true),true);
});
test('Portal-Warteschlange: Verdächtige zuerst, frisch Geprüfte und Aussichtslose nicht',()=>{
  const a={...cyrillic,clan_id:10},b={...german,clan_id:11},c={...short,clan_id:12},d=clan('Russian Bears','','Мы ищем игроков',50,13),e=clan('Skill Island','','',40,14);
  assert.deepEqual(portalQueue([b,c,d,e,a],{},100),[10,12,14,11]);
  assert.deepEqual(portalQueue([a,c],{10:[100-LANG_REFRESH_DAYS+1,'uk'],12:[100-LANG_REFRESH_DAYS,'de']},100),[12]);
  assert.equal(portalPriority(clan('Skill Island','','',3)),null);
});
test('Portal-Antwort lesen',()=>{
  const j=l=>({clanview:{clan:{id:1},profiles:[{type:'account'},{type:'clan',languages_list:l}]}});
  assert.equal(parseLanguages(j(['en','de'])),'de,en');
  assert.equal(parseLanguages({clanview:{clan:{id:1},profiles:[]}}),'');
  assert.equal(parseLanguages({error:'x'}),null);
});
